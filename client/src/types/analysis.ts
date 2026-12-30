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

export type QuestionStatus = 'Pending' | 'Answered' | 'Skipped';

export interface ClarificationQuestion {
  id: string;
  question: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  reason: string;
  relatedRequirementIds: string[];
  relatedDecisionIds: string[];
  sourceEvidence?: string;
  status: QuestionStatus;
  createdAt: string;
}

export type CoverageStatus = 'Addressed' | 'Missing' | 'Needs Review' | 'Not Applicable';
export type DecisionPriority = 'High' | 'Medium' | 'Low';

export interface CoverageDecisionRecord {
  decisionTitle: string;
  description: string;
  category: string;
  priority: DecisionPriority;
  coverageStatus: CoverageStatus;
  relatedRequirementIds: string[];
  reason: string;
  suggestedClarification: string;
  isRequiredForProject: boolean;
}

export interface CoverageSummary {
  checklistUsed: string;
  totalEvaluated: number;
  addressedCount: number;
  missingCount: number;
  needsReviewCount: number;
  notApplicableCount: number;
}

export interface AnalysisRecord {
  id: string;
  projectId: string;
  userId: string;
  originalRequest: string;
  requirements: RequirementRecord[];
  ambiguities: AmbiguityRecord[];
  coverageDecisions: CoverageDecisionRecord[];
  coverageChecklistUsed?: string;
  coverageCheckedAt?: string;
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

export interface CoverageAnalysisResponse extends AnalysisWithProjectResponse {
  summary: CoverageSummary;
}

export interface CreateAnalysisResponse {
  analysis: AnalysisRecord;
  project: ProjectRecord;
}

export interface AnalysisWithProjectResponse {
  analysis: AnalysisRecord;
  project: ProjectRecord | null;
}
