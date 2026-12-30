import mongoose, { type Document, type Model, Schema, type Types } from 'mongoose';
import { toSafeIsoString } from '../utils/date';

export const PROJECT_STATUSES = ['Draft', 'Analyzed', 'Completed'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface IProject {
  userId: Types.ObjectId;
  name: string;
  description: string;
  category: string;
  originalRequest: string;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectDTO {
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

export interface IProjectDocument extends IProject, Document {}

const projectSchema = new Schema<IProjectDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project owner (userId) is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters long'],
      maxlength: [120, 'Project name must be 120 characters or fewer'],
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
      maxlength: [60, 'Category must be 60 characters or fewer'],
    },
    originalRequest: {
      type: String,
      default: '',
      maxlength: [15000, 'Original request must be 15,000 characters or fewer'],
    },
    status: {
      type: String,
      enum: {
        values: PROJECT_STATUSES,
        message: 'Status must be Draft, Analyzed, or Completed',
      },
      default: 'Draft',
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

projectSchema.index({ userId: 1, updatedAt: -1 });
projectSchema.index({ userId: 1, status: 1, updatedAt: -1 });

export function toProjectDTO(project: IProjectDocument): ProjectDTO {
  const status: ProjectStatus = PROJECT_STATUSES.includes(project.status)
    ? project.status
    : 'Draft';

  return {
    id: String(project._id),
    userId: String(project.userId),
    name: project.name ?? '',
    description: project.description ?? '',
    category: project.category ?? 'General',
    originalRequest: project.originalRequest ?? '',
    status,
    createdAt: toSafeIsoString(project.createdAt),
    updatedAt: toSafeIsoString(project.updatedAt ?? project.createdAt),
  };
}

export const Project: Model<IProjectDocument> =
  (mongoose.models.Project as Model<IProjectDocument> | undefined) ??
  mongoose.model<IProjectDocument>('Project', projectSchema);
