import mongoose, { type Document, type Model, Schema, type Types } from 'mongoose';
import { toOptionalIsoString, toSafeIsoString } from '../utils/date';

export const REQUIREMENT_STATUSES = ['Confirmed', 'Unclear', 'Missing'] as const;
export type RequirementStatus = (typeof REQUIREMENT_STATUSES)[number];

export const ANALYSIS_STATUSES = ['Pending', 'Completed', 'Failed'] as const;
export type AnalysisStatus = (typeof ANALYSIS_STATUSES)[number];

export const VERIFICATION_STATUSES = [
  'Verified',
  'Needs Review',
  'Unsupported',
  'Contradictory',
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export interface IAmbiguityRecord {
  term: string;
  sourceEvidence: string;
  ambiguityType: string;
  explanation: string;
  relatedRequirementId: string;
  requiresClarification: boolean;
}

export interface IRequirementRecord {
  title: string;
  description: string;
  category: string;
  status: RequirementStatus;
  sourceEvidence: string;
  verificationReason: string;
  classificationReason?: string;
  confidence?: number;
  // Evidence verification engine fields (separate from classification `status`)
  isEvidenceValid?: boolean;
  isMeaningSupported?: boolean;
  isTentative?: boolean;
  containsNegation?: boolean;
  hasContradiction?: boolean;
  verificationStatus?: VerificationStatus;
}

export const QUESTION_STATUSES = ['Pending', 'Answered', 'Skipped'] as const;
export type QuestionStatus = (typeof QUESTION_STATUSES)[number];

export interface IClarificationQuestion {
  _id?: Types.ObjectId;
  question: string;
  description: string;
  priority: DecisionPriority;
  category: string;
  reason: string;
  relatedRequirementIds: string[];
  relatedDecisionIds: string[];
  sourceEvidence?: string;
  status: QuestionStatus;
  createdAt: Date;
}

export interface IClarificationQuestionDTO {
  id: string;
  question: string;
  description: string;
  priority: DecisionPriority;
  category: string;
  reason: string;
  relatedRequirementIds: string[];
  relatedDecisionIds: string[];
  sourceEvidence?: string;
  status: QuestionStatus;
  createdAt: string;
}

export const COVERAGE_STATUSES = [
  'Addressed',
  'Missing',
  'Needs Review',
  'Not Applicable',
] as const;
export type CoverageStatus = (typeof COVERAGE_STATUSES)[number];

export const DECISION_PRIORITIES = ['High', 'Medium', 'Low'] as const;
export type DecisionPriority = (typeof DECISION_PRIORITIES)[number];

export interface ICoverageDecisionRecord {
  decisionTitle: string;
  description: string;
  category: string;
  priority: DecisionPriority;
  coverageStatus: CoverageStatus;
  relatedRequirementIds: string[];
  reason: string;
  suggestedClarification: string;
  isRequiredForProject: boolean;
}

export interface ICoverageSummary {
  checklistUsed: string;
  totalEvaluated: number;
  addressedCount: number;
  missingCount: number;
  needsReviewCount: number;
  notApplicableCount: number;
}

export const BRIEF_STATUSES = ['Draft', 'Generated', 'Edited'] as const;
export type BriefStatus = (typeof BRIEF_STATUSES)[number];

export interface IProjectBriefSections {
  projectOverview: {
    projectName: string;
    projectCategory: string;
    summary: string;
    objective: string;
  };
  confirmedScope: Array<{
    title: string;
    description: string;
    sourceEvidence: string;
  }>;
  unclearRequirements: Array<{
    title: string;
    explanation: string;
    sourceEvidence: string;
    relatedQuestions: string[];
  }>;
  missingDecisions: Array<{
    title: string;
    priority: DecisionPriority;
    suggestedClarification: string;
  }>;
  deliverables: string[];
  responsibilities: {
    client: string;
    developer: string;
  };
  constraintsAndDependencies: {
    technical: string;
    timeline: string;
    externalDependencies: string;
  };
  clarificationChecklist: Array<{
    question: string;
    priority: DecisionPriority;
    status: QuestionStatus;
  }>;
  acceptanceCriteria: string;
  scopeNotes: {
    tentativeFeatures: string[];
    contradictions: string[];
    assumptionsForReview: string;
  };
}

export interface IAnalysis {
  projectId: Types.ObjectId;
  userId: Types.ObjectId;
  originalRequest: string;
  requirements: IRequirementRecord[];
  ambiguities: IAmbiguityRecord[];
  coverageDecisions: ICoverageDecisionRecord[];
  coverageChecklistUsed?: string;
  coverageCheckedAt?: Date;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  clarificationQuestions: IClarificationQuestion[];
  generatedBrief: string;
  briefSections?: IProjectBriefSections | null;
  briefVersion: number;
  briefStatus: BriefStatus;
  lastGeneratedAt?: Date;
  lastEditedAt?: Date;
  analysisStatus: AnalysisStatus;
  classifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAnalysisDocument extends IAnalysis, Document {}

export const requirementSchema = new Schema<IRequirementRecord>(
  {
    title: {
      type: String,
      required: [true, 'Requirement title is required'],
      trim: true,
      maxlength: [200, 'Requirement title must be 200 characters or fewer'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Requirement description must be 2000 characters or fewer'],
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
      maxlength: [80, 'Requirement category must be 80 characters or fewer'],
    },
    status: {
      type: String,
      enum: {
        values: REQUIREMENT_STATUSES,
        message: 'Requirement status must be Confirmed, Unclear, or Missing',
      },
      required: [true, 'Requirement status is required'],
    },
    sourceEvidence: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Source evidence must be 2000 characters or fewer'],
      validate: {
        validator(this: IRequirementRecord, value: string) {
          if (this.status === 'Confirmed') {
            return typeof value === 'string' && value.trim().length > 0;
          }
          return true;
        },
        message: 'Confirmed requirements must include supporting sourceEvidence.',
      },
    },
    verificationReason: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Verification reason must be 1000 characters or fewer'],
    },
    classificationReason: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Classification reason must be 1000 characters or fewer'],
    },
    confidence: {
      type: Number,
      min: [0, 'Confidence must be between 0 and 1'],
      max: [1, 'Confidence must be between 0 and 1'],
    },
    isEvidenceValid: {
      type: Boolean,
    },
    isMeaningSupported: {
      type: Boolean,
    },
    isTentative: {
      type: Boolean,
    },
    containsNegation: {
      type: Boolean,
    },
    hasContradiction: {
      type: Boolean,
    },
    verificationStatus: {
      type: String,
      enum: {
        values: VERIFICATION_STATUSES,
        message: 'Verification status must be Verified, Needs Review, Unsupported, or Contradictory',
      },
    },
  },
  { _id: false }
);

const ambiguitySchema = new Schema<IAmbiguityRecord>(
  {
    term: {
      type: String,
      required: [true, 'Ambiguous term is required'],
      trim: true,
      maxlength: [120, 'Term must be 120 characters or fewer'],
    },
    sourceEvidence: {
      type: String,
      required: [true, 'Source evidence is required for ambiguity'],
      trim: true,
      maxlength: [2000, 'Source evidence must be 2000 characters or fewer'],
    },
    ambiguityType: {
      type: String,
      required: [true, 'Ambiguity type is required'],
      trim: true,
      maxlength: [120, 'Ambiguity type must be 120 characters or fewer'],
    },
    explanation: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Explanation must be 1000 characters or fewer'],
    },
    relatedRequirementId: {
      type: String,
      default: '',
      trim: true,
      maxlength: [200, 'Related requirement ID must be 200 characters or fewer'],
    },
    requiresClarification: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const coverageDecisionSchema = new Schema<ICoverageDecisionRecord>(
  {
    decisionTitle: {
      type: String,
      required: [true, 'Decision title is required'],
      trim: true,
      maxlength: [200, 'Decision title must be 200 characters or fewer'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description must be 1000 characters or fewer'],
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
      maxlength: [100, 'Category must be 100 characters or fewer'],
    },
    priority: {
      type: String,
      enum: DECISION_PRIORITIES,
      default: 'Medium',
    },
    coverageStatus: {
      type: String,
      enum: COVERAGE_STATUSES,
      required: [true, 'Coverage status is required'],
    },
    relatedRequirementIds: {
      type: [String],
      default: [],
    },
    reason: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Reason must be 1000 characters or fewer'],
    },
    suggestedClarification: {
      type: String,
      default: '',
      trim: true,
      maxlength: [600, 'Suggested clarification must be 600 characters or fewer'],
    },
    isRequiredForProject: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const clarificationQuestionSchema = new Schema<IClarificationQuestion>(
  {
    question: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
      maxlength: [500, 'Question must be 500 characters or fewer'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description must be 1000 characters or fewer'],
    },
    priority: {
      type: String,
      enum: DECISION_PRIORITIES,
      default: 'Medium',
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
      maxlength: [100, 'Category must be 100 characters or fewer'],
    },
    reason: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Reason must be 1000 characters or fewer'],
    },
    relatedRequirementIds: {
      type: [String],
      default: [],
    },
    relatedDecisionIds: {
      type: [String],
      default: [],
    },
    sourceEvidence: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Source evidence must be 2000 characters or fewer'],
    },
    status: {
      type: String,
      enum: QUESTION_STATUSES,
      default: 'Pending',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const analysisSchema = new Schema<IAnalysisDocument>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'projectId is required'],
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'userId is required'],
      index: true,
    },
    originalRequest: {
      type: String,
      default: '',
      maxlength: [15000, 'Original request must be 15,000 characters or fewer'],
    },
    requirements: {
      type: [requirementSchema],
      default: [],
    },
    ambiguities: {
      type: [ambiguitySchema],
      default: [],
    },
    coverageDecisions: {
      type: [coverageDecisionSchema],
      default: [],
    },
    coverageChecklistUsed: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Checklist name must be 120 characters or fewer'],
    },
    coverageCheckedAt: {
      type: Date,
    },
    confirmedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    unclearCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    missingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    clarificationQuestions: {
      type: [clarificationQuestionSchema],
      default: [],
    },
    generatedBrief: {
      type: String,
      default: '',
      maxlength: [50000, 'Generated brief must be 50,000 characters or fewer'],
    },
    briefSections: {
      type: Schema.Types.Mixed,
      default: null,
    },
    briefVersion: {
      type: Number,
      default: 0,
      min: 0,
    },
    briefStatus: {
      type: String,
      enum: BRIEF_STATUSES,
      default: 'Draft',
    },
    lastGeneratedAt: {
      type: Date,
    },
    lastEditedAt: {
      type: Date,
    },
    analysisStatus: {
      type: String,
      enum: {
        values: ANALYSIS_STATUSES,
        message: 'Analysis status must be Pending, Completed, or Failed',
      },
      default: 'Pending',
      index: true,
    },
    classifiedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

analysisSchema.index({ projectId: 1, userId: 1, createdAt: -1 });

export interface IAnalysisDTO {
  id: string;
  projectId: string;
  userId: string;
  originalRequest: string;
  requirements: IRequirementRecord[];
  ambiguities: IAmbiguityRecord[];
  coverageDecisions: ICoverageDecisionRecord[];
  coverageChecklistUsed?: string;
  coverageCheckedAt?: string;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  clarificationQuestions: IClarificationQuestionDTO[];
  generatedBrief: string;
  briefSections: IProjectBriefSections | null;
  briefVersion: number;
  briefStatus: BriefStatus;
  lastGeneratedAt?: string;
  lastEditedAt?: string;
  analysisStatus: AnalysisStatus;
  classifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export function toClarificationQuestionDTO(
  q: IClarificationQuestion
): IClarificationQuestionDTO {
  return {
    id: q._id ? String(q._id) : '',
    question: q.question,
    description: q.description ?? '',
    priority: q.priority,
    category: q.category ?? 'General',
    reason: q.reason ?? '',
    relatedRequirementIds: [...(q.relatedRequirementIds ?? [])],
    relatedDecisionIds: [...(q.relatedDecisionIds ?? [])],
    ...(q.sourceEvidence ? { sourceEvidence: q.sourceEvidence } : {}),
    status: q.status ?? 'Pending',
    createdAt: toSafeIsoString(q.createdAt),
  };
}

export function toAnalysisDTO(analysis: IAnalysisDocument): IAnalysisDTO {
  const coverageCheckedAt = toOptionalIsoString(analysis.coverageCheckedAt);
  const lastGeneratedAt = toOptionalIsoString(analysis.lastGeneratedAt);
  const lastEditedAt = toOptionalIsoString(analysis.lastEditedAt);
  const classifiedAt = toOptionalIsoString(analysis.classifiedAt);

  return {
    id: String(analysis._id),
    projectId: String(analysis.projectId),
    userId: String(analysis.userId),
    originalRequest: analysis.originalRequest ?? '',
    requirements: (analysis.requirements ?? []).map((req) => ({
      title: req.title,
      description: req.description ?? '',
      category: req.category ?? 'General',
      status: req.status,
      sourceEvidence: req.sourceEvidence ?? '',
      verificationReason: req.verificationReason ?? '',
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
    })),
    ambiguities: (analysis.ambiguities ?? []).map((amb) => ({
      term: amb.term,
      sourceEvidence: amb.sourceEvidence,
      ambiguityType: amb.ambiguityType,
      explanation: amb.explanation ?? '',
      relatedRequirementId: amb.relatedRequirementId ?? '',
      requiresClarification: amb.requiresClarification ?? true,
    })),
    coverageDecisions: (analysis.coverageDecisions ?? []).map((dec) => ({
      decisionTitle: dec.decisionTitle,
      description: dec.description ?? '',
      category: dec.category ?? 'General',
      priority: dec.priority ?? 'Medium',
      coverageStatus: dec.coverageStatus,
      relatedRequirementIds: [...(dec.relatedRequirementIds ?? [])],
      reason: dec.reason ?? '',
      suggestedClarification: dec.suggestedClarification ?? '',
      isRequiredForProject: dec.isRequiredForProject ?? true,
    })),
    ...(analysis.coverageChecklistUsed
      ? { coverageChecklistUsed: analysis.coverageChecklistUsed }
      : {}),
    ...(coverageCheckedAt ? { coverageCheckedAt } : {}),
    confirmedCount: analysis.confirmedCount ?? 0,
    unclearCount: analysis.unclearCount ?? 0,
    missingCount: analysis.missingCount ?? 0,
    clarificationQuestions: (analysis.clarificationQuestions ?? []).map(
      toClarificationQuestionDTO
    ),
    generatedBrief: analysis.generatedBrief ?? '',
    briefSections: (analysis.briefSections as IProjectBriefSections | null) ?? null,
    briefVersion: analysis.briefVersion ?? 0,
    briefStatus: analysis.briefStatus ?? 'Draft',
    ...(lastGeneratedAt ? { lastGeneratedAt } : {}),
    ...(lastEditedAt ? { lastEditedAt } : {}),
    analysisStatus: analysis.analysisStatus ?? 'Pending',
    ...(classifiedAt ? { classifiedAt } : {}),
    createdAt: toSafeIsoString(analysis.createdAt),
    updatedAt: toSafeIsoString(analysis.updatedAt ?? analysis.createdAt),
  };
}

export const Analysis: Model<IAnalysisDocument> =
  (mongoose.models.Analysis as Model<IAnalysisDocument> | undefined) ??
  mongoose.model<IAnalysisDocument>('Analysis', analysisSchema);
