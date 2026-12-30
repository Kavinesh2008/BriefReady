import type { NextFunction, Request, Response } from 'express';
import type { IAnalysisDTO, IClarificationQuestionDTO } from '../models/analysis.model';
import type { ProjectDTO } from '../models/project.model';
import {
  checkAnalysisProjectCoverage,
  classifyAnalysisRequirements,
  createAnalysisForProject,
  generateAnalysisBrief,
  generateAnalysisQuestions,
  getAnalysesForProject,
  getAnalysisBrief,
  getAnalysisById,
  getAnalysisQuestions,
  updateAnalysisBrief,
  updateAnalysisQuestion,
  verifyAnalysisEvidence,
  type AnalysisWithProjectResult,
  type BriefResponsePayload,
  type CoverageAnalysisResult,
  type CreateAnalysisResult,
} from '../services/analysis.service';
import type { ApiResponse } from '../types/api.types';
import { ApiError } from '../utils/apiError';
import { isRecord } from '../utils/validation';

function requireUserId(req: Request): string {
  if (!req.user?.id) {
    throw new ApiError(401, 'Authentication required.', 'AUTH_REQUIRED');
  }
  return req.user.id;
}

export async function createAnalysisController(
  req: Request,
  res: Response<ApiResponse<CreateAnalysisResult>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const projectId = String(req.params.projectId ?? '');
    if (req.body !== undefined && !isRecord(req.body)) {
      throw new ApiError(400, 'Invalid request body.', 'VALIDATION_ERROR');
    }

    const rawOriginalRequest = isRecord(req.body) ? req.body.originalRequest : undefined;
    const result = await createAnalysisForProject(userId, projectId, rawOriginalRequest);

    res.status(201).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getAnalysisByIdController(
  req: Request,
  res: Response<ApiResponse<AnalysisWithProjectResult>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const result = await getAnalysisById(userId, analysisId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getProjectAnalysesController(
  req: Request,
  res: Response<ApiResponse<{ project: ProjectDTO; analyses: IAnalysisDTO[] }>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const projectId = String(req.params.projectId ?? '');
    const result = await getAnalysesForProject(userId, projectId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyAnalysisController(
  req: Request,
  res: Response<ApiResponse<AnalysisWithProjectResult>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const result = await verifyAnalysisEvidence(userId, analysisId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function classifyAnalysisController(
  req: Request,
  res: Response<ApiResponse<AnalysisWithProjectResult>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const result = await classifyAnalysisRequirements(userId, analysisId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function projectCoverageController(
  req: Request,
  res: Response<ApiResponse<CoverageAnalysisResult>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const result = await checkAnalysisProjectCoverage(userId, analysisId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function generateQuestionsController(
  req: Request,
  res: Response<ApiResponse<{ analysis: IAnalysisDTO; questions: IClarificationQuestionDTO[] }>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const result = await generateAnalysisQuestions(userId, analysisId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getQuestionsController(
  req: Request,
  res: Response<ApiResponse<{ questions: IClarificationQuestionDTO[] }>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const result = await getAnalysisQuestions(userId, analysisId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateQuestionController(
  req: Request,
  res: Response<ApiResponse<{ question: IClarificationQuestionDTO; analysis: IAnalysisDTO }>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const questionId = String(req.params.questionId ?? '');

    if (!isRecord(req.body)) {
      throw new ApiError(400, 'Invalid request body.', 'VALIDATION_ERROR');
    }

    const result = await updateAnalysisQuestion(userId, analysisId, questionId, {
      question: typeof req.body.question === 'string' ? req.body.question : undefined,
      status: typeof req.body.status === 'string' ? req.body.status : undefined,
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

export async function generateBriefController(
  req: Request,
  res: Response<ApiResponse<BriefResponsePayload>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const result = await generateAnalysisBrief(userId, analysisId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getBriefController(
  req: Request,
  res: Response<ApiResponse<BriefResponsePayload>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    const result = await getAnalysisBrief(userId, analysisId);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBriefController(
  req: Request,
  res: Response<ApiResponse<BriefResponsePayload>>,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const analysisId = String(req.params.analysisId ?? '');
    if (!isRecord(req.body)) {
      throw new ApiError(400, 'Invalid request body.', 'VALIDATION_ERROR');
    }

    const patch = req.body.briefSections ?? req.body;
    const result = await updateAnalysisBrief(userId, analysisId, patch);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}
