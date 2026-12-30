import { CheckCircle2, FileCheck2, FolderKanban, FileEdit } from 'lucide-react';
import { MetricCard, StatusBadge } from '@/components/ui';
import type { ProjectStats } from '@/types/project';

export interface DashboardMetricGridProps {
  stats: ProjectStats;
  isLoading?: boolean;
}

export function DashboardMetricGrid({ stats, isLoading = false }: DashboardMetricGridProps) {
  return (
    <section
      aria-label="Dashboard summary metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <MetricCard
        title="Total Projects"
        icon={
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
          </span>
        }
        badge={
          <StatusBadge
            variant={stats.totalProjects > 0 ? 'info' : 'neutral'}
            label={isLoading ? 'Loading' : stats.totalProjects > 0 ? 'Live' : 'No data yet'}
          />
        }
        value={isLoading ? '—' : stats.totalProjects}
        subtitle="Saved project workspaces"
      />

      <MetricCard
        title="Draft Projects"
        icon={
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-unclear-50 text-unclear-600">
            <FileEdit className="h-4 w-4" aria-hidden="true" />
          </span>
        }
        badge={<StatusBadge variant="neutral" label="Draft" />}
        value={isLoading ? '—' : stats.draftProjects}
        subtitle="Awaiting requirement analysis"
      />

      <MetricCard
        title="Analyzed Briefs"
        icon={
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
        }
        badge={<StatusBadge variant="info" label="Analyzed" />}
        value={isLoading ? '—' : stats.analyzedProjects}
        subtitle="Structured requirement briefs"
      />

      <MetricCard
        title="Completed Projects"
        icon={
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-confirmed-50 text-confirmed-600">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
        }
        badge={<StatusBadge variant="confirmed" label="Completed" />}
        value={isLoading ? '—' : stats.completedProjects}
        subtitle="Verified scope finalized"
      />
    </section>
  );
}
