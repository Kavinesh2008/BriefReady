import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '@/services/apiClient';
import { getProjects, getProjectStats } from '@/services/projectService';
import type { DashboardDataState } from '@/types/dashboard';
import type { ProjectRecord, ProjectStats } from '@/types/project';

const EMPTY_STATS: ProjectStats = {
  totalProjects: 0,
  draftProjects: 0,
  analyzedProjects: 0,
  completedProjects: 0,
};

export function useDashboardData(): DashboardDataState {
  const [stats, setStats] = useState<ProjectStats>(EMPTY_STATS);
  const [recentProjects, setRecentProjects] = useState<ProjectRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [statsRes, projectsRes] = await Promise.all([
        getProjectStats(),
        getProjects({ page: 1, limit: 5 }),
      ]);
      setStats(statsRes.data);
      setRecentProjects(projectsRes.data.projects);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load dashboard project data.';
      setStats(EMPTY_STATS);
      setRecentProjects([]);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    stats,
    recentProjects,
    isLoading,
    error,
    hasProjectData: stats.totalProjects > 0,
    refresh,
  };
}
