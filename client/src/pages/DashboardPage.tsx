import {
  Activity,
  Clock3,
  Database,
  FileSearch,
  RefreshCw,
  Server,
  ShieldCheck,
} from 'lucide-react';
import {
  EmptyState,
  ErrorState,
  MetricCard,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  type StatusBadgeVariant,
} from '@/components/ui';
import { useHealthCheck } from '@/hooks/useHealthCheck';
import { formatTimestamp, formatUptime } from '@/utils/formatters';

export function DashboardPage() {
  const { health, lastCheckedAt, isLoading, error, refresh } = useHealthCheck();

  const isApiHealthy = Boolean(health && !error);
  const dbStatus = health?.database.status ?? 'disconnected';

  const dbBadgeVariant: StatusBadgeVariant = isLoading
    ? 'neutral'
    : dbStatus === 'connected'
      ? 'confirmed'
      : dbStatus === 'unconfigured' || dbStatus === 'connecting'
        ? 'unclear'
        : 'missing';

  const dbStatusLabel = isLoading
    ? 'Checking'
    : dbStatus === 'connected'
      ? 'Connected'
      : dbStatus === 'unconfigured'
        ? 'Not Configured'
        : dbStatus === 'connecting'
          ? 'Connecting'
          : 'Disconnected';

  return (
    <div className="space-y-6">
      <SectionHeader
        as="h1"
        title="Dashboard"
        description="Verified Scope Intelligence design system and live backend connectivity status."
        actions={
          <SecondaryButton
            onClick={() => void refresh()}
            isLoading={isLoading}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Check API Health
          </SecondaryButton>
        }
      />

      {/* Hero Banner — BriefReady Identity */}
      <section className="br-hero-gradient relative overflow-hidden rounded-[var(--radius-hero)] p-6 text-white shadow-[var(--shadow-hero)] sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-violet-100">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verified Scope Intelligence (VSI)
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            From vague client requests to{' '}
            <span className="text-violet-400">verified project clarity.</span>
          </h2>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-violet-100/85">
            Design system tokens, reusable UI components, and responsive application shell are now
            in place. Dashboard analytics and verification workflows will be built in subsequent
            stages.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-56 w-56 rounded-full bg-violet-400/20 blur-3xl"
        />
      </section>

      {error && !isLoading && (
        <ErrorState
          title="Unable to reach BriefReady API"
          message={error}
          onRetry={() => void refresh()}
        />
      )}

      {/* Top Status Cards Row — 4-column grid matching dashboard-reference.png */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Backend API"
          icon={<Server className="h-4 w-4" />}
          badge={
            <StatusBadge
              dot
              variant={isLoading ? 'neutral' : isApiHealthy ? 'confirmed' : 'missing'}
              label={isLoading ? 'Checking' : isApiHealthy ? 'Online' : 'Offline'}
            />
          }
          value={isLoading ? '—' : isApiHealthy ? health?.status.toUpperCase() ?? 'OK' : 'ERROR'}
          subtitle={error ? 'Connection failed' : health?.service ?? 'Connecting to /api/health'}
        />

        <MetricCard
          title="MongoDB Atlas"
          icon={<Database className="h-4 w-4" />}
          badge={<StatusBadge dot variant={dbBadgeVariant} label={dbStatusLabel} />}
          value={isLoading ? '—' : dbStatus.charAt(0).toUpperCase() + dbStatus.slice(1)}
          subtitle={
            dbStatus === 'unconfigured'
              ? 'Set MONGODB_URI in server/.env'
              : 'Mongoose connection state'
          }
        />

        <MetricCard
          title="API Uptime"
          icon={<Clock3 className="h-4 w-4" />}
          badge={<Activity className="h-4 w-4 text-text-secondary" aria-hidden="true" />}
          value={health ? formatUptime(health.uptimeSeconds) : '—'}
          subtitle={`Last checked: ${lastCheckedAt ? formatTimestamp(lastCheckedAt) : '—'}`}
        />

        <MetricCard
          title="Environment"
          icon={<ShieldCheck className="h-4 w-4" />}
          badge={
            <StatusBadge
              variant={isApiHealthy ? 'info' : 'neutral'}
              label="GET /api/health"
            />
          }
          value={
            health
              ? health.environment.charAt(0).toUpperCase() + health.environment.slice(1)
              : '—'
          }
          subtitle="Runtime configuration"
        />
      </section>

      {/* Two-column structural grid matching dashboard-reference.png proportions */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="br-card p-6 lg:col-span-5">
          <SectionHeader
            as="h3"
            title="Recent Projects"
            actions={<StatusBadge variant="neutral" label="Empty" />}
          />
          <EmptyState
            compact
            className="mt-5"
            icon={<FileSearch className="h-5 w-5" aria-hidden="true" />}
            title="No analyzed projects yet"
            description="Project records and evidence-backed briefs will appear here once analysis modules are implemented."
          />
        </div>

        <div className="br-card p-6 lg:col-span-7">
          <SectionHeader
            as="h3"
            title="Verification Categories"
            description="Standard semantic statuses used across all BriefReady verification screens."
            actions={<StatusBadge variant="info" label="Evidence-First Model" />}
          />

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-confirmed-500/20 bg-confirmed-50 p-4">
              <StatusBadge dot variant="confirmed" label="Confirmed" />
              <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                Explicitly stated and supported by client evidence.
              </p>
            </div>
            <div className="rounded-xl border border-unclear-500/20 bg-unclear-50 p-4">
              <StatusBadge dot variant="unclear" label="Unclear" />
              <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                Ambiguous wording or conflicting details requiring clarification.
              </p>
            </div>
            <div className="rounded-xl border border-missing-500/20 bg-missing-50 p-4">
              <StatusBadge dot variant="missing" label="Missing" />
              <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                Critical project decisions absent from the client request.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
