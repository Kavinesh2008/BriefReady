import mongoose, { type Document, type Model, Schema } from 'mongoose';
import { toSafeIsoString } from '../utils/date';

export interface IUser {
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface IUserDocument extends IUser, Document {}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new Schema<IUserDocument>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [80, 'Name must be 80 characters or fewer'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email must be 254 characters or fewer'],
      match: [emailRegex, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export function toSafeUser(user: IUserDocument): SafeUser {
  return {
    id: String(user._id),
    name: user.name ?? '',
    email: user.email ?? '',
    createdAt: toSafeIsoString(user.createdAt),
    updatedAt: toSafeIsoString(user.updatedAt),
  };
}

export const User: Model<IUserDocument> =
  (mongoose.models.User as Model<IUserDocument> | undefined) ??
  mongoose.model<IUserDocument>('User', userSchema);
