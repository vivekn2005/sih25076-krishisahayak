import JSZip from 'jszip';
import type { KnowledgeArticle } from '../types';

const fingerprintCache = new Map<string, number[]>();

function computeCanvasGridFingerprint(img: HTMLImageElement, grid = 6): number[] {
  const canvas = document.createElement('canvas');
  canvas.width = grid;
  canvas.height = grid;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, grid, grid);
  const data = ctx.getImageData(0, 0, grid, grid).data;
  const vec: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    vec.push(data[i], data[i + 1], data[i + 2]);
  }
  return vec;
}

function getFingerprintFromSrc(src: string): Promise<number[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        resolve(computeCanvasGridFingerprint(img, 6));
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}

function euclideanDistance(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return Number.POSITIVE_INFINITY;
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum / a.length);
}

const FILENAME_HINTS: Array<{ keywords: string[]; articleId: string }> = [
  { keywords: ['wheat', 'rust', 'yellow_rust', 'gehun'], articleId: 'MP-WHT-01' },
  { keywords: ['soybean', 'mosaic', 'soya'], articleId: 'MP-SOY-02' },
  { keywords: ['tomato', 'early_blight', 'blight'], articleId: 'MP-TOM-03' },
  { keywords: ['paddy', 'rice', 'blast', 'dhan'], articleId: 'MP-PAD-04' },
  { keywords: ['banana', 'sigatoka', 'kela'], articleId: 'MP-BAN-05' },
  { keywords: ['wilt', 'pepper', 'fungal_wilt', 'uktha'], articleId: 'MP-VEG-06' },
  { keywords: ['gram', 'chana', 'pod_borer', 'borer', 'illi'], articleId: 'MP-CHM-07' },
  { keywords: ['mustard', 'sarson', 'aphid', 'mahoo'], articleId: 'MP-MUS-08' },
  { keywords: ['maize', 'corn', 'makka', 'armyworm'], articleId: 'MP-MAIZE-09' },
  { keywords: ['onion', 'pyaz', 'purple_blotch', 'blotch'], articleId: 'MP-ONION-10' },
];

export async function findBestDatasetArticleForImage(
  imageDataUrl: string,
  fileName: string | undefined,
  articles: KnowledgeArticle[]
): Promise<{ articleId?: string; matchMethod?: 'visual-fingerprint' | 'filename' }> {
  // 1. Visual 6x6 RGB grid fingerprint match across our 10 sample images
  const uploadedVec = await getFingerprintFromSrc(imageDataUrl);
  if (uploadedVec.length > 0) {
    const candidates = articles.filter((a) => Boolean(a.sampleImageUrl));
    const distances = await Promise.all(
      candidates.map(async (art) => {
        const url = art.sampleImageUrl!;
        let refVec = fingerprintCache.get(url);
        if (!refVec) {
          refVec = await getFingerprintFromSrc(url);
          if (refVec.length > 0) {
            fingerprintCache.set(url, refVec);
          }
        }
        return { id: art.id, dist: euclideanDistance(uploadedVec, refVec) };
      })
    );
    distances.sort((a, b) => a.dist - b.dist);
    const best = distances[0];
    // Near-exact visual match (handles renamed / compressed / re-uploaded demo images)
    if (best && best.dist < 18) {
      return { articleId: best.id, matchMethod: 'visual-fingerprint' };
    }
  }

  // 2. Filename keyword hint fallback (e.g., if user downloads any external wheat_rust.jpg etc.)
  if (fileName) {
    const lower = fileName.toLowerCase();
    for (const rule of FILENAME_HINTS) {
      if (rule.keywords.some((kw) => lower.includes(kw))) {
        return { articleId: rule.articleId, matchMethod: 'filename' };
      }
    }
  }

  return {};
}

export async function downloadClassifiedDemoDatasetZip(articles: KnowledgeArticle[]): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('KrishiSahayak_10_Crop_Demo_Dataset');
  if (!root) throw new Error('Could not initialize ZIP archive.');

  const csvRows: string[] = [
    'ID,Season,Crop,Disease_Category,Disease_Name_EN,Disease_Name_HI,Pathogen_Or_Cause,Severity,Immediate_Action_EN,Organic_Solution_EN,Chemical_Solution_EN,Image_Path',
  ];

  const esc = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;

  for (let i = 0; i < articles.length; i++) {
    const art = articles[i];
    const folderPath =
      art.classifiedFolder ||
      `${String(i + 1).padStart(2, '0')}_${art.seasonGroup || 'MP'}/${art.crop.replace(/[^a-zA-Z0-9]+/g, '_')}/${art.category}__${art.title.replace(/[^a-zA-Z0-9]+/g, '_')}`;
    const folder = root.folder(folderPath);
    if (!folder) continue;

    const imgFileName = `${String(i + 1).padStart(2, '0')}_${art.id.toLowerCase()}.jpg`;

    if (art.sampleImageUrl) {
      try {
        const res = await fetch(art.sampleImageUrl);
        if (res.ok) {
          const blob = await res.blob();
          folder.file(imgFileName, blob);
        }
      } catch {
        // Skip image fetch failure if offline
      }
    }

    const solutionTxt = [
      `Dataset ID: ${art.id}`,
      `Season: ${art.seasonGroup || art.peakSeason}`,
      `Crop: ${art.crop}`,
      `Category: ${art.category}`,
      `Disease / Pest (English): ${art.title}`,
      `Disease / Pest (Hindi): ${art.titleHi}`,
      `Cause: ${art.pathogenOrCause}`,
      `Severity: ${art.severity}`,
      `High-Risk MP Districts: ${art.highRiskDistricts.join(', ')}`,
      '',
      '--- SYMPTOMS ---',
      ...art.symptoms.map((s, idx) => `${idx + 1}. ${s}`),
      '',
      '--- SUMMARY (EN) ---',
      art.summaryEn,
      '',
      '--- SUMMARY (HI) ---',
      art.summaryHi,
      '',
      '--- IMMEDIATE ACTION STEPS (EN) ---',
      ...art.stepsEn.map((s, idx) => `${idx + 1}. ${s}`),
      '',
      '--- IMMEDIATE ACTION STEPS (HI) ---',
      ...art.stepsHi.map((s, idx) => `${idx + 1}. ${s}`),
      '',
      '--- ORGANIC SOLUTION ---',
      `EN: ${art.organicControl}`,
      `HI: ${art.organicControlHi}`,
      '',
      '--- CHEMICAL / SPRAY SOLUTION ---',
      `EN: ${art.chemicalControl}`,
      `HI: ${art.chemicalControlHi}`,
      '',
      `Prevention: ${art.prevention}`,
      `Source: ${art.sourceRef}`,
    ].join('\n');

    folder.file('disease_and_solution.txt', solutionTxt);

    csvRows.push(
      [
        esc(art.id),
        esc(art.seasonGroup || art.peakSeason),
        esc(art.crop),
        esc(art.category),
        esc(art.title),
        esc(art.titleHi),
        esc(art.pathogenOrCause),
        esc(art.severity),
        esc(art.stepsEn.join(' | ')),
        esc(art.organicControl),
        esc(art.chemicalControl),
        esc(`${folderPath}/${imgFileName}`),
      ].join(',')
    );
  }

  root.file('classified_crop_solutions.csv', csvRows.join('\n'));
  root.file(
    'README.txt',
    [
      'KrishiSahayak (SIH25076) — 10-Image Classified Demo Dataset (Madhya Pradesh)',
      '',
      'Organized by: Season -> Crop -> Category__Disease_Name',
      'Each folder contains the sample crop photo (.jpg) and disease_and_solution.txt (English + Hindi remedies).',
      'classified_crop_solutions.csv contains the full tabular dataset of all 10 classes.',
      '',
      'How to demo in KrishiSahayak Chatbot:',
      '1. Upload any .jpg image from these folders into Farmer Chatbot.',
      '2. Click Send (or Dataset Match) — the chatbot automatically detects the exact crop problem and shows solutions.',
    ].join('\n')
  );

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const blobUrl = URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = 'KrishiSahayak_10_Crop_Demo_Dataset.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
}
