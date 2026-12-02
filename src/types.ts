export type SupportedLanguage = 'en' | 'hi';

export interface FarmerProfile {
  id: string;
  name: string;
  phone: string;
  village: string;
  district: string;
  landAcres: string;
  soilType: string;
  primaryCrop: string;
  preferredLanguage: SupportedLanguage;
  createdAt: string;
}

export interface OfficerProfile {
  id: string;
  name: string;
  designation: string;
  kvkCenter: string;
  specialization: string;
  pin?: string;
}

export interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatRequestPayload {
  farmerId?: string;
  farmerName?: string;
  message: string;
  crop: string;
  district: string;
  season: string;
  soilType: string;
  language: SupportedLanguage;
  imageBase64?: string;
  imageMimeType?: string;
  sampleId?: string;
  matchedArticleId?: string;
  history?: ChatHistoryTurn[];
}

export interface AdvisoryResult {
  queryId: string;
  timestamp: string;
  sourceType: 'gemini-ai' | 'local-dataset';
  detectedIssue: string;
  issueCategory: 'Disease' | 'Pest' | 'Nutrient Deficiency' | 'Weather & Irrigation' | 'General Agronomy';
  confidenceLevel: 'High' | 'Moderate' | 'Low';
  severity: 'Low' | 'Medium' | 'High';
  localizedSummary: string;
  immediateActionSteps: string[];
  organicRemedy: string;
  chemicalTreatment: string;
  preventiveMeasures: string[];
  matchedKnowledgeRefs: string[];
  shouldEscalate: boolean;
  escalationReason: string;
}

export interface EscalationTicket {
  id: string;
  createdAt: string;
  farmerName: string;
  district: string;
  crop: string;
  season: string;
  language: SupportedLanguage;
  query: string;
  aiSummary: string;
  detectedIssue: string;
  severity: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Resolved';
  officerNote?: string;
  officerName?: string;
  resolvedAt?: string;
  hasImage: boolean;
}

export interface QueryHistoryEntry {
  queryId: string;
  timestamp: string;
  farmerName: string;
  crop: string;
  district: string;
  season: string;
  language: SupportedLanguage;
  query: string;
  detectedIssue: string;
  severity: 'Low' | 'Medium' | 'High';
  confidenceLevel: 'High' | 'Moderate' | 'Low';
  hasImage: boolean;
}

export interface KnowledgeArticle {
  id: string;
  crop: string;
  seasonGroup?: 'Rabi' | 'Kharif' | 'Zaid / Perennial';
  classifiedFolder?: string;
  title: string;
  titleHi: string;
  category: 'Disease' | 'Pest' | 'Nutrient Deficiency' | 'Weather & Irrigation';
  severity: 'Low' | 'Medium' | 'High';
  pathogenOrCause: string;
  peakSeason: string;
  highRiskDistricts: string[];
  symptoms: string[];
  summaryEn: string;
  summaryHi: string;
  stepsEn: string[];
  stepsHi: string[];
  organicControl: string;
  organicControlHi: string;
  chemicalControl: string;
  chemicalControlHi: string;
  prevention: string;
  sourceRef: string;
  sampleImageUrl?: string;
  sampleQueryEn?: string;
  sampleQueryHi?: string;
}

export interface MandiRateItem {
  crop: string;
  hindiName: string;
  mandiLocation: string;
  mspPerQuintal: number;
  modalRatePerQuintal: number;
  season: string;
}
