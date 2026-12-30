import { useMemo } from 'react';
import type { DashboardDataState } from '@/types/dashboard';

/**
 * Provides typed dashboard state prepared for future project & analytics API endpoints.
 * Returns clean zero/empty states until backend project endpoints are implemented.
 */
export function useDashboardData(): DashboardDataState {
  return useMemo<DashboardDataState>(
    () => ({
      metrics: {
        totalProjects: 0,
        analyzedBriefs: 0,
        questionsGenerated: 0,
        verificationStatus: 'no_data',
      },
      recentProjects: [],
      distribution: {
        confirmed: 0,
        unclear: 0,
        missing: 0,
      },
      hasProjectData: false,
    }),
    []
  );
}
