import type { ApiResponse } from '@/types/api';
import type {
  AnalysisRecord,
  AnalysisWithProjectResponse,
  BriefResponsePayload,
  ClarificationQuestion,
  CoverageAnalysisResponse,
  CreateAnalysisResponse,
  ProjectBriefSections,
  QuestionStatus,
} from '@/types/analysis';
import type { ProjectRecord } from '@/types/project';
import { apiRequest } from './apiClient';

export function createAnalysis(
  projectId: string,
  originalRequest: string
): Promise<ApiResponse<CreateAnalysisResponse>> {
  return apiRequest<CreateAnalysisResponse>(
    `/projects/${encodeURIComponent(projectId)}/analyses`,
    {
      method: 'POST',
      body: JSON.stringify({ originalRequest }),
    }
  );
}

export function getAnalysisById(
  analysisId: string
): Promise<ApiResponse<AnalysisWithProjectResponse>> {
  return apiRequest<AnalysisWithProjectResponse>(
    `/analyses/${encodeURIComponent(analysisId)}`,
    {
      method: 'GET',
    }
  );
}

export function getProjectAnalyses(
  projectId: string
): Promise<ApiResponse<{ project: ProjectRecord; analyses: AnalysisRecord[] }>> {
  return apiRequest<{ project: ProjectRecord; analyses: AnalysisRecord[] }>(
    `/projects/${encodeURIComponent(projectId)}/analyses`,
    {
      method: 'GET',
    }
  );
}

export function verifyAnalysisEvidence(
  analysisId: string
): Promise<ApiResponse<AnalysisWithProjectResponse>> {
  return apiRequest<AnalysisWithProjectResponse>(
    `/analyses/${encodeURIComponent(analysisId)}/verify`,
    {
      method: 'POST',
    }
  );
}

export function classifyAnalysisRequirements(
  analysisId: string
): Promise<ApiResponse<AnalysisWithProjectResponse>> {
  return apiRequest<AnalysisWithProjectResponse>(
    `/analyses/${encodeURIComponent(analysisId)}/classify`,
    {
      method: 'POST',
    }
  );
}

export function checkProjectCoverage(
  analysisId: string
): Promise<ApiResponse<CoverageAnalysisResponse>> {
  return apiRequest<CoverageAnalysisResponse>(
    `/analyses/${encodeURIComponent(analysisId)}/coverage`,
    {
      method: 'POST',
    }
  );
}

export function generateClarificationQuestions(
  analysisId: string
): Promise<ApiResponse<{ analysis: AnalysisRecord; questions: ClarificationQuestion[] }>> {
  return apiRequest<{ analysis: AnalysisRecord; questions: ClarificationQuestion[] }>(
    `/analyses/${encodeURIComponent(analysisId)}/questions`,
    {
      method: 'POST',
    }
  );
}

export function getAnalysisQuestions(
  analysisId: string
): Promise<ApiResponse<{ questions: ClarificationQuestion[] }>> {
  return apiRequest<{ questions: ClarificationQuestion[] }>(
    `/analyses/${encodeURIComponent(analysisId)}/questions`,
    {
      method: 'GET',
    }
  );
}

export function updateAnalysisQuestion(
  analysisId: string,
  questionId: string,
  updates: { question?: string; status?: QuestionStatus }
): Promise<ApiResponse<{ question: ClarificationQuestion; analysis: AnalysisRecord }>> {
  return apiRequest<{ question: ClarificationQuestion; analysis: AnalysisRecord }>(
    `/analyses/${encodeURIComponent(analysisId)}/questions/${encodeURIComponent(questionId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }
  );
}

export function generateProjectBrief(
  analysisId: string
): Promise<ApiResponse<BriefResponsePayload>> {
  return apiRequest<BriefResponsePayload>(
    `/analyses/${encodeURIComponent(analysisId)}/brief`,
    {
      method: 'POST',
    }
  );
}

export function getProjectBrief(
  analysisId: string
): Promise<ApiResponse<BriefResponsePayload>> {
  return apiRequest<BriefResponsePayload>(
    `/analyses/${encodeURIComponent(analysisId)}/brief`,
    {
      method: 'GET',
    }
  );
}

export function updateProjectBrief(
  analysisId: string,
  briefSections: Partial<ProjectBriefSections>
): Promise<ApiResponse<BriefResponsePayload>> {
  return apiRequest<BriefResponsePayload>(
    `/analyses/${encodeURIComponent(analysisId)}/brief`,
    {
      method: 'PATCH',
      body: JSON.stringify({ briefSections }),
    }
  );
}
