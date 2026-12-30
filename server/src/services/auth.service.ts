import bcrypt from 'bcryptjs';
import { getDatabaseStatus } from '../config/database';
import { toSafeUser, User, type SafeUser } from '../models/user.model';
import { ApiError } from '../utils/apiError';
import { signAuthToken } from '../utils/jwt';
import {
  EMAIL_REGEX,
  normalizeEmail,
  validatePasswordStrength,
} from '../utils/validation';

const BCRYPT_SALT_ROUNDS = 12;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  user: SafeUser;
  token: string;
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

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  ensureDatabaseConnected();

  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  const { password, confirmPassword } = input;

  if (!name || !email || !password || !confirmPassword) {
    throw new ApiError(400, 'All fields are required.', 'VALIDATION_ERROR');
  }

  if (name.length < 2 || name.length > 80) {
    throw new ApiError(400, 'Name must be between 2 and 80 characters.', 'VALIDATION_ERROR');
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new ApiError(400, 'Please enter a valid email address.', 'VALIDATION_ERROR');
  }

  const passwordIssue = validatePasswordStrength(password);
  if (passwordIssue) {
    throw new ApiError(400, passwordIssue, 'WEAK_PASSWORD');
  }

  if (password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match.', 'PASSWORD_MISMATCH');
  }

  const existing = await User.findOne({ email }).select('_id').lean();
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.', 'EMAIL_ALREADY_EXISTS');
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  try {
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const safeUser = toSafeUser(user);
    const token = signAuthToken(safeUser.id, safeUser.email);

    return { user: safeUser, token };
  } catch (error) {
    // Handle MongoDB duplicate key race condition cleanly
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new ApiError(409, 'An account with this email already exists.', 'EMAIL_ALREADY_EXISTS');
    }
    throw error;
  }
}

export async function loginUser(input: LoginInput): Promise<AuthResult> {
  ensureDatabaseConnected();

  const email = normalizeEmail(input.email);
  const { password } = input;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.', 'VALIDATION_ERROR');
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new ApiError(400, 'Please enter a valid email address.', 'VALIDATION_ERROR');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const safeUser = toSafeUser(user);
  const token = signAuthToken(safeUser.id, safeUser.email);

  return { user: safeUser, token };
}
