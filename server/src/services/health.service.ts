import { getDatabaseStatus } from '../config/database';
import { env } from '../config/env';
import type { HealthCheckPayload } from '../types/api.types';

export function getHealthStatus(): HealthCheckPayload {
  const dbStatus = getDatabaseStatus();

  return {
    status: dbStatus === 'disconnected' ? 'degraded' : 'ok',
    service: env.appName,
    environment: env.nodeEnv,
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: dbStatus,
    },
  };
}
