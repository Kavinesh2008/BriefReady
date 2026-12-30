import { useCallback, useEffect, useState } from 'react';
import { fetchHealthStatus } from '@/services/healthService';
import type { HealthCheckData } from '@/types/api';

interface UseHealthCheckResult {
  health: HealthCheckData | null;
  lastCheckedAt: string | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useHealthCheck(): UseHealthCheckResult {
  const [health, setHealth] = useState<HealthCheckData | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchHealthStatus();
      setHealth(response.data);
      setLastCheckedAt(response.timestamp);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach BriefReady API';
      setHealth(null);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    health,
    lastCheckedAt,
    isLoading,
    error,
    refresh,
  };
}
