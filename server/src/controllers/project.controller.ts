import type { NextFunction, Request, Response } from 'express';
import type { ProjectDTO } from '../models/project.model';
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  getProjectStats,
  updateProject,
  type PaginatedProjectsResult,
  type ProjectStatsResult,
} from '../services/project.service';
import type { ApiResponse } from '../types/api.types';
import { ApiError } from '../utils/apiError';
import { isRecord } from '../utils/validation';

function requireUserId(req: Request): string {
  if (!req.user?.id) {
    throw new ApiError(401, 'Authentication required.', 'AUTH_REQUIRED');
  }
  return req.user.id;
}

function getOptionalString(body: Record<string, unknown>, field: string): string | undefined {
  const value = body[field];
  if (value === undefined) return undefined;
  return typeof value === 'string' ? value : '';
}

function parsePositiveInt(value: unknown, fallback: number): number {
  if (typeof value !== 'string') return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export async function createProjectController(
  req: Request,
  res: Response<ApiResponse<{ project: ProjectDTO }>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    if (!isRecord(req.body)) {
      throw new ApiError(400, 'Invalid request body.', 'VALIDATION_ERROR');
    }

    const name = typeof req.body.name === 'string' ? req.body.name : '';
    const project = await createProject(userId, {
      name,
      description: getOptionalString(req.body, 'description'),
      category: getOptionalString(req.body, 'category'),
      originalRequest: getOptionalString(req.body, 'originalRequest'),
    });

    res.status(201).json({
      success: true,
      data: { project },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getProjectsController(
  req: Request,
  res: Response<ApiResponse<PaginatedProjectsResult>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const result = await getProjects(userId, {
      page: parsePositiveInt(req.query.page, 1),
      limit: parsePositiveInt(req.query.limit, 10),
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getProjectStatsController(
  req: Request,
  res: Response<ApiResponse<ProjectStatsResult>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const stats = await getProjectStats(userId);

    res.status(200).json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getProjectByIdController(
  req: Request,
  res: Response<ApiResponse<{ project: ProjectDTO }>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const projectId = String(req.params.id ?? '');
    const project = await getProjectById(userId, projectId);

    res.status(200).json({
      success: true,
      data: { project },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProjectController(
  req: Request,
  res: Response<ApiResponse<{ project: ProjectDTO }>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    if (!isRecord(req.body)) {
      throw new ApiError(400, 'Invalid request body.', 'VALIDATION_ERROR');
    }

    const projectId = String(req.params.id ?? '');
    const project = await updateProject(userId, projectId, {
      name: getOptionalString(req.body, 'name'),
      description: getOptionalString(req.body, 'description'),
      category: getOptionalString(req.body, 'category'),
      originalRequest: getOptionalString(req.body, 'originalRequest'),
    });

    res.status(200).json({
      success: true,
      data: { project },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProjectController(
  req: Request,
  res: Response<ApiResponse<{ deletedProjectId: string; deletedAnalysesCount: number }>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const projectId = String(req.params.id ?? '');
    const result = await deleteProject(userId, projectId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}
