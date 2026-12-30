import { Database, RefreshCw, Server } from 'lucide-react';
import {
  DashboardHeroBanner,
  DashboardMetricGrid,
  ProjectAnalyticsPanel,
  RecentProjectsPanel,
} from '@/components/dashboard';
import {
  ErrorState,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  type StatusBadgeVariant,
} from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useHealthCheck } from '@/hooks/useHealthCheck';
import { formatTimestamp } from '@/utils/formatters';

export function DashboardPage() {
  const { user } = useAuth();
  const { metrics, recentProjects, distribution, hasProjectData } = useDashboardData();
  const { health, lastCheckedAt, isLoading, error, refresh } = useHealthCheck();

  const isApiOnline = Boolean(health && !error);
  const dbStatus = health?.database.status ?? 'disconnected';

  const dbVariant: StatusBadgeVariant = isLoading
    ? 'neutral'
    : dbStatus === 'connected'
      ? 'confirmed'
      : dbStatus === 'unconfigured' || dbStatus === 'connecting'
        ? 'unclear'
        : 'missing';

  const dbLabel = isLoading
    ? 'DB: Checking'
    : dbStatus === 'connected'
      ? 'DB: Connected'
      : dbStatus === 'unconfigured'
        ? 'DB: Not Configured'
        : dbStatus === 'connecting'
          ? 'DB: Connecting'
          : 'DB: Disconnected';

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <SectionHeader
        as="h1"
        title={user ? `Welcome back, ${user.name}` : 'Dashboard'}
        description="Overview of your requirement analyses, project briefs, and verification readiness."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              dot
              variant={isLoading ? 'neutral' : isApiOnline ? 'confirmed' : 'missing'}
              icon={undefined}
              label={isLoading ? 'API: Checking' : isApiOnline ? 'API: Online' : 'API: Offline'}
            />
            <StatusBadge dot variant={dbVariant} label={dbLabel} />
            <SecondaryButton
              size="sm"
              variant="ghost"
              onClick={() => void refresh()}
              isLoading={isLoading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh Status
            </SecondaryButton>
          </div>
        }
      />

      {/* Welcome Hero Banner */}
      <DashboardHeroBanner />

      {/* Live Backend Connectivity Error Banner (non-blocking) */}
      {error && !isLoading && (
        <ErrorState
          title="Backend API unreachable"
          message={`${error}. The dashboard remains usable in empty state while MongoDB or the API server is unavailable.`}
          onRetry={() => void refresh()}
        />
      )}

      {/* 4 Analytics Metric Cards */}
      <DashboardMetricGrid metrics={metrics} />

      {/* Balanced Grid: Recent Projects & Project Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <RecentProjectsPanel projects={recentProjects} />
        </div>
        <div className="lg:col-span-6">
          <ProjectAnalyticsPanel distribution={distribution} hasData={hasProjectData} />
        </div>
      </div>

      {/* Subtle System Status Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4 text-xs text-text-secondary">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <Server className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
            {health ? `${health.service} (${health.environment})` : 'API status pending'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
            {dbStatus === 'unconfigured'
              ? 'MongoDB URI not configured in server/.env'
              : `MongoDB status: ${dbStatus}`}
          </span>
        </div>
        <span>Last checked: {lastCheckedAt ? formatTimestamp(lastCheckedAt) : '—'}</span>
      </footer>
    </div>
  );
}
