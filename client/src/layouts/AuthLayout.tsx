import { CheckCircle2, FileCheck2, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { BrandMark } from '@/components/common/BrandMark';

export interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-surface-base p-4 sm:p-6 lg:p-10">
      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-[var(--shadow-card-hover)] lg:grid-cols-12">
        {/* Left Deep Navy Branding Panel — modeled on briefready-screen-reference.png */}
        <aside className="br-hero-gradient relative flex flex-col justify-between overflow-hidden p-8 text-white sm:p-10 lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-56 w-56 rounded-full bg-violet-400/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-violet-600/30 blur-3xl"
          />

          <div className="relative z-10 flex items-center gap-3">
            <BrandMark className="h-9 w-9" />
            <div className="leading-tight">
              <p className="text-lg font-bold tracking-tight">BriefReady</p>
              <p className="text-[11px] font-medium text-violet-300">
                Verified Scope Intelligence
              </p>
            </div>
          </div>

          <div className="relative z-10 my-10 space-y-4">
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-[2rem]">
              Build Smarter.
              <br />
              <span className="text-violet-400">Ship Better.</span>
            </h1>
            <p className="max-w-xs text-sm leading-relaxed text-violet-100/85">
              From vague client requests to verified project clarity — classify Confirmed, Unclear,
              and Missing requirements with confidence.
            </p>
          </div>

          {/* Pure CSS/JSX abstract verification card visual */}
          <div className="relative z-10 space-y-2.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-violet-300" aria-hidden="true" />
              Evidence-First Requirement Verification
            </div>
            <div className="grid grid-cols-1 gap-2 pt-1 text-[11px] text-violet-100/85">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                Identify confirmed, unclear, and missing scope
              </div>
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                Produce structured, editable project briefs
              </div>
            </div>
          </div>
        </aside>

        {/* Right Clean White Auth Form Panel */}
        <section className="flex flex-col justify-center bg-white p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto w-full max-w-md">{children}</div>
        </section>
      </div>
    </div>
  );
}
