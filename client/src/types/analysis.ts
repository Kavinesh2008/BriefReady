import type { ProjectRecord } from './project';

export type RequirementStatus = 'Confirmed' | 'Unclear' | 'Missing';
export type AnalysisStatus = 'Pending' | 'Completed' | 'Failed';

export interface RequirementRecord {
  title: string;
  description: string;
  category: string;
  status: RequirementStatus;
  sourceEvidence: string;
  verificationReason: string;
  confidence?: number;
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
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  clarificationQuestions: ClarificationQuestion[];
  generatedBrief: string;
  analysisStatus: AnalysisStatus;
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
