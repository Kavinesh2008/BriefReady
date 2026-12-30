import type { NextFunction, Request, Response } from 'express';
import { getDatabaseStatus } from '../config/database';
import { env } from '../config/env';
import { toSafeUser, User } from '../models/user.model';
import { ApiError } from '../utils/apiError';
import { verifyAuthToken } from '../utils/jwt';

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[env.cookieName];
  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) {
    return cookieToken.trim();
  }
  return null;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new ApiError(401, 'Authentication required. Please sign in.', 'AUTH_REQUIRED');
    }

    const payload = verifyAuthToken(token);

    if (getDatabaseStatus() !== 'connected') {
      throw new ApiError(
        503,
        'Database connection is currently unavailable.',
        'DATABASE_UNAVAILABLE'
      );
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      throw new ApiError(401, 'Account not found or no longer valid.', 'INVALID_SESSION');
    }

    req.user = toSafeUser(user);
    next();
  } catch (error) {
    next(error);
  }
}
