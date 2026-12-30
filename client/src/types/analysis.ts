import type { ProjectRecord } from './project';

export type RequirementStatus = 'Confirmed' | 'Unclear' | 'Missing';
export type AnalysisStatus = 'Pending' | 'Completed' | 'Failed';
export type VerificationStatus = 'Verified' | 'Needs Review' | 'Unsupported' | 'Contradictory';

export interface AmbiguityRecord {
  term: string;
  sourceEvidence: string;
  ambiguityType: string;
  explanation: string;
  relatedRequirementId: string;
  requiresClarification: boolean;
}

export interface RequirementRecord {
  title: string;
  description: string;
  category: string;
  status: RequirementStatus;
  sourceEvidence: string;
  verificationReason: string;
  classificationReason?: string;
  confidence?: number;
  // Evidence verification engine fields (separate from classification `status`)
  isEvidenceValid?: boolean;
  isMeaningSupported?: boolean;
  isTentative?: boolean;
  containsNegation?: boolean;
  hasContradiction?: boolean;
  verificationStatus?: VerificationStatus;
}

export interface ClarificationQuestion {
  question: string;
  reason?: string;
  priority: 'High' | 'Medium' | 'Low';
  relatedRequirement?: string;
}

export interface AnalysisRecord {
  id: string;
  projectId: string;
  userId: string;
  originalRequest: string;
  requirements: RequirementRecord[];
  ambiguities: AmbiguityRecord[];
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  clarificationQuestions: ClarificationQuestion[];
  generatedBrief: string;
  analysisStatus: AnalysisStatus;
  classifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnalysisResponse {
  analysis: AnalysisRecord;
  project: ProjectRecord;
}

export interface AnalysisWithProjectResponse {
  analysis: AnalysisRecord;
  project: ProjectRecord | null;
}
