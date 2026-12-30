import { BarChart3 } from 'lucide-react';
import { EmptyState, ProgressIndicator, SectionHeader, StatusBadge } from '@/components/ui';
import type { ProjectStats } from '@/types/project';

export interface ProjectAnalyticsPanelProps {
  stats: ProjectStats;
}

export function ProjectAnalyticsPanel({ stats }: ProjectAnalyticsPanelProps) {
  const total = stats.totalProjects;

  return (
    <section className="br-card flex flex-col p-6">
      <SectionHeader
        as="h3"
        title="Project Analytics"
        description="Real-time project status distribution derived from your database records."
        actions={<StatusBadge variant="info" label="Live DB Stats" />}
      />

      {total === 0 ? (
        <div className="mt-5 flex flex-1 flex-col justify-between gap-4">
          <EmptyState
            compact
            icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
            title="No analytics data yet"
            description="Status distribution will populate automatically as soon as you create projects."
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-confirmed-500/20 bg-confirmed-50 px-3.5 py-3">
              <StatusBadge dot variant="confirmed" label="Confirmed" />
              <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
                Backed by explicit client evidence.
              </p>
            </div>
            <div className="rounded-xl border border-unclear-500/20 bg-unclear-50 px-3.5 py-3">
              <StatusBadge dot variant="unclear" label="Unclear" />
              <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
                Ambiguous or conflicting details.
              </p>
            </div>
            <div className="rounded-xl border border-missing-500/20 bg-missing-50 px-3.5 py-3">
              <StatusBadge dot variant="missing" label="Missing" />
              <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
                Required decisions absent.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-1 flex-col justify-center space-y-5">
          <ProgressIndicator
            label={`Draft (${stats.draftProjects})`}
            value={stats.draftProjects}
            max={total}
            variant="unclear"
          />
          <ProgressIndicator
            label={`Analyzed (${stats.analyzedProjects})`}
            value={stats.analyzedProjects}
            max={total}
            variant="violet"
          />
          <ProgressIndicator
            label={`Completed (${stats.completedProjects})`}
            value={stats.completedProjects}
            max={total}
            variant="confirmed"
          />
          <p className="border-t border-border-subtle pt-3 text-xs text-text-secondary">
            Showing actual distribution across <strong className="text-text-primary">{total}</strong>{' '}
            {total === 1 ? 'project' : 'projects'}.
          </p>
        </div>
      )}
    </section>
  );
}
