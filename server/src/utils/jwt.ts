import type { CookieOptions, Response } from 'express';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { ApiError } from './apiError';

export interface AuthTokenPayload extends JwtPayload {
  sub: string;
  email: string;
}

function getJwtSecret(): string {
  if (!env.jwtSecret) {
    throw new ApiError(
      500,
      'Authentication is not configured on the server (missing JWT_SECRET).',
      'AUTH_CONFIG_ERROR'
    );
  }
  return env.jwtSecret;
}

function parseDurationToMs(duration: string): number {
  const trimmed = duration.trim();
  const match = /^(\d+)([smhd])$/i.exec(trimmed);
  if (!match) {
    // Fallback to 7 days if format is custom
    return 7 * 24 * 60 * 60 * 1000;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  switch (unit) {
    case 's':
      return amount * 1000;
    case 'm':
      return amount * 60 * 1000;
    case 'h':
      return amount * 60 * 60 * 1000;
    case 'd':
      return amount * 24 * 60 * 60 * 1000;
    default:
      return 7 * 24 * 60 * 60 * 1000;
  }
}

export function signAuthToken(userId: string, email: string): string {
  const secret = getJwtSecret();
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign({ sub: userId, email }, secret, options);
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const secret = getJwtSecret();
  try {
    const decoded = jwt.verify(token, secret);
    if (typeof decoded !== 'object' || decoded === null || typeof decoded.sub !== 'string') {
      throw new ApiError(401, 'Invalid authentication token.', 'INVALID_TOKEN');
    }
    return decoded as AuthTokenPayload;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw new ApiError(401, 'Your session has expired. Please sign in again.', 'TOKEN_EXPIRED');
    }
    throw new ApiError(401, 'Invalid authentication token.', 'INVALID_TOKEN');
  }
}

export function getAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: parseDurationToMs(env.jwtExpiresIn),
    path: '/',
  };
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(env.cookieName, token, getAuthCookieOptions());
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
}
