import mongoose from 'mongoose';
import { getDatabaseStatus } from '../config/database';
import { Analysis, toAnalysisDTO, type IAnalysisDTO } from '../models/analysis.model';
import { Project, toProjectDTO, type ProjectDTO } from '../models/project.model';
import { ApiError } from '../utils/apiError';
import { verifyAllRequirements } from './evidenceVerification.service';
import { ingestClientRequest } from './requestIngestion.service';
import { extractCandidateRequirements } from './requirementExtraction.service';

export interface CreateAnalysisResult {
  analysis: IAnalysisDTO;
  project: ProjectDTO;
}

export interface AnalysisWithProjectResult {
  analysis: IAnalysisDTO;
  project: ProjectDTO | null;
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

function assertValidObjectId(id: string, label: string): void {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format.`, 'INVALID_ID');
  }
}

/**
 * Ingests the original client request verbatim, extracts unverified candidate requirements
 * with exact substring evidence, persists the Analysis record, and updates Project status.
 */
export async function createAnalysisForProject(
  userId: string,
  projectId: string,
  rawClientRequest: unknown
): Promise<CreateAnalysisResult> {
  ensureDatabaseConnected();
  assertValidObjectId(projectId, 'project ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const project = await Project.findOne({ _id: projectId, userId: ownerId });

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  // Fallback to the project's stored originalRequest only if the body omits it completely.
  const inputToIngest =
    rawClientRequest === undefined ? project.originalRequest : rawClientRequest;
  const ingested = ingestClientRequest(inputToIngest);

  const candidates = extractCandidateRequirements(ingested.originalRequest);

  // Enforce: at ingestion stage, zero candidates are auto-confirmed and no missing items
  // or clarification questions are generated yet.
  const confirmedCount = candidates.filter((c) => c.status === 'Confirmed').length;
  const unclearCount = candidates.filter((c) => c.status === 'Unclear').length;
  const missingCount = candidates.filter((c) => c.status === 'Missing').length;

  const analysis = await Analysis.create({
    projectId: project._id,
    userId: ownerId,
    originalRequest: ingested.originalRequest,
    requirements: candidates,
    confirmedCount,
    unclearCount,
    missingCount,
    clarificationQuestions: [],
    generatedBrief: '',
    // Extraction is complete while evidence verification remains pending in later prompts.
    analysisStatus: 'Pending',
  });

  // Preserve the exact submitted request on the Project as well and mark it as Analyzed.
  project.originalRequest = ingested.originalRequest;
  project.status = 'Analyzed';
  await project.save();

  return {
    analysis: toAnalysisDTO(analysis),
    project: toProjectDTO(project),
  };
}

export async function getAnalysisById(
  userId: string,
  analysisId: string
): Promise<AnalysisWithProjectResult> {
  ensureDatabaseConnected();
  assertValidObjectId(analysisId, 'analysis ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const analysis = await Analysis.findOne({
    _id: analysisId,
    userId: ownerId,
  });

  if (!analysis) {
    throw new ApiError(404, 'Analysis not found.', 'ANALYSIS_NOT_FOUND');
  }

  const project = await Project.findOne({
    _id: analysis.projectId,
    userId: ownerId,
  });

  return {
    analysis: toAnalysisDTO(analysis),
    project: project ? toProjectDTO(project) : null,
  };
}

export async function getAnalysesForProject(
  userId: string,
  projectId: string
): Promise<{ project: ProjectDTO; analyses: IAnalysisDTO[] }> {
  ensureDatabaseConnected();
  assertValidObjectId(projectId, 'project ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const project = await Project.findOne({
    _id: projectId,
    userId: ownerId,
  });

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  const analyses = await Analysis.find({
    projectId: project._id,
    userId: ownerId,
  }).sort({ createdAt: -1 });

  return {
    project: toProjectDTO(project),
    analyses: analyses.map(toAnalysisDTO),
  };
}

/**
 * Verifies every candidate requirement in an existing owned Analysis against its
 * verbatim originalRequest and persists updated verification fields without duplicating records.
 */
export async function verifyAnalysisEvidence(
  userId: string,
  analysisId: string
): Promise<AnalysisWithProjectResult> {
  ensureDatabaseConnected();
  assertValidObjectId(analysisId, 'analysis ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const analysis = await Analysis.findOne({
    _id: analysisId,
    userId: ownerId,
  });

  if (!analysis) {
    throw new ApiError(404, 'Analysis not found.', 'ANALYSIS_NOT_FOUND');
  }

  // Convert Mongoose subdocuments to plain objects before enriching them
  const plainRequirements = analysis.requirements.map((req) => ({
    title: req.title,
    description: req.description,
    category: req.category,
    status: req.status,
    sourceEvidence: req.sourceEvidence,
    verificationReason: req.verificationReason,
    ...(req.confidence !== undefined ? { confidence: req.confidence } : {}),
  }));

  const verifiedRequirements = verifyAllRequirements(
    plainRequirements,
    analysis.originalRequest
  );

  analysis.requirements = verifiedRequirements;
  analysis.markModified('requirements');
  await analysis.save();

  const project = await Project.findOne({
    _id: analysis.projectId,
    userId: ownerId,
  });

  return {
    analysis: toAnalysisDTO(analysis),
    project: project ? toProjectDTO(project) : null,
  };
}
