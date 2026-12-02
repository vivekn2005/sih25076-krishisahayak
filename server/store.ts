import fs from 'fs';
import path from 'path';
import type { EscalationTicket, FarmerProfile, OfficerProfile, QueryHistoryEntry } from '../src/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ESCALATIONS_FILE = path.join(DATA_DIR, 'escalations.json');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');
const FARMERS_FILE = path.join(DATA_DIR, 'farmers.json');

const SEED_FARMERS: FarmerProfile[] = [
  {
    id: 'FRM-101',
    name: 'Ramesh Patidar',
    phone: '9826012345',
    village: 'Phanda Kalan',
    district: 'Bhopal',
    landAcres: '4.5',
    soilType: 'Black Cotton Soil (Kali Mitti)',
    primaryCrop: 'Wheat (Gehun)',
    preferredLanguage: 'hi',
    createdAt: '2026-11-15T08:30:00.000Z',
  },
  {
    id: 'FRM-102',
    name: 'Sunita Lodhi',
    phone: '9425078910',
    village: 'Berasia',
    district: 'Bhopal',
    landAcres: '3.0',
    soilType: 'Alluvial Soil',
    primaryCrop: 'Paddy (Rice)',
    preferredLanguage: 'en',
    createdAt: '2026-11-20T10:15:00.000Z',
  },
  {
    id: 'FRM-103',
    name: 'Mahendra Singh Rajput',
    phone: '9981234567',
    village: 'Ashta',
    district: 'Sehore',
    landAcres: '6.0',
    soilType: 'Black Cotton Soil (Kali Mitti)',
    primaryCrop: 'Gram (Chana)',
    preferredLanguage: 'hi',
    createdAt: '2026-11-24T12:00:00.000Z',
  },
  {
    id: 'FRM-104',
    name: 'Kavita Verma',
    phone: '9752334455',
    village: 'Obedullaganj',
    district: 'Raisen',
    landAcres: '3.5',
    soilType: 'Red & Yellow Soil',
    primaryCrop: 'Soybean',
    preferredLanguage: 'hi',
    createdAt: '2026-11-26T09:00:00.000Z',
  },
  {
    id: 'FRM-105',
    name: 'Suresh Meena',
    phone: '9111223344',
    village: 'Kolar Road',
    district: 'Vidisha',
    landAcres: '5.0',
    soilType: 'Black Cotton Soil (Kali Mitti)',
    primaryCrop: 'Vegetables (Tomato / Onion)',
    preferredLanguage: 'en',
    createdAt: '2026-11-28T11:30:00.000Z',
  },
];

export const SEED_OFFICERS: Array<OfficerProfile & { pin: string }> = [
  {
    id: 'KVK-01',
    name: 'Dr. R. K. Verma',
    designation: 'Senior Agronomist',
    kvkCenter: 'KVK Bhopal',
    specialization: 'Wheat & Pulse Diseases',
    pin: '2026',
  },
  {
    id: 'KVK-02',
    name: 'Dr. Meenakshi Joshi',
    designation: 'Plant Pathologist',
    kvkCenter: 'KVK Sehore',
    specialization: 'Soybean & Fungal Blight',
    pin: '2026',
  },
  {
    id: 'KVK-03',
    name: 'Shri Rajesh Tiwari',
    designation: 'Entomology Officer',
    kvkCenter: 'KVK Raisen',
    specialization: 'Pod Borer & Aphid Control',
    pin: '2026',
  },
  {
    id: 'KVK-04',
    name: 'Dr. Pradeep Chouhan',
    designation: 'Soil & Nutrient Expert',
    kvkCenter: 'KVK Vidisha',
    specialization: 'NPK & Black Cotton Soil',
    pin: '2026',
  },
  {
    id: 'KVK-05',
    name: 'Smt. Sunita Deshmukh',
    designation: 'Horticulture Specialist',
    kvkCenter: 'KVK Indore',
    specialization: 'Tomato, Onion & Banana Care',
    pin: '2026',
  },
];

export function findOfficerByCredentials(identifier: string, pin?: string): OfficerProfile | null {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return null;
  const matched = SEED_OFFICERS.find(
    (o) =>
      o.id.toLowerCase() === clean ||
      o.name.toLowerCase() === clean ||
      (clean.length >= 3 && o.name.toLowerCase().includes(clean))
  );
  if (!matched) return null;
  if (pin !== undefined && pin.trim() && pin.trim() !== matched.pin) {
    return null;
  }
  const { pin: _pin, ...publicOfficer } = matched;
  return publicOfficer;
}

const SEED_ESCALATIONS: EscalationTicket[] = [
  {
    id: 'ESC-2501',
    createdAt: '2026-12-01T09:15:00.000Z',
    farmerName: 'Ramesh Patidar',
    district: 'Bhopal',
    crop: 'Wheat (Gehun)',
    season: 'Rabi (Winter / Nov–Mar)',
    language: 'hi',
    query: 'गेहूँ की पत्तियों पर पीली धारियां और पीला पाउडर दिख रहा है, क्या छिड़काव करें?',
    aiSummary: 'Possible Wheat Yellow Rust infection; immediate field check and Propiconazole spray advised.',
    detectedIssue: 'Wheat Yellow Rust — Early Stage',
    severity: 'High',
    status: 'Pending',
    hasImage: true,
  },
  {
    id: 'ESC-2502',
    createdAt: '2026-12-01T14:40:00.000Z',
    farmerName: 'Mahendra Singh Rajput',
    district: 'Sehore',
    crop: 'Gram (Chana)',
    season: 'Rabi (Winter / Nov–Mar)',
    language: 'en',
    query: 'Green caterpillars boring holes in young gram pods across the west side of the field.',
    aiSummary: 'Gram Pod Borer (Helicoverpa armigera) infestation crossing threshold.',
    detectedIssue: 'Gram Pod Borer (Illi)',
    severity: 'High',
    status: 'Resolved',
    officerNote:
      'Install 5 pheromone traps per acre and spray Emamectin Benzoate 5 SG at 0.4 g/L in clean water during evening hours.',
    officerName: 'Dr. R. K. Verma (KVK Bhopal)',
    resolvedAt: '2026-12-02T05:30:00.000Z',
    hasImage: false,
  },
  {
    id: 'ESC-2503',
    createdAt: '2026-12-02T06:10:00.000Z',
    farmerName: 'Sunita Lodhi',
    district: 'Raisen',
    crop: 'Paddy (Rice)',
    season: 'Kharif (Monsoon / Jun–Oct)',
    language: 'en',
    query: 'Diamond-shaped brown spots with grey centers appearing on rice leaves.',
    aiSummary: 'Paddy Leaf Blast symptoms detected on standing crop.',
    detectedIssue: 'Paddy Leaf Blast',
    severity: 'Medium',
    status: 'Pending',
    hasImage: true,
  },
];

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readFarmers(): FarmerProfile[] {
  ensureDataDir();
  if (!fs.existsSync(FARMERS_FILE)) {
    fs.writeFileSync(FARMERS_FILE, JSON.stringify(SEED_FARMERS, null, 2), 'utf-8');
    return SEED_FARMERS;
  }
  try {
    const raw = fs.readFileSync(FARMERS_FILE, 'utf-8');
    return JSON.parse(raw) as FarmerProfile[];
  } catch {
    return SEED_FARMERS;
  }
}

export function writeFarmers(farmers: FarmerProfile[]): void {
  ensureDataDir();
  fs.writeFileSync(FARMERS_FILE, JSON.stringify(farmers, null, 2), 'utf-8');
}

export function readEscalations(): EscalationTicket[] {
  ensureDataDir();
  if (!fs.existsSync(ESCALATIONS_FILE)) {
    fs.writeFileSync(ESCALATIONS_FILE, JSON.stringify(SEED_ESCALATIONS, null, 2), 'utf-8');
    return SEED_ESCALATIONS;
  }
  try {
    const raw = fs.readFileSync(ESCALATIONS_FILE, 'utf-8');
    return JSON.parse(raw) as EscalationTicket[];
  } catch {
    return SEED_ESCALATIONS;
  }
}

export function writeEscalations(tickets: EscalationTicket[]): void {
  ensureDataDir();
  fs.writeFileSync(ESCALATIONS_FILE, JSON.stringify(tickets, null, 2), 'utf-8');
}

export function readHistory(): QueryHistoryEntry[] {
  ensureDataDir();
  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  try {
    const raw = fs.readFileSync(HISTORY_FILE, 'utf-8');
    return JSON.parse(raw) as QueryHistoryEntry[];
  } catch {
    return [];
  }
}

export function appendHistory(entry: QueryHistoryEntry): void {
  const existing = readHistory();
  const updated = [entry, ...existing].slice(0, 30);
  ensureDataDir();
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf-8');
}
