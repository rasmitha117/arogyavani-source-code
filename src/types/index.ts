export type AppTab = 'voice' | 'hospitals' | 'reports' | 'info' | 'summary';
export type InfoSubTab = 'schemes' | 'medicines' | 'helplines';
export type LanguageMode = 'auto' | 'te' | 'tenglish' | 'en';
export type ResolvedLanguage = 'te' | 'tenglish' | 'en';

export interface ApiVoiceChatResponse {
  heardText?: string;
  answer: string;
  spokenText: string;
  detectedLanguage: ResolvedLanguage;
  intent: string;
  sourcesUsed: string[];
  isEmergency: boolean;
  confidence: 'high' | 'medium' | 'low';
  suggestedAction: string;
  suggestedTab?: AppTab | InfoSubTab | '';
  followUpQuestions: string[];
  disclaimer: string;
  emergencyReason?: string;
  lastUpdated: string;
  mode?: 'ai' | 'fallback';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: ResolvedLanguage;
  timestamp: string;
  spokenText?: string;
  intent?: string;
  sourcesUsed?: string[];
  isEmergency?: boolean;
  emergencyReason?: string;
  confidence?: 'high' | 'medium' | 'low';
  suggestedAction?: string;
  suggestedTab?: AppTab | InfoSubTab | '';
  followUpQuestions?: string[];
  disclaimer?: string;
  lastUpdated?: string;
  mode?: 'ai' | 'fallback';
}

export type FacilityFilter =
  | 'All'
  | 'PHC / UPHC'
  | 'Govt Hospital'
  | 'CHC'
  | 'Jan Aushadhi';

export interface Facility {
  id: string;
  name: string;
  nameTe?: string;
  type: 'PHC' | 'UPHC' | 'Govt Hospital' | 'CHC' | 'Jan Aushadhi';
  distanceKm: number;
  lat: number;
  lon: number;
  address: string;
  timings: string;
  phone: string;
  services: string[];
  source: string;
}

export interface FacilitiesApiResponse {
  facilities: Facility[];
  source: string;
  usingLiveLocation: boolean;
  center: { lat: number; lon: number };
}

export interface ReportFinding {
  testName: string;
  observedValue: string;
  referenceRange: string;
  status: 'normal' | 'high' | 'low';
  plainExplanation: string;
}

export interface ReportAnalysis {
  documentType: string;
  summary: string;
  spokenSummary: string;
  findings: ReportFinding[];
  questionsForDoctor: string[];
  urgentWarning: string;
  disclaimer: string;
  language?: ResolvedLanguage;
  mode?: 'ai' | 'sample' | 'fallback';
}

export type SchemeCategory =
  | 'All'
  | 'Health Insurance'
  | 'Vaccination'
  | 'Maternal & Child'
  | 'Free Screening'
  | 'Low-Cost Medicines';

export interface HealthScheme {
  id: string;
  category: Exclude<SchemeCategory, 'All'>;
  verifiedLabel: string;
  title: string;
  titleTe: string;
  description: string;
  eligibility: string;
  whereToGo: string;
  helpfulDocuments: string;
  helpline: string;
  voicePrompt: string;
}

export interface ReferenceMedicine {
  id: string;
  category: string;
  availability: 'Common OTC' | 'Prescription only';
  name: string;
  nameTe: string;
  uses: string;
  precautions: string;
  whenToSeeDoctor: string;
  source: string;
}

export interface MedicineApiResponse {
  name: string;
  category: string;
  commonUses: string;
  precautions: string;
  sideEffects: string;
  whenToSeeDoctor: string;
  storage: string;
  prescriptionRequired: boolean;
  spokenSummary: string;
  source: string;
  lastUpdated: string;
  mode?: 'ai' | 'reference' | 'fallback';
}

export type HelplineCategory =
  | 'All'
  | 'Emergency'
  | 'Health Info'
  | 'Women & Child'
  | 'Mental Health'
  | 'Schemes';

export interface HelplineItem {
  id: string;
  number: string;
  name: string;
  nameTe: string;
  category: Exclude<HelplineCategory, 'All'>;
  badge: string;
  hours: string;
  description: string;
}

export interface QuickSymptom {
  id: string;
  tabLabel: string;
  titleTe: string;
  safeNextStepsHeading: string;
  safeNextSteps: string[];
  warningSignsHeading: string;
  warningSigns: string[];
  urgentFooter: string;
  source: string;
  voiceButtonLabel: string;
  voicePrompt: string;
  isEmergencyDefault?: boolean;
}

export interface SummaryListItem {
  id: string;
  text: string;
  included: boolean;
}

export interface VisitSummaryData {
  consentGranted: boolean;
  name: string;
  ageGroup: string;
  conditions: SummaryListItem[];
  medications: SummaryListItem[];
  allergies: SummaryListItem[];
  notes: SummaryListItem[];
  savedQuestions: {
    id: string;
    question: string;
    language: ResolvedLanguage;
    timestamp: string;
    included: boolean;
  }[];
  updatedAt: string;
}
