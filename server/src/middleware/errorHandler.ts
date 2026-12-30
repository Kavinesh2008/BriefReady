import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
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

  // Handle malformed JSON request bodies cleanly
  if (err instanceof SyntaxError && 'body' in err) {
    logger.warn('Malformed JSON payload received', { code: 'INVALID_JSON', statusCode: 400 });
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Invalid JSON syntax in request body.',
      },
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Handle Mongoose invalid ObjectId CastErrors cleanly
  if (err instanceof mongoose.Error.CastError) {
    logger.warn('Invalid identifier format', { code: 'INVALID_ID', statusCode: 400 });
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_ID',
        message: 'Invalid identifier format.',
      },
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Handle Mongoose ValidationErrors cleanly without exposing internal stack traces
  if (err instanceof mongoose.Error.ValidationError) {
    const firstMessage =
      Object.values(err.errors)[0]?.message ?? 'One or more fields failed validation.';
    logger.warn(firstMessage, { code: 'VALIDATION_ERROR', statusCode: 400 });
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: firstMessage,
      },
      timestamp: new Date().toISOString(),
    });
    return;
  }

  const unexpected = err instanceof Error ? err : new Error('Unexpected server error');
  logger.error('Unhandled server error', {
    method: _req.method,
    path: _req.originalUrl,
    name: unexpected.name,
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
