import mongoose from 'mongoose';
import { getDatabaseStatus } from '../config/database';
import { Analysis } from '../models/analysis.model';
import {
  PROJECT_STATUSES,
  Project,
  toProjectDTO,
  type ProjectDTO,
  type ProjectStatus,
} from '../models/project.model';
import { ApiError } from '../utils/apiError';

export interface CreateProjectInput {
  name: string;
  description?: string;
  category?: string;
  originalRequest?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  category?: string;
  originalRequest?: string;
}

export interface ListProjectsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface PaginatedProjectsResult {
  projects: ProjectDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ProjectStatsResult {
  totalProjects: number;
  draftProjects: number;
  analyzedProjects: number;
  completedProjects: number;
}

function ensureDatabaseConnected(): void {
  if (getDatabaseStatus() !== 'connected') {
    throw new ApiError(
      503,
      'Database connection is unavailable. Please ensure MongoDB Atlas is configured and reachable.',
      'DATABASE_UNAVAILABLE'
    );
  }
}

function assertValidObjectId(id: string, label = 'project ID'): void {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format.`, 'INVALID_PROJECT_ID');
  }
}

function toOwnerObjectId(userId: string): mongoose.Types.ObjectId {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(401, 'Invalid authenticated user session.', 'INVALID_SESSION');
  }
  return new mongoose.Types.ObjectId(userId);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeStatusFilter(status?: string): ProjectStatus | undefined {
  if (!status || status.trim() === '' || status.toLowerCase() === 'all') {
    return undefined;
  }

  const matched = PROJECT_STATUSES.find(
    (item) => item.toLowerCase() === status.trim().toLowerCase()
  );

  if (!matched) {
    throw new ApiError(
      400,
      'Invalid status filter. Allowed values: Draft, Analyzed, Completed.',
      'INVALID_STATUS_FILTER'
    );
  }

  return matched;
}

export async function createProject(
  userId: string,
  input: CreateProjectInput
): Promise<ProjectDTO> {
  ensureDatabaseConnected();

  const name = input.name.trim();
  const description = (input.description ?? '').trim();
  const category = (input.category ?? '').trim() || 'General';
  const originalRequest = input.originalRequest ?? '';

  if (!name) {
    throw new ApiError(400, 'Project name is required.', 'VALIDATION_ERROR');
  }
  if (name.length < 2 || name.length > 120) {
    throw new ApiError(
      400,
      'Project name must be between 2 and 120 characters.',
      'VALIDATION_ERROR'
    );
  }
  if (description.length > 1000) {
    throw new ApiError(
      400,
      'Description must be 1000 characters or fewer.',
      'VALIDATION_ERROR'
    );
  }
  if (category.length > 60) {
    throw new ApiError(400, 'Category must be 60 characters or fewer.', 'VALIDATION_ERROR');
  }
  if (originalRequest.length > 15000) {
    throw new ApiError(
      400,
      'Original request must be 15,000 characters or fewer.',
      'VALIDATION_ERROR'
    );
  }

  const project = await Project.create({
    userId: toOwnerObjectId(userId),
    name,
    description,
    category,
    originalRequest,
    status: 'Draft',
  });

  return toProjectDTO(project);
}

export async function getProjects(
  userId: string,
  query: ListProjectsQuery
): Promise<PaginatedProjectsResult> {
  ensureDatabaseConnected();

  const page = Number.isFinite(query.page) && (query.page ?? 1) >= 1 ? Math.floor(query.page!) : 1;
  const rawLimit = Number.isFinite(query.limit) ? Math.floor(query.limit!) : 10;
  const limit = Math.min(Math.max(rawLimit, 1), 50);
  const statusFilter = normalizeStatusFilter(query.status);
  const search = (query.search ?? '').trim();

  const filter: Record<string, unknown> = {
    userId: toOwnerObjectId(userId),
  };

  if (statusFilter) {
    filter.status = statusFilter;
  }

  if (search) {
    const safePattern = new RegExp(escapeRegex(search.slice(0, 100)), 'i');
    filter.$or = [{ name: safePattern }, { description: safePattern }, { category: safePattern }];
  }

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Project.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit),
    Project.countDocuments(filter),
  ]);

  return {
    projects: items.map(toProjectDTO),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProjectById(userId: string, projectId: string): Promise<ProjectDTO> {
  ensureDatabaseConnected();
  assertValidObjectId(projectId);

  const project = await Project.findOne({
    _id: projectId,
    userId: toOwnerObjectId(userId),
  });

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  return toProjectDTO(project);
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: UpdateProjectInput
): Promise<ProjectDTO> {
  ensureDatabaseConnected();
  assertValidObjectId(projectId);

  const updates: Record<string, string> = {};

  if (input.name !== undefined) {
    const name = input.name.trim();
    if (name.length < 2 || name.length > 120) {
      throw new ApiError(
        400,
        'Project name must be between 2 and 120 characters.',
        'VALIDATION_ERROR'
      );
    }
    updates.name = name;
  }

  if (input.description !== undefined) {
    const description = input.description.trim();
    if (description.length > 1000) {
      throw new ApiError(
        400,
        'Description must be 1000 characters or fewer.',
        'VALIDATION_ERROR'
      );
    }
    updates.description = description;
  }

  if (input.category !== undefined) {
    const category = input.category.trim() || 'General';
    if (category.length > 60) {
      throw new ApiError(400, 'Category must be 60 characters or fewer.', 'VALIDATION_ERROR');
    }
    updates.category = category;
  }

  if (input.originalRequest !== undefined) {
    const originalRequest = input.originalRequest;
    if (originalRequest.length > 15000) {
      throw new ApiError(
        400,
        'Original request must be 15,000 characters or fewer.',
        'VALIDATION_ERROR'
      );
    }
    updates.originalRequest = originalRequest;
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid update fields were provided.', 'VALIDATION_ERROR');
  }

  const project = await Project.findOneAndUpdate(
    {
      _id: projectId,
      userId: toOwnerObjectId(userId),
    },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  return toProjectDTO(project);
}

export async function deleteProject(
  userId: string,
  projectId: string
): Promise<{ deletedProjectId: string; deletedAnalysesCount: number }> {
  ensureDatabaseConnected();
  assertValidObjectId(projectId);

  const ownerId = toOwnerObjectId(userId);
  const deletedProject = await Project.findOneAndDelete({
    _id: projectId,
    userId: ownerId,
  });

  if (!deletedProject) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  // Cascade-delete associated analysis records to prevent orphaned data
  const deletedAnalyses = await Analysis.deleteMany({
    projectId: deletedProject._id,
    userId: ownerId,
  });

  return {
    deletedProjectId: String(deletedProject._id),
    deletedAnalysesCount: deletedAnalyses.deletedCount ?? 0,
  };
}

export async function getProjectStats(userId: string): Promise<ProjectStatsResult> {
  ensureDatabaseConnected();

  const ownerId = toOwnerObjectId(userId);
  const grouped = await Project.aggregate<{ _id: ProjectStatus; count: number }>([
    { $match: { userId: ownerId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  let draftProjects = 0;
  let analyzedProjects = 0;
  let completedProjects = 0;

  for (const row of grouped) {
    if (row._id === 'Draft') draftProjects = row.count;
    if (row._id === 'Analyzed') analyzedProjects = row.count;
    if (row._id === 'Completed') completedProjects = row.count;
  }

  return {
    totalProjects: draftProjects + analyzedProjects + completedProjects,
    draftProjects,
    analyzedProjects,
    completedProjects,
  };
}
