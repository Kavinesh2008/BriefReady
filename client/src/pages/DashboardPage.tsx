import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock3,
  Database,
  FileSearch,
  RefreshCw,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { useHealthCheck } from '@/hooks/useHealthCheck';
import { formatTimestamp, formatUptime } from '@/utils/formatters';

export function DashboardPage() {
  const { health, lastCheckedAt, isLoading, error, refresh } = useHealthCheck();

  const isApiHealthy = Boolean(health && !error);
  const dbStatus = health?.database.status ?? 'disconnected';

  const dbStatusLabel =
    dbStatus === 'connected'
      ? 'Connected'
      : dbStatus === 'unconfigured'
        ? 'Not Configured'
        : dbStatus === 'connecting'
          ? 'Connecting'
          : 'Disconnected';

  const dbToneClasses =
    dbStatus === 'connected'
      ? 'bg-confirmed-50 text-confirmed-600'
      : dbStatus === 'unconfigured' || dbStatus === 'connecting'
        ? 'bg-unclear-50 text-unclear-600'
        : 'bg-missing-50 text-missing-600';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Verified Scope Intelligence foundation and live backend connectivity status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-white px-4 py-2 text-sm font-semibold text-navy-800 shadow-xs transition hover:border-violet-400/50 hover:bg-violet-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Check API Health
        </button>
      </div>

      {/* Hero Banner — BriefReady Identity */}
      <section className="br-hero-gradient relative overflow-hidden rounded-[var(--radius-hero)] p-6 text-white shadow-[var(--shadow-hero)] sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-violet-100">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Scope Intelligence (VSI)
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            From vague client requests to{' '}
            <span className="text-purple-400">verified project clarity.</span>
          </h2>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-violet-100/85">
            Project foundation is live with a TypeScript React frontend, Express REST API, and
            Mongoose database layer. Authentication, requirement analysis, and AI verification will
            be added in upcoming stages.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-56 w-56 rounded-full bg-purple-500/25 blur-3xl"
        />
      </section>

      {/* Top Status Cards Row — 4-column grid matching dashboard-reference.png */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="br-card p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Server className="h-4 w-4 text-violet-600" />
              Backend API
            </span>
            <span
              className={[
                'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                isLoading
                  ? 'bg-surface-muted text-slate-500'
                  : isApiHealthy
                    ? 'bg-confirmed-50 text-confirmed-600'
                    : 'bg-missing-50 text-missing-600',
              ].join(' ')}
            >
              {isLoading ? 'Checking' : isApiHealthy ? 'Online' : 'Offline'}
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-navy-900">
            {isLoading ? '—' : isApiHealthy ? health?.status.toUpperCase() : 'ERROR'}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500">
            {error ? error : health?.service ?? 'Connecting to /api/health'}
          </p>
        </div>

        <div className="br-card p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Database className="h-4 w-4 text-violet-600" />
              MongoDB Atlas
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${dbToneClasses}`}>
              {isLoading ? 'Checking' : dbStatusLabel}
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-navy-900 capitalize">
            {isLoading ? '—' : dbStatus}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {dbStatus === 'unconfigured'
              ? 'Set MONGODB_URI in server/.env'
              : 'Mongoose connection state'}
          </p>
        </div>

        <div className="br-card p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Clock3 className="h-4 w-4 text-violet-600" />
              API Uptime
            </span>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-navy-900">
            {health ? formatUptime(health.uptimeSeconds) : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Last checked: {lastCheckedAt ? formatTimestamp(lastCheckedAt) : '—'}
          </p>
        </div>

        <div className="br-card p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
              <ShieldCheck className="h-4 w-4 text-violet-600" />
              Environment
            </span>
            {isApiHealthy ? (
              <CheckCircle2 className="h-4 w-4 text-confirmed-500" />
            ) : (
              <AlertCircle className="h-4 w-4 text-unclear-500" />
            )}
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-navy-900 capitalize">
            {health?.environment ?? '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">GET /api/health endpoint</p>
        </div>
      </section>

      {/* Two-column structural grid matching dashboard-reference.png proportions */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="br-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-navy-900">Recent Projects</h3>
              <span className="rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-medium text-slate-500">
                Empty State
              </span>
            </div>
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface-base/70 px-6 py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <FileSearch className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-navy-900">No analyzed projects yet</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Real project records and evidence-backed briefs will appear here once project
                management and analysis modules are implemented.
              </p>
            </div>
          </div>
        </div>

        <div className="br-card flex flex-col justify-between p-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-navy-900">Verification Categories</h3>
              <span className="rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-medium text-slate-500">
                Evidence-First Model
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Every requirement extracted in future stages is classified into three verifiable
              states.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-confirmed-500/20 bg-confirmed-50 p-4">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-confirmed-500" />
                <p className="mt-2.5 text-sm font-bold text-navy-900">Confirmed</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Explicitly stated and supported by client evidence.
                </p>
              </div>
              <div className="rounded-xl border border-unclear-500/20 bg-unclear-50 p-4">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-unclear-500" />
                <p className="mt-2.5 text-sm font-bold text-navy-900">Unclear</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Ambiguous wording or conflicting details requiring clarification.
                </p>
              </div>
              <div className="rounded-xl border border-missing-500/20 bg-missing-50 p-4">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-missing-500" />
                <p className="mt-2.5 text-sm font-bold text-navy-900">Missing</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Critical project decisions absent from the client request.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
