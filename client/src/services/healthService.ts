import type { ApiResponse, HealthCheckData } from '@/types/api';
import { apiRequest } from './apiClient';

export function fetchHealthStatus(): Promise<ApiResponse<HealthCheckData>> {
  return apiRequest<HealthCheckData>('/health');
}
