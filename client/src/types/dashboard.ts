import type { ProjectRecord, ProjectStats } from './project';

export interface DashboardDataState {
  stats: ProjectStats;
  recentProjects: ProjectRecord[];
  isLoading: boolean;
  error: string | null;
  hasProjectData: boolean;
  refresh: () => Promise<void>;
}
