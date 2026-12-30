import { BarChart3 } from 'lucide-react';
import { EmptyState, SectionHeader, StatusBadge } from '@/components/ui';
import type { RequirementDistribution } from '@/types/dashboard';

export interface ProjectAnalyticsPanelProps {
  distribution: RequirementDistribution;
  hasData: boolean;
}

export function ProjectAnalyticsPanel({ distribution, hasData }: ProjectAnalyticsPanelProps) {
  const total = distribution.confirmed + distribution.unclear + distribution.missing;

  return (
    <section className="br-card flex flex-col p-6">
      <SectionHeader
        as="h3"
        title="Project Analytics"
        description="Status distribution, analysis activity, and Evidence-First requirement breakdown."
        actions={<StatusBadge variant="info" label="Evidence-First Model" />}
      />

      {!hasData || total === 0 ? (
        <div className="mt-5 flex flex-1 flex-col justify-between gap-4">
          <EmptyState
            compact
            icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
            title="No analytics data yet"
            description="Charts for project status distribution, analysis activity, and requirement classifications will populate once real analyses are saved."
          />

          {/* Structural Legend for Upcoming Analytics */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-confirmed-500/20 bg-confirmed-50 px-3.5 py-3">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge dot variant="confirmed" label="Confirmed" />
                <span className="text-xs font-bold text-confirmed-700">{distribution.confirmed}</span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
                Backed by explicit client evidence.
              </p>
            </div>

            <div className="rounded-xl border border-unclear-500/20 bg-unclear-50 px-3.5 py-3">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge dot variant="unclear" label="Unclear" />
                <span className="text-xs font-bold text-unclear-700">{distribution.unclear}</span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
                Ambiguous or conflicting details.
              </p>
            </div>

            <div className="rounded-xl border border-missing-500/20 bg-missing-50 px-3.5 py-3">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge dot variant="missing" label="Missing" />
                <span className="text-xs font-bold text-missing-700">{distribution.missing}</span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-text-secondary">
                Required decisions not yet provided.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
