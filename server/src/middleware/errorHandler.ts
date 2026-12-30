import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import type { ApiErrorResponse } from '../types/api.types';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    logger.warn(err.message, { code: err.code, statusCode: err.statusCode });
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
      timestamp: new Date().toISOString(),
    });
    return;
  }

  const unexpected = err instanceof Error ? err : new Error('Unexpected server error');
  logger.error('Unhandled server error', {
    message: unexpected.message,
    stack: env.nodeEnv === 'development' ? unexpected.stack : undefined,
  });

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message:
        env.nodeEnv === 'production'
          ? 'An unexpected error occurred'
          : unexpected.message,
    },
    timestamp: new Date().toISOString(),
  });
}
