import type { NextFunction, Request, Response } from 'express';
import type { SafeUser } from '../models/user.model';
import { loginUser, registerUser } from '../services/auth.service';
import type { ApiResponse } from '../types/api.types';
import { ApiError } from '../utils/apiError';
import { clearAuthCookie, setAuthCookie } from '../utils/jwt';
import { isRecord } from '../utils/validation';

function getStringField(body: Record<string, unknown>, field: string): string {
  const value = body[field];
  return typeof value === 'string' ? value : '';
}

export async function registerController(
  req: Request,
  res: Response<ApiResponse<{ user: SafeUser }>>,
  next: NextFunction
): Promise<void> {
  try {
    if (!isRecord(req.body)) {
      throw new ApiError(400, 'Invalid request body.', 'VALIDATION_ERROR');
    }

    const { user, token } = await registerUser({
      name: getStringField(req.body, 'name'),
      email: getStringField(req.body, 'email'),
      password: getStringField(req.body, 'password'),
      confirmPassword: getStringField(req.body, 'confirmPassword'),
    });

    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      data: { user },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export async function loginController(
  req: Request,
  res: Response<ApiResponse<{ user: SafeUser }>>,
  next: NextFunction
): Promise<void> {
  try {
    if (!isRecord(req.body)) {
      throw new ApiError(400, 'Invalid request body.', 'VALIDATION_ERROR');
    }

    const { user, token } = await loginUser({
      email: getStringField(req.body, 'email'),
      password: getStringField(req.body, 'password'),
    });

    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      data: { user },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export function logoutController(
  _req: Request,
  res: Response<ApiResponse<{ message: string }>>
): void {
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    data: { message: 'Signed out successfully.' },
    timestamp: new Date().toISOString(),
  });
}

export function getMeController(
  req: Request,
  res: Response<ApiResponse<{ user: SafeUser }>>,
  next: NextFunction
): void {
  if (!req.user) {
    next(new ApiError(401, 'Authentication required.', 'AUTH_REQUIRED'));
    return;
  }

  res.status(200).json({
    success: true,
    data: { user: req.user },
    timestamp: new Date().toISOString(),
  });
}
