import { FileCheck2, FolderKanban, MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { MetricCard, StatusBadge, Tooltip } from '@/components/ui';
import type { DashboardMetricsSummary } from '@/types/dashboard';

export interface DashboardMetricGridProps {
  metrics: DashboardMetricsSummary;
}

export function DashboardMetricGrid({ metrics }: DashboardMetricGridProps) {
  const verificationLabel =
    metrics.verificationStatus === 'verified'
      ? 'Verified'
      : metrics.verificationStatus === 'pending'
        ? 'Pending'
        : 'No data yet';

  const verificationBadgeVariant =
    metrics.verificationStatus === 'verified'
      ? 'confirmed'
      : metrics.verificationStatus === 'pending'
        ? 'unclear'
        : 'neutral';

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
          <Tooltip content="Updates automatically once projects are stored" placement="top">
            <span className="cursor-default">
              <StatusBadge variant="neutral" label="No data yet" />
            </span>
          </Tooltip>
        }
        value={metrics.totalProjects}
        subtitle="Saved project workspaces"
      />

      <MetricCard
        title="Analyzed Briefs"
        icon={
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-confirmed-50 text-confirmed-600">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
        }
        badge={
          <Tooltip content="Completed Evidence-First brief analyses" placement="top">
            <span className="cursor-default">
              <StatusBadge variant="neutral" label="No data yet" />
            </span>
          </Tooltip>
        }
        value={metrics.analyzedBriefs}
        subtitle="Structured requirement briefs"
      />

      <MetricCard
        title="Questions Generated"
        icon={
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-unclear-50 text-unclear-600">
            <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
          </span>
        }
        badge={
          <Tooltip content="Clarification questions created from gaps" placement="top">
            <span className="cursor-default">
              <StatusBadge variant="neutral" label="No data yet" />
            </span>
          </Tooltip>
        }
        value={metrics.questionsGenerated}
        subtitle="Client clarification prompts"
      />

      <MetricCard
        title="Verification Status"
        icon={
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
        }
        badge={<StatusBadge variant={verificationBadgeVariant} label={verificationLabel} />}
        value="—"
        subtitle="Awaiting first analysis"
      />
    </section>
  );
}
