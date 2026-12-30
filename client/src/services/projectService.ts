import type { ApiResponse } from '@/types/api';
import type {
  CreateProjectPayload,
  DeleteProjectResponse,
  GetProjectsParams,
  PaginatedProjectsResponse,
  ProjectRecord,
  ProjectStats,
  UpdateProjectPayload,
} from '@/types/project';
import { apiRequest } from './apiClient';

export function createProject(
  payload: CreateProjectPayload
): Promise<ApiResponse<{ project: ProjectRecord }>> {
  return apiRequest<{ project: ProjectRecord }>('/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getProjects(
  params: GetProjectsParams = {}
): Promise<ApiResponse<PaginatedProjectsResponse>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.search && params.search.trim()) {
    searchParams.set('search', params.search.trim());
  }
  if (params.status && params.status !== 'All') {
    searchParams.set('status', params.status);
  }

  const query = searchParams.toString();
  return apiRequest<PaginatedProjectsResponse>(query ? `/projects?${query}` : '/projects', {
    method: 'GET',
  });
}

export function getProjectById(id: string): Promise<ApiResponse<{ project: ProjectRecord }>> {
  return apiRequest<{ project: ProjectRecord }>(`/projects/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
}

export function updateProject(
  id: string,
  payload: UpdateProjectPayload
): Promise<ApiResponse<{ project: ProjectRecord }>> {
  return apiRequest<{ project: ProjectRecord }>(`/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteProject(id: string): Promise<ApiResponse<DeleteProjectResponse>> {
  return apiRequest<DeleteProjectResponse>(`/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function getProjectStats(): Promise<ApiResponse<ProjectStats>> {
  return apiRequest<ProjectStats>('/projects/stats', {
    method: 'GET',
  });
}
