import mongoose from 'mongoose';
import { getDatabaseStatus } from '../config/database';
import {
  Analysis,
  QUESTION_STATUSES,
  toAnalysisDTO,
  toClarificationQuestionDTO,
  type BriefStatus,
  type IAnalysisDTO,
  type IClarificationQuestionDTO,
  type ICoverageSummary,
  type IProjectBriefSections,
  type QuestionStatus,
} from '../models/analysis.model';
import { Project, toProjectDTO, type ProjectDTO } from '../models/project.model';
import { ApiError } from '../utils/apiError';
import { generateClarificationQuestions } from './clarificationQuestion.service';
import { verifyAllRequirements } from './evidenceVerification.service';
import {
  applyBriefEdits,
  generateProjectBrief,
  renderBriefMarkdown,
} from './projectBrief.service';
import { evaluateProjectCoverage } from './projectCoverage.service';
import { ingestClientRequest } from './requestIngestion.service';
import { classifyRequirements } from './requirementClassification.service';
import { extractCandidateRequirements } from './requirementExtraction.service';

export interface CreateAnalysisResult {
  analysis: IAnalysisDTO;
  project: ProjectDTO;
}

export interface AnalysisWithProjectResult {
  analysis: IAnalysisDTO;
  project: ProjectDTO | null;
}

export interface CoverageAnalysisResult extends AnalysisWithProjectResult {
  summary: ICoverageSummary;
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

function mapPlainRequirements(analysis: { requirements: IAnalysisDTO['requirements'] }) {
  return analysis.requirements.map((req) => ({
    title: req.title,
    description: req.description,
    category: req.category,
    status: req.status,
    sourceEvidence: req.sourceEvidence,
    verificationReason: req.verificationReason,
    ...(req.classificationReason !== undefined
      ? { classificationReason: req.classificationReason }
      : {}),
    ...(req.confidence !== undefined ? { confidence: req.confidence } : {}),
    ...(req.isEvidenceValid !== undefined ? { isEvidenceValid: req.isEvidenceValid } : {}),
    ...(req.isMeaningSupported !== undefined ? { isMeaningSupported: req.isMeaningSupported } : {}),
    ...(req.isTentative !== undefined ? { isTentative: req.isTentative } : {}),
    ...(req.containsNegation !== undefined ? { containsNegation: req.containsNegation } : {}),
    ...(req.hasContradiction !== undefined ? { hasContradiction: req.hasContradiction } : {}),
    ...(req.verificationStatus !== undefined ? { verificationStatus: req.verificationStatus } : {}),
  }));
}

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

  const inputToIngest =
    rawClientRequest === undefined ? project.originalRequest : rawClientRequest;
  const ingested = ingestClientRequest(inputToIngest);

  const candidates = extractCandidateRequirements(ingested.originalRequest);

  const confirmedCount = candidates.filter((c) => c.status === 'Confirmed').length;
  const unclearCount = candidates.filter((c) => c.status === 'Unclear').length;
  const missingCount = candidates.filter((c) => c.status === 'Missing').length;

  const analysis = await Analysis.create({
    projectId: project._id,
    userId: ownerId,
    originalRequest: ingested.originalRequest,
    requirements: candidates,
    ambiguities: [],
    confirmedCount,
    unclearCount,
    missingCount,
    clarificationQuestions: [],
    generatedBrief: '',
    analysisStatus: 'Pending',
  });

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

  const plainRequirements = mapPlainRequirements(analysis);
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

export async function classifyAnalysisRequirements(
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

  const plainRequirements = mapPlainRequirements(analysis);
  const classified = classifyRequirements(plainRequirements, analysis.originalRequest);

  analysis.requirements = classified.requirements;
  analysis.ambiguities = classified.ambiguities;
  analysis.confirmedCount = classified.confirmedCount;
  analysis.unclearCount = classified.unclearCount;
  analysis.missingCount = classified.missingCount;
  analysis.classifiedAt = classified.classifiedAt;
  analysis.analysisStatus = 'Completed';
  analysis.markModified('requirements');
  analysis.markModified('ambiguities');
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

export async function checkAnalysisProjectCoverage(
  userId: string,
  analysisId: string
): Promise<CoverageAnalysisResult> {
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

  const projectCategory = project?.category ?? 'General';
  const plainRequirements = mapPlainRequirements(analysis);
  const plainAmbiguities = (analysis.ambiguities ?? []).map((amb) => ({
    term: amb.term,
    sourceEvidence: amb.sourceEvidence,
    ambiguityType: amb.ambiguityType,
    explanation: amb.explanation,
    relatedRequirementId: amb.relatedRequirementId,
    requiresClarification: amb.requiresClarification,
  }));

  const coverage = evaluateProjectCoverage(
    projectCategory,
    analysis.originalRequest,
    plainRequirements,
    plainAmbiguities
  );

  analysis.coverageDecisions = coverage.decisions;
  analysis.coverageChecklistUsed = coverage.summary.checklistUsed;
  analysis.coverageCheckedAt = coverage.checkedAt;
  analysis.markModified('coverageDecisions');
  await analysis.save();

  return {
    analysis: toAnalysisDTO(analysis),
    project: project ? toProjectDTO(project) : null,
    summary: coverage.summary,
  };
}

export async function generateAnalysisQuestions(
  userId: string,
  analysisId: string
): Promise<{ analysis: IAnalysisDTO; questions: IClarificationQuestionDTO[] }> {
  ensureDatabaseConnected();
  assertValidObjectId(analysisId, 'analysis ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const analysis = await Analysis.findOne({ _id: analysisId, userId: ownerId });
  if (!analysis) {
    throw new ApiError(404, 'Analysis not found.', 'ANALYSIS_NOT_FOUND');
  }

  const project = await Project.findOne({ _id: analysis.projectId, userId: ownerId });
  const projectCategory = project?.category ?? 'General';

  const plainRequirements = mapPlainRequirements(analysis);
  const plainAmbiguities = (analysis.ambiguities ?? []).map((amb) => ({
    term: amb.term,
    sourceEvidence: amb.sourceEvidence,
    ambiguityType: amb.ambiguityType,
    explanation: amb.explanation,
    relatedRequirementId: amb.relatedRequirementId,
    requiresClarification: amb.requiresClarification,
  }));
  const plainCoverage = (analysis.coverageDecisions ?? []).map((dec) => ({
    decisionTitle: dec.decisionTitle,
    description: dec.description,
    category: dec.category,
    priority: dec.priority,
    coverageStatus: dec.coverageStatus,
    relatedRequirementIds: [...(dec.relatedRequirementIds ?? [])],
    reason: dec.reason,
    suggestedClarification: dec.suggestedClarification,
    isRequiredForProject: dec.isRequiredForProject,
  }));

  const existingQuestions = (analysis.clarificationQuestions ?? []).map((q) => ({
    _id: q._id,
    question: q.question,
    description: q.description ?? '',
    priority: q.priority,
    category: q.category ?? 'General',
    reason: q.reason ?? '',
    relatedRequirementIds: [...(q.relatedRequirementIds ?? [])],
    relatedDecisionIds: [...(q.relatedDecisionIds ?? [])],
    sourceEvidence: q.sourceEvidence ?? '',
    status: q.status ?? 'Pending',
    createdAt: q.createdAt ?? new Date(),
  }));

  const updatedQuestions = generateClarificationQuestions({
    projectCategory,
    originalRequest: analysis.originalRequest,
    requirements: plainRequirements,
    ambiguities: plainAmbiguities,
    coverageDecisions: plainCoverage,
    existingQuestions,
  });

  analysis.clarificationQuestions = updatedQuestions;
  analysis.markModified('clarificationQuestions');
  await analysis.save();

  const dto = toAnalysisDTO(analysis);
  return {
    analysis: dto,
    questions: dto.clarificationQuestions,
  };
}

export async function getAnalysisQuestions(
  userId: string,
  analysisId: string
): Promise<{ questions: IClarificationQuestionDTO[] }> {
  ensureDatabaseConnected();
  assertValidObjectId(analysisId, 'analysis ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const analysis = await Analysis.findOne({ _id: analysisId, userId: ownerId });
  if (!analysis) {
    throw new ApiError(404, 'Analysis not found.', 'ANALYSIS_NOT_FOUND');
  }

  return {
    questions: (analysis.clarificationQuestions ?? []).map(toClarificationQuestionDTO),
  };
}

export async function updateAnalysisQuestion(
  userId: string,
  analysisId: string,
  questionId: string,
  updates: { question?: string; status?: string }
): Promise<{ question: IClarificationQuestionDTO; analysis: IAnalysisDTO }> {
  ensureDatabaseConnected();
  assertValidObjectId(analysisId, 'analysis ID');
  assertValidObjectId(questionId, 'question ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const analysis = await Analysis.findOne({ _id: analysisId, userId: ownerId });
  if (!analysis) {
    throw new ApiError(404, 'Analysis not found.', 'ANALYSIS_NOT_FOUND');
  }

  const target = analysis.clarificationQuestions.find(
    (q) => q._id && String(q._id) === questionId
  );
  if (!target) {
    throw new ApiError(404, 'Clarification question not found.', 'QUESTION_NOT_FOUND');
  }

  let changed = false;

  if (updates.question !== undefined) {
    const trimmed = updates.question.trim();
    if (trimmed.length < 5 || trimmed.length > 500) {
      throw new ApiError(
        400,
        'Question text must be between 5 and 500 characters.',
        'VALIDATION_ERROR'
      );
    }
    target.question = trimmed;
    changed = true;
  }

  if (updates.status !== undefined) {
    const matched = QUESTION_STATUSES.find(
      (s) => s.toLowerCase() === updates.status!.trim().toLowerCase()
    );
    if (!matched) {
      throw new ApiError(
        400,
        'Invalid question status. Allowed values: Pending, Answered, Skipped.',
        'INVALID_QUESTION_STATUS'
      );
    }
    target.status = matched as QuestionStatus;
    changed = true;
  }

  if (!changed) {
    throw new ApiError(400, 'No valid question update fields were provided.', 'VALIDATION_ERROR');
  }

  analysis.markModified('clarificationQuestions');
  await analysis.save();

  return {
    question: toClarificationQuestionDTO(target),
    analysis: toAnalysisDTO(analysis),
  };
}

export interface BriefResponsePayload {
  analysis: IAnalysisDTO;
  brief: {
    briefSections: IProjectBriefSections | null;
    generatedBrief: string;
    briefVersion: number;
    briefStatus: BriefStatus;
    lastGeneratedAt?: string;
    lastEditedAt?: string;
  };
}

export async function generateAnalysisBrief(
  userId: string,
  analysisId: string
): Promise<BriefResponsePayload> {
  ensureDatabaseConnected();
  assertValidObjectId(analysisId, 'analysis ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const analysis = await Analysis.findOne({ _id: analysisId, userId: ownerId });
  if (!analysis) {
    throw new ApiError(404, 'Analysis not found.', 'ANALYSIS_NOT_FOUND');
  }

  const project = await Project.findOne({ _id: analysis.projectId, userId: ownerId });

  const { briefSections, generatedBrief } = generateProjectBrief({
    projectName: project?.name ?? 'Untitled Project',
    projectCategory: project?.category ?? 'General',
    projectDescription: project?.description ?? '',
    originalRequest: analysis.originalRequest,
    requirements: mapPlainRequirements(analysis),
    coverageDecisions: (analysis.coverageDecisions ?? []).map((d) => ({
      decisionTitle: d.decisionTitle,
      description: d.description,
      category: d.category,
      priority: d.priority,
      coverageStatus: d.coverageStatus,
      relatedRequirementIds: [...(d.relatedRequirementIds ?? [])],
      reason: d.reason,
      suggestedClarification: d.suggestedClarification,
      isRequiredForProject: d.isRequiredForProject,
    })),
    clarificationQuestions: (analysis.clarificationQuestions ?? []).map((q) => ({
      _id: q._id,
      question: q.question,
      description: q.description ?? '',
      priority: q.priority,
      category: q.category ?? 'General',
      reason: q.reason ?? '',
      relatedRequirementIds: [...(q.relatedRequirementIds ?? [])],
      relatedDecisionIds: [...(q.relatedDecisionIds ?? [])],
      sourceEvidence: q.sourceEvidence ?? '',
      status: q.status ?? 'Pending',
      createdAt: q.createdAt ?? new Date(),
    })),
  });

  const now = new Date();
  analysis.briefSections = briefSections;
  analysis.generatedBrief = generatedBrief;
  analysis.briefVersion = (analysis.briefVersion ?? 0) + 1;
  analysis.briefStatus = 'Generated';
  analysis.lastGeneratedAt = now;
  analysis.markModified('briefSections');
  await analysis.save();

  const dto = toAnalysisDTO(analysis);
  return {
    analysis: dto,
    brief: {
      briefSections: dto.briefSections,
      generatedBrief: dto.generatedBrief,
      briefVersion: dto.briefVersion,
      briefStatus: dto.briefStatus,
      lastGeneratedAt: dto.lastGeneratedAt,
      lastEditedAt: dto.lastEditedAt,
    },
  };
}

export async function getAnalysisBrief(
  userId: string,
  analysisId: string
): Promise<BriefResponsePayload> {
  ensureDatabaseConnected();
  assertValidObjectId(analysisId, 'analysis ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const analysis = await Analysis.findOne({ _id: analysisId, userId: ownerId });
  if (!analysis) {
    throw new ApiError(404, 'Analysis not found.', 'ANALYSIS_NOT_FOUND');
  }

  const dto = toAnalysisDTO(analysis);
  return {
    analysis: dto,
    brief: {
      briefSections: dto.briefSections,
      generatedBrief: dto.generatedBrief,
      briefVersion: dto.briefVersion,
      briefStatus: dto.briefStatus,
      lastGeneratedAt: dto.lastGeneratedAt,
      lastEditedAt: dto.lastEditedAt,
    },
  };
}

export async function updateAnalysisBrief(
  userId: string,
  analysisId: string,
  briefSectionsPatch: unknown
): Promise<BriefResponsePayload> {
  ensureDatabaseConnected();
  assertValidObjectId(analysisId, 'analysis ID');

  const ownerId = new mongoose.Types.ObjectId(userId);
  const analysis = await Analysis.findOne({ _id: analysisId, userId: ownerId });
  if (!analysis) {
    throw new ApiError(404, 'Analysis not found.', 'ANALYSIS_NOT_FOUND');
  }

  if (!analysis.briefSections) {
    throw new ApiError(
      400,
      'Generate a project brief before attempting to edit sections.',
      'BRIEF_NOT_GENERATED'
    );
  }

  const updatedSections = applyBriefEdits(
    analysis.briefSections as IProjectBriefSections,
    briefSectionsPatch
  );

  analysis.briefSections = updatedSections;
  analysis.generatedBrief = renderBriefMarkdown(updatedSections);
  analysis.briefVersion = (analysis.briefVersion ?? 0) + 1;
  analysis.briefStatus = 'Edited';
  analysis.lastEditedAt = new Date();
  analysis.markModified('briefSections');
  await analysis.save();

  const dto = toAnalysisDTO(analysis);
  return {
    analysis: dto,
    brief: {
      briefSections: dto.briefSections,
      generatedBrief: dto.generatedBrief,
      briefVersion: dto.briefVersion,
      briefStatus: dto.briefStatus,
      lastGeneratedAt: dto.lastGeneratedAt,
      lastEditedAt: dto.lastEditedAt,
    },
  };
}
