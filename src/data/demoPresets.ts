import type { OfficerProfile } from '../types';

/**
 * Structured 5-option demo presets for Farmer Registration & Officer Login fields.
 */

export const SAMPLE_FARMER_NAMES = [
  'Suresh Meena',
  'Kavita Verma',
  'Rajendra Patel',
  'Anita Sharma',
  'Deepak Chouhan',
] as const;

export const SAMPLE_FARMER_PHONES = [
  '9826543210',
  '9425678901',
  '9981122334',
  '9752334455',
  '9111223344',
] as const;

export const SAMPLE_VILLAGES = [
  'Phanda Kalan',
  'Berasia',
  'Ashta',
  'Obedullaganj',
  'Kolar Road',
] as const;

export const SAMPLE_DISTRICTS = [
  'Bhopal',
  'Sehore',
  'Raisen',
  'Vidisha',
  'Indore',
] as const;

export const SAMPLE_LAND_ACRES = ['2.0', '3.5', '5.0', '7.5', '10.0'] as const;

export const SAMPLE_CROPS = [
  'Wheat (Gehun)',
  'Soybean',
  'Gram (Chana)',
  'Paddy (Rice)',
  'Vegetables (Tomato / Onion)',
] as const;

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

export const OFFICER_ADVISORY_PRESETS = [
  'Spray Propiconazole 25 EC (1 ml/L) in 200 L water/acre during calm morning hours; pause Urea top-dressing for 10 days.',
  'Install 5 pheromone traps/acre and spray Emamectin Benzoate 5 SG (0.4 g/L) during evening feeding hours.',
  'Remove severely infected lower leaves and spray Mancozeb 75 WP (2 g/L) with a spreader-sticker at 10-day interval.',
  'Drench root zone with Trichoderma viride (5 g/L) or Copper Oxychloride (2.5 g/L) and ensure proper field drainage.',
  'Visit block KVK Soil Testing Lab with soil sample; apply Neem oil 1500 ppm (3 ml/L) for safe early pest control.',
] as const;
