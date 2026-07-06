/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ComplaintCategory =
  | 'Water Supply'
  | 'Roads & Connectivity'
  | 'Electricity & Power'
  | 'Sanitation & Waste'
  | 'Healthcare Access'
  | 'Education & Schools'
  | 'Environment & Agriculture'
  | 'Public Safety';

export type SubmissionSource = 'voice' | 'text' | 'photo' | 'whatsapp';

export interface GeolocationData {
  lat: number;
  lng: number;
}

export interface VillageProfile {
  id: string;
  name: string;
  population: number;
  povertyIndex: number; // 0 (wealthy) to 1 (impoverished)
  literacyRate: number; // percentage
  roadConnectivity: number; // percentage of habitations connected
  waterQualityIndex: number; // percentage score
  powerReliability: number; // average hours of quality supply per day
  healthAccessKm: number; // average distance to nearest primary healthcare center
  budgetPlanned: number; // current allocated MP/Council funds in USD/INR
  lat: number;
  lng: number;
  existingProjects: string[];
}

export interface CitizenSubmission {
  id: string;
  source: SubmissionSource;
  sourceLanguage: string;
  originalTranscript: string;
  translatedText: string;
  category: ComplaintCategory;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  formalPolicyProposal: string; // Drafted formal policy proposal for administrative review
  formalComplaintFile: string;  // Standard administrative complaint format
  photoUrl?: string;
  geolocation: GeolocationData;
  detectedVillageId: string; // Matches a VillageProfile ID
  voiceAudioUrl?: string; // If submitted via voice
  createdAt: string;
  status: 'submitted' | 'under_review' | 'dispatched_to_council' | 'resolved';
  administrativeNotes?: string;
}

export interface DevelopmentRecommendation {
  id: string;
  title: string;
  category: ComplaintCategory;
  targetVillageId: string;
  priorityScore: number; // calculated mathematically and enhanced by Gemini
  estimatedCost: number; // simulated cost
  citizenDemandVolume: number; // number of submissions matching this
  demographicFactorWeight: number; // derived from poverty/literacy/infrastructure gap
  coreJustification: string;
  formalActionPlan: string;
  status: 'proposed' | 'approved' | 'budget_allocated' | 'in_progress' | 'completed';
}

export interface AnalyticsSummary {
  totalSubmissions: number;
  byCategory: Record<ComplaintCategory, number>;
  byVillage: Record<string, number>;
  bySource: Record<SubmissionSource, number>;
  urgencyDistribution: Record<string, number>;
}
