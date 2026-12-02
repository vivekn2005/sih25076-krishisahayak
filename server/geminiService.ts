import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { AdvisoryResult, ChatRequestPayload } from '../src/types.ts';
import { KNOWLEDGE_BASE, matchKnowledgeRecords } from './knowledgeBase.ts';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English (very simple, clear farmer-friendly words)',
  hi: 'Hindi (हिन्दी Devanagari script, simple everyday farmer-friendly language)',
};

const MODEL_PRIORITY = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const quotaCooldownUntil = new Map<string, number>();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isQuotaExhaustedError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('Quota exceeded');
}

function isTransientDemandError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('Quota exceeded') ||
    msg.includes('timed out') ||
    msg.includes('DEADLINE_EXCEEDED')
  );
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s (503 UNAVAILABLE).`));
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export function extractCleanErrorMessage(err: unknown): { statusCode: number; message: string } {
  const raw = err instanceof Error ? err.message : 'Unable to process advisory request.';

  if (raw.includes('GEMINI_API_KEY')) {
    return { statusCode: 503, message: raw };
  }

  try {
    const parsed = JSON.parse(raw) as { error?: { code?: number; message?: string; status?: string } };
    if (parsed?.error?.message) {
      const code = parsed.error.code || 500;
      if (code === 429 || parsed.error.status === 'RESOURCE_EXHAUSTED') {
        return {
          statusCode: 429,
          message:
            'Live AI free-tier daily quota reached for this API key. Check the Dataset guidance below, switch to Dataset Only mode, or upgrade to a billing-enabled key in Settings > Secrets.',
        };
      }
      if (code === 503 || parsed.error.status === 'UNAVAILABLE') {
        return {
          statusCode: 503,
          message: 'AI cloud service is experiencing high demand right now. Click Retry AI or use Check Local MP Dataset below.',
        };
      }
      if (
        code === 400 ||
        code === 403 ||
        parsed.error.status === 'API_KEY_INVALID' ||
        parsed.error.status === 'PERMISSION_DENIED'
      ) {
        return {
          statusCode: code,
          message: 'API key validation failed. Please check GEMINI_API_KEY in Settings > Secrets.',
        };
      }
      return { statusCode: code, message: parsed.error.message };
    }
  } catch {
    // Not JSON; inspect substring
  }

  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('Quota exceeded')) {
    return {
      statusCode: 429,
      message:
        'Live AI free-tier daily quota reached for this API key. Check the Dataset guidance below, switch to Dataset Only mode, or upgrade to a billing-enabled key in Settings > Secrets.',
    };
  }

  if (
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('high demand') ||
    raw.includes('timed out')
  ) {
    return {
      statusCode: 503,
      message: 'AI cloud service is experiencing high demand right now. Click Retry AI or use Check Local MP Dataset below.',
    };
  }

  return { statusCode: 500, message: raw };
}

export async function generateFarmerChatReply(payload: ChatRequestPayload): Promise<AdvisoryResult> {
  const ai = getClient();
  const baseMatched = matchKnowledgeRecords(payload.crop, payload.message, payload.district);
  const pinnedRecord = payload.matchedArticleId
    ? KNOWLEDGE_BASE.find((item) => item.id === payload.matchedArticleId)
    : undefined;
  const matchedRecords = pinnedRecord
    ? [pinnedRecord, ...baseMatched.filter((item) => item.id !== pinnedRecord.id)].slice(0, 3)
    : baseMatched;

  const knowledgeContext =
    matchedRecords.length > 0
      ? matchedRecords
          .map(
            (rec) =>
              `[${rec.id}] ${rec.title} (${rec.crop} — ${rec.pathogenOrCause})\nSymptoms: ${rec.symptoms.join(
                '; '
              )}\nOrganic: ${rec.organicControl}\nChemical: ${rec.chemicalControl}\nPrevention: ${rec.prevention}\nSource: ${rec.sourceRef}`
          )
          .join('\n\n')
      : 'No exact local knowledge card matched; rely on verified ICAR / Madhya Pradesh (JNKVV / RVSKVV) agronomic best practices.';

  const targetLang = LANGUAGE_NAMES[payload.language] || LANGUAGE_NAMES.en;

  const conversationContext =
    payload.history && payload.history.length > 0
      ? payload.history
          .slice(-6)
          .map((turn) => `${turn.role === 'user' ? 'Farmer' : 'KrishiSahayak'}: ${turn.text}`)
          .join('\n')
      : 'First turn of conversation.';

  const systemInstruction = `You are KrishiSahayak, a friendly AI Agricultural Chatbot (SIH25076) helping farmers in Madhya Pradesh (centered on Bhopal and nearby districts).
Respond like a helpful, practical agricultural expert speaking directly to the farmer, grounded in the provided Madhya Pradesh / ICAR crop dataset and any uploaded crop photo.

Rules:
1. Write all user-facing advisory fields in: ${targetLang}.
2. Keep sentences short, clear, and easy to act on in the field.
3. If this is a follow-up question in the conversation, directly answer the follow-up while staying consistent with prior context.
4. Never suggest banned chemicals. Always include dosage and safety precautions when suggesting sprays.
5. If an image is provided, identify the crop condition/disease/pest from the visual symptoms. If unclear, set confidenceLevel to "Low" and shouldEscalate to true.`;

  const userPrompt = `Farmer Profile & Field Context:
- Farmer Name: ${payload.farmerName || 'Farmer'}
- State: Madhya Pradesh
- District: ${payload.district}
- Crop: ${payload.crop}
- Season: ${payload.season}
- Soil Type: ${payload.soilType}

Recent Conversation History:
${conversationContext}

Current Farmer Message:
${payload.message || 'Please examine this crop photo and tell me what disease or pest it has and how to treat it.'}

Matched Madhya Pradesh Crop Dataset Context:
${knowledgeContext}

Respond strictly as structured JSON matching the schema.`;

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  if (payload.imageBase64) {
    const cleanBase64 = payload.imageBase64.includes(',')
      ? payload.imageBase64.split(',')[1]
      : payload.imageBase64;
    const rawMime = (payload.imageMimeType || '').toLowerCase();
    const safeMime =
      rawMime.startsWith('image/') && rawMime !== 'image/jpe'
        ? rawMime
        : 'image/jpeg';
    parts.push({
      inlineData: {
        mimeType: safeMime,
        data: cleanBase64,
      },
    });
  }

  parts.push({ text: userPrompt });

  const schemaConfig = {
    type: Type.OBJECT,
    properties: {
      detectedIssue: { type: Type.STRING, description: 'Simple diagnosis or chat topic title.' },
      issueCategory: {
        type: Type.STRING,
        description: 'One of: Disease, Pest, Nutrient Deficiency, Weather & Irrigation, General Agronomy',
      },
      confidenceLevel: { type: Type.STRING, description: 'One of: High, Moderate, Low' },
      severity: { type: Type.STRING, description: 'One of: Low, Medium, High' },
      localizedSummary: { type: Type.STRING, description: 'Direct, friendly 2-3 sentence answer to the farmer.' },
      immediateActionSteps: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: '2 to 4 clear action steps for the farmer.',
      },
      organicRemedy: { type: Type.STRING, description: 'Natural / bio-control option.' },
      chemicalTreatment: {
        type: Type.STRING,
        description: 'Safe spray/chemical guidance with dosage & safety note, or Not Required.',
      },
      preventiveMeasures: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: '2 simple prevention tips.',
      },
      shouldEscalate: {
        type: Type.BOOLEAN,
        description: 'True if Krishi Officer review is recommended.',
      },
      escalationReason: {
        type: Type.STRING,
        description: 'Brief reason why officer check is or is not needed.',
      },
    },
    required: [
      'detectedIssue',
      'issueCategory',
      'confidenceLevel',
      'severity',
      'localizedSummary',
      'immediateActionSteps',
      'organicRemedy',
      'chemicalTreatment',
      'preventiveMeasures',
      'shouldEscalate',
      'escalationReason',
    ],
  };

  let lastError: unknown;
  let responseText: string | undefined;

  const now = Date.now();
  const availableModels = MODEL_PRIORITY.filter((m) => (quotaCooldownUntil.get(m) || 0) <= now);
  const candidateModels: readonly (typeof MODEL_PRIORITY)[number][] =
    availableModels.length > 0 ? availableModels : ['gemini-3.1-flash-lite'];

  for (let i = 0; i < candidateModels.length; i++) {
    const model = candidateModels[i];
    if (i > 0) {
      await sleep(250);
    }
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: { parts },
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: schemaConfig,
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        }),
        10000,
        model
      );
      responseText = response.text;
      break;
    } catch (err) {
      lastError = err;
      if (isQuotaExhaustedError(err)) {
        const isDailyQuota = (err instanceof Error ? err.message : String(err)).includes('PerDay');
        quotaCooldownUntil.set(model, Date.now() + (isDailyQuota ? 2 * 60 * 60 * 1000 : 15 * 60 * 1000));
      }
      if (!isTransientDemandError(err)) {
        throw err;
      }
    }
  }

  if (responseText === undefined) {
    throw lastError ?? new Error('Unable to generate chatbot response.');
  }

  const rawText = responseText.trim() || '{}';
  const parsed = JSON.parse(rawText) as Omit<
    AdvisoryResult,
    'queryId' | 'timestamp' | 'sourceType' | 'matchedKnowledgeRefs'
  >;

  const validCategories = [
    'Disease',
    'Pest',
    'Nutrient Deficiency',
    'Weather & Irrigation',
    'General Agronomy',
  ] as const;
  const validConfidence = ['High', 'Moderate', 'Low'] as const;
  const validSeverity = ['Low', 'Medium', 'High'] as const;

  const queryId = `MSG-${Date.now().toString().slice(-5)}`;

  return {
    queryId,
    timestamp: new Date().toISOString(),
    sourceType: 'gemini-ai',
    detectedIssue: parsed.detectedIssue || 'Crop Guidance',
    issueCategory: validCategories.includes(parsed.issueCategory as (typeof validCategories)[number])
      ? parsed.issueCategory
      : 'General Agronomy',
    confidenceLevel: validConfidence.includes(parsed.confidenceLevel as (typeof validConfidence)[number])
      ? parsed.confidenceLevel
      : 'Moderate',
    severity: validSeverity.includes(parsed.severity as (typeof validSeverity)[number])
      ? parsed.severity
      : 'Medium',
    localizedSummary: parsed.localizedSummary || '',
    immediateActionSteps: Array.isArray(parsed.immediateActionSteps) ? parsed.immediateActionSteps : [],
    organicRemedy: parsed.organicRemedy || '',
    chemicalTreatment: parsed.chemicalTreatment || '',
    preventiveMeasures: Array.isArray(parsed.preventiveMeasures) ? parsed.preventiveMeasures : [],
    matchedKnowledgeRefs: matchedRecords.map((r) => `${r.id}: ${r.title}`),
    shouldEscalate: Boolean(parsed.shouldEscalate),
    escalationReason: parsed.escalationReason || '',
  };
}
