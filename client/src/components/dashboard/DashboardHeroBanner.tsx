import { CheckCircle2, FileText, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PrimaryButton } from '@/components/ui';

export function DashboardHeroBanner() {
  const navigate = useNavigate();

  return (
    <section
      aria-labelledby="dashboard-hero-heading"
      className="br-hero-gradient relative overflow-hidden rounded-[var(--radius-hero)] p-6 text-white shadow-[var(--shadow-hero)] sm:p-8"
    >
      {/* Subtle decorative glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 h-64 w-64 rounded-full bg-violet-400/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-indigo-700/40 blur-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left copy & CTA */}
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-violet-100">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
            Verified Scope Intelligence (VSI)
          </span>

          <h2
            id="dashboard-hero-heading"
            className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-[2rem]"
          >
            Turn Vague Requirements into{' '}
            <span className="text-violet-400">Clear, Actionable Briefs</span>
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-violet-100/85">
            BriefReady analyzes, verifies and structures your project ideas with AI-powered
            insights.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <PrimaryButton
              onClick={() => navigate('/analysis/new')}
              leftIcon={<Plus className="h-4 w-4" />}
              className="!bg-white !bg-none !text-navy-950 shadow-lg shadow-navy-950/30 hover:!bg-violet-50"
            >
              New Analysis
            </PrimaryButton>
            <span className="text-xs font-medium text-violet-200/80">
              Evidence-First Requirement Verification
            </span>
          </div>
        </div>

        {/* Right secondary visual: abstract project brief & checklist illustration */}
        <div className="hidden lg:col-span-5 lg:flex lg:justify-end" aria-hidden="true">
          <div className="relative w-full max-w-[300px]">
            {/* Elevated brief card */}
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md shadow-xl shadow-navy-950/35">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/35 text-violet-100">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="space-y-1">
                    <div className="h-2 w-20 rounded-full bg-white/80" />
                    <div className="h-1.5 w-12 rounded-full bg-white/35" />
                  </div>
                </div>
                <span className="rounded-full border border-confirmed-500/35 bg-confirmed-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                  VSI
                </span>
              </div>

              <div className="mt-3.5 space-y-2.5">
                <div className="flex items-center gap-2.5 rounded-lg bg-white/8 px-2.5 py-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-confirmed-500" />
                  <div className="h-2 flex-1 rounded-full bg-white/55" />
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                </div>
                <div className="flex items-center gap-2.5 rounded-lg bg-white/8 px-2.5 py-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-unclear-500" />
                  <div className="h-2 w-3/4 rounded-full bg-white/45" />
                </div>
                <div className="flex items-center gap-2.5 rounded-lg bg-white/8 px-2.5 py-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-missing-500" />
                  <div className="h-2 w-2/3 rounded-full bg-white/35" />
                </div>
              </div>
            </div>

            {/* Floating verification shield badge */}
            <div className="absolute -bottom-3 -left-5 flex items-center gap-2 rounded-xl border border-white/20 bg-navy-950/90 px-3 py-2 shadow-lg">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600/35 text-violet-300">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-white">Evidence-First</p>
                <p className="text-[10px] text-violet-200/75">Scope Check</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
