import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { extractCleanErrorMessage, generateFarmerChatReply } from './server/geminiService.ts';
import {
  buildLocalDatasetAdvisory,
  CROP_OPTIONS,
  KNOWLEDGE_BASE,
  MANDI_RATES,
  MP_DISTRICTS,
  SEASON_OPTIONS,
  SOIL_OPTIONS,
} from './server/knowledgeBase.ts';
import {
  appendHistory,
  findOfficerByCredentials,
  readEscalations,
  readFarmers,
  readHistory,
  SEED_OFFICERS,
  writeEscalations,
  writeFarmers,
} from './server/store.ts';
import type { ChatRequestPayload, EscalationTicket, FarmerProfile } from './src/types.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', project: 'SIH25076', region: 'Madhya Pradesh', timestamp: new Date().toISOString() });
  });

  app.get('/api/knowledge', (_req, res) => {
    res.json({
      districts: MP_DISTRICTS,
      crops: CROP_OPTIONS,
      seasons: SEASON_OPTIONS,
      soils: SOIL_OPTIONS,
      articles: KNOWLEDGE_BASE,
      mandiRates: MANDI_RATES,
    });
  });

  app.get('/api/history', (_req, res) => {
    res.json({ items: readHistory() });
  });

  // Farmer Profiles Login & CRUD (Persistent Storage in data/farmers.json)
  app.get('/api/farmers', (_req, res) => {
    res.json({ farmers: readFarmers() });
  });

  app.post('/api/farmers/login', (req, res) => {
    const { identifier } = req.body as { identifier?: string };
    const clean = (identifier || '').trim().toLowerCase();
    if (!clean) {
      res.status(400).json({ error: 'Please enter your Farmer ID, Mobile Number, or Name.' });
      return;
    }
    const digits = clean.replace(/\D/g, '');
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

    const farmers = readFarmers();
    const matched = farmers.find((f) => {
      const fId = f.id.toLowerCase();
      const fDigits = f.phone.replace(/\D/g, '');
      const fLast10 = fDigits.length >= 10 ? fDigits.slice(-10) : fDigits;
      const fName = f.name.trim().toLowerCase();
      return (
        fId === clean ||
        (digits.length >= 3 && fId === `frm-${digits}`) ||
        (digits.length >= 6 && (fDigits === digits || fLast10 === last10)) ||
        fName === clean ||
        (clean.length >= 3 && fName.includes(clean))
      );
    });
    if (!matched) {
      res.status(404).json({
        error: 'No farmer found with this ID, Mobile Number, or Name. Please register as a New Farmer.',
      });
      return;
    }
    res.json({ farmer: matched });
  });

  app.post('/api/farmers', (req, res) => {
    const body = req.body as Partial<FarmerProfile>;
    if (!body.name?.trim() || !body.district?.trim()) {
      res.status(400).json({ error: 'Farmer name and district are required.' });
      return;
    }

    const farmers = readFarmers();
    const incomingDigits = (body.phone || '').replace(/\D/g, '');
    const incomingLast10 = incomingDigits.length >= 10 ? incomingDigits.slice(-10) : '';

    const existingByIdOrPhone = farmers.find((f) => {
      if (body.id && f.id === body.id) return true;
      if (!body.id && incomingLast10.length === 10) {
        const fDigits = f.phone.replace(/\D/g, '');
        return fDigits.slice(-10) === incomingLast10;
      }
      return false;
    });

    if (existingByIdOrPhone) {
      const idx = farmers.findIndex((f) => f.id === existingByIdOrPhone.id);
      const updated: FarmerProfile = {
        ...farmers[idx],
        name: body.name.trim(),
        phone: body.phone?.trim() || farmers[idx].phone,
        village: body.village?.trim() || farmers[idx].village,
        district: body.district.trim(),
        landAcres: body.landAcres?.trim() || farmers[idx].landAcres,
        soilType: body.soilType?.trim() || farmers[idx].soilType,
        primaryCrop: body.primaryCrop?.trim() || farmers[idx].primaryCrop,
        preferredLanguage: body.preferredLanguage || farmers[idx].preferredLanguage,
      };
      farmers[idx] = updated;
      writeFarmers(farmers);
      res.json({ farmer: updated });
      return;
    }

    const newFarmer: FarmerProfile = {
      id: `FRM-${Math.floor(100 + Math.random() * 899)}`,
      name: body.name.trim(),
      phone: body.phone?.trim() || 'Not Provided',
      village: body.village?.trim() || 'Bhopal Rural',
      district: body.district.trim(),
      landAcres: body.landAcres?.trim() || '2.0',
      soilType: body.soilType?.trim() || 'Black Cotton Soil (Kali Mitti)',
      primaryCrop: body.primaryCrop?.trim() || 'Wheat (Gehun)',
      preferredLanguage: body.preferredLanguage || 'hi',
      createdAt: new Date().toISOString(),
    };

    writeFarmers([newFarmer, ...farmers]);
    res.status(201).json({ farmer: newFarmer });
  });

  app.delete('/api/farmers/:id', (req, res) => {
    const { id } = req.params;
    const farmers = readFarmers();
    const filtered = farmers.filter((f) => f.id !== id);
    if (filtered.length === farmers.length) {
      res.status(404).json({ error: 'Farmer profile not found.' });
      return;
    }
    writeFarmers(filtered);
    res.json({ deleted: true });
  });

  // Explicit Local MP Dataset Instant Match endpoint
  app.post('/api/dataset/match', (req, res) => {
    const body = req.body as ChatRequestPayload;
    const result = buildLocalDatasetAdvisory({
      crop: body.crop || 'Wheat (Gehun)',
      query: body.message || '',
      district: body.district || 'Bhopal',
      season: body.season,
      soilType: body.soilType,
      language: body.language || 'en',
      sampleId: body.sampleId,
      matchedArticleId: body.matchedArticleId,
      history: body.history,
    });

    appendHistory({
      queryId: result.queryId,
      timestamp: result.timestamp,
      farmerName: body.farmerName?.trim() || 'Field Farmer',
      crop: body.crop || 'Wheat (Gehun)',
      district: body.district || 'Bhopal',
      season: body.season || 'Rabi (Winter / Nov–Mar)',
      language: body.language || 'en',
      query: body.message?.trim() || '[Dataset Lookup]',
      detectedIssue: result.detectedIssue,
      severity: result.severity,
      confidenceLevel: result.confidenceLevel,
      hasImage: Boolean(body.imageBase64),
    });

    res.json(result);
  });

  // Multi-turn Multimodal Farmer Chatbot Endpoint
  app.post('/api/advisory', async (req, res) => {
    const body = req.body as ChatRequestPayload;
    try {
      if (!body.crop || !body.district || !body.season) {
        res.status(400).json({ error: 'Crop, district, and season context are required.' });
        return;
      }
      if (!body.message?.trim() && !body.imageBase64) {
        res.status(400).json({ error: 'Please enter a message or attach a crop photo.' });
        return;
      }

      const advisory = await generateFarmerChatReply(body);

      appendHistory({
        queryId: advisory.queryId,
        timestamp: advisory.timestamp,
        farmerName: body.farmerName?.trim() || 'Field Farmer',
        crop: body.crop,
        district: body.district,
        season: body.season,
        language: body.language || 'en',
        query: body.message?.trim() || '[Crop Image Inspection]',
        detectedIssue: advisory.detectedIssue,
        severity: advisory.severity,
        confidenceLevel: advisory.confidenceLevel,
        hasImage: Boolean(body.imageBase64),
      });

      res.json(advisory);
    } catch (error) {
      const { statusCode, message } = extractCleanErrorMessage(error);
      const fallbackAdvisory =
        (statusCode === 503 || statusCode === 429) && body?.crop && body?.district
          ? buildLocalDatasetAdvisory({
              crop: body.crop,
              query: body.message || '',
              district: body.district,
              season: body.season,
              soilType: body.soilType,
              language: body.language || 'en',
              sampleId: body.sampleId,
              matchedArticleId: body.matchedArticleId,
              history: body.history,
            })
          : undefined;

      res.status(statusCode).json({ error: message, fallbackAdvisory });
    }
  });

  // Krishi Vigyan Kendra Officer Auth & Escalation Queue
  app.get('/api/officers', (_req, res) => {
    res.json({
      officers: SEED_OFFICERS.map(({ pin: _pin, ...officer }) => officer),
    });
  });

  app.post('/api/officers/login', (req, res) => {
    const { identifier, pin } = req.body as { identifier?: string; pin?: string };
    if (!identifier?.trim()) {
      res.status(400).json({ error: 'Please enter your Officer ID or Name.' });
      return;
    }
    if (!pin?.trim()) {
      res.status(400).json({ error: 'Please enter your Officer Access PIN (Demo PIN: 2026).' });
      return;
    }
    const officer = findOfficerByCredentials(identifier, pin);
    if (!officer) {
      res.status(401).json({
        error: 'Invalid Officer ID or PIN. Use e.g., KVK-01 with PIN 2026, or select a sample officer.',
      });
      return;
    }
    res.json({ officer });
  });

  app.get('/api/escalations', (_req, res) => {
    res.json({ tickets: readEscalations() });
  });

  app.post('/api/escalations', (req, res) => {
    const body = req.body as Partial<EscalationTicket>;
    if (!body.query || !body.crop || !body.district) {
      res.status(400).json({ error: 'Query, crop, and district are required for escalation.' });
      return;
    }

    const tickets = readEscalations();
    const newTicket: EscalationTicket = {
      id: `ESC-${Math.floor(2500 + Math.random() * 7499)}`,
      createdAt: new Date().toISOString(),
      farmerName: body.farmerName?.trim() || 'Field Farmer',
      district: body.district,
      crop: body.crop,
      season: body.season || 'Rabi (Winter / Nov–Mar)',
      language: body.language || 'en',
      query: body.query,
      aiSummary: body.aiSummary || 'Escalated for Agricultural Officer verification.',
      detectedIssue: body.detectedIssue || 'Requires Officer Review',
      severity: body.severity || 'Medium',
      status: 'Pending',
      hasImage: Boolean(body.hasImage),
    };

    writeEscalations([newTicket, ...tickets]);
    res.status(201).json({ ticket: newTicket });
  });

  app.patch('/api/escalations/:id', (req, res) => {
    const { id } = req.params;
    const { officerNote, officerName } = req.body as { officerNote?: string; officerName?: string };

    if (!officerNote?.trim()) {
      res.status(400).json({ error: 'Official officer advisory note is required.' });
      return;
    }

    const tickets = readEscalations();
    const index = tickets.findIndex((t) => t.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Escalation ticket not found.' });
      return;
    }

    const updatedTicket: EscalationTicket = {
      ...tickets[index],
      status: 'Resolved',
      officerNote: officerNote.trim(),
      officerName: officerName?.trim() || 'Dr. R. K. Verma (KVK Bhopal)',
      resolvedAt: new Date().toISOString(),
    };

    tickets[index] = updatedTicket;
    writeEscalations(tickets);
    res.json({ ticket: updatedTicket });
  });

  // Ensure unmatched /api routes and API errors always return JSON (never HTML)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api')) {
      const status = (err as { status?: number })?.status || 500;
      const message = err instanceof Error ? err.message : 'Server error while processing API request.';
      res.status(status).json({ error: message });
      return;
    }
    next(err);
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SIH25076 KrishiSahayak server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
