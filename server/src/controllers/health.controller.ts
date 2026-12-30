import type { Request, Response } from 'express';
import { getHealthStatus } from '../services/health.service';
import type { ApiResponse, HealthCheckPayload } from '../types/api.types';

export function healthCheckController(
  _req: Request,
  res: Response<ApiResponse<HealthCheckPayload>>
): void {
  const data = getHealthStatus();

  res.status(200).json({
    success: true,
    data,
    timestamp: new Date().toISOString(),
  });
}
