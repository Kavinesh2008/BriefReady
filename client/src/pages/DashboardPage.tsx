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
  const {
    stats,
    recentProjects,
    isLoading: isDashboardLoading,
    error: dashboardError,
    refresh: refreshDashboard,
  } = useDashboardData();
  const { health, lastCheckedAt, isLoading: isHealthLoading, error: healthError, refresh: refreshHealth } =
    useHealthCheck();

  const isRefreshing = isDashboardLoading || isHealthLoading;
  const isApiOnline = Boolean(health && !healthError);
  const dbStatus = health?.database.status ?? 'disconnected';

  const dbVariant: StatusBadgeVariant = isHealthLoading
    ? 'neutral'
    : dbStatus === 'connected'
      ? 'confirmed'
      : dbStatus === 'unconfigured' || dbStatus === 'connecting'
        ? 'unclear'
        : 'missing';

  const dbLabel = isHealthLoading
    ? 'DB: Checking'
    : dbStatus === 'connected'
      ? 'DB: Connected'
      : dbStatus === 'unconfigured'
        ? 'DB: Not Configured'
        : dbStatus === 'connecting'
          ? 'DB: Connecting'
          : 'DB: Disconnected';

  const handleRefreshAll = () => {
    void Promise.all([refreshHealth(), refreshDashboard()]);
  };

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
              variant={isHealthLoading ? 'neutral' : isApiOnline ? 'confirmed' : 'missing'}
              label={isHealthLoading ? 'API: Checking' : isApiOnline ? 'API: Online' : 'API: Offline'}
            />
            <StatusBadge dot variant={dbVariant} label={dbLabel} />
            <SecondaryButton
              size="sm"
              variant="ghost"
              onClick={handleRefreshAll}
              isLoading={isRefreshing}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </SecondaryButton>
          </div>
        }
      />

      {/* Welcome Hero Banner */}
      <DashboardHeroBanner />

      {/* Live Error Feedback */}
      {(healthError || dashboardError) && !isRefreshing && (
        <ErrorState
          title="Unable to load live project data"
          message={healthError ?? dashboardError ?? 'Please verify backend and MongoDB connectivity.'}
          onRetry={handleRefreshAll}
        />
      )}

      {/* 4 Analytics Metric Cards */}
      <DashboardMetricGrid stats={stats} isLoading={isDashboardLoading} />

      {/* Balanced Grid: Recent Projects & Project Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <RecentProjectsPanel projects={recentProjects} isLoading={isDashboardLoading} />
        </div>
        <div className="lg:col-span-6">
          <ProjectAnalyticsPanel stats={stats} />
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
