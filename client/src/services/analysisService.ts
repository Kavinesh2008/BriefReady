import type { ApiResponse } from '@/types/api';
import type {
  AnalysisRecord,
  AnalysisWithProjectResponse,
  CoverageAnalysisResponse,
  CreateAnalysisResponse,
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
