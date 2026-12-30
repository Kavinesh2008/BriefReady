export type ProjectStatus = 'Draft' | 'Analyzed' | 'Completed';

export interface ProjectRecord {
  id: string;
  userId: string;
  name: string;
  description: string;
  category: string;
  originalRequest: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  category?: string;
  originalRequest?: string;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  category?: string;
  originalRequest?: string;
}

export interface GetProjectsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProjectStatus | 'All';
}

export interface ProjectPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedProjectsResponse {
  projects: ProjectRecord[];
  pagination: ProjectPagination;
}

export interface ProjectStats {
  totalProjects: number;
  draftProjects: number;
  analyzedProjects: number;
  completedProjects: number;
}

export interface DeleteProjectResponse {
  deletedProjectId: string;
  deletedAnalysesCount: number;
}
