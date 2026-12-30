import { LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';

export function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SectionHeader
        as="h1"
        title="Settings"
        description="View your authenticated account information and session security."
      />

      <section className="br-card space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <UserRound className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-text-primary">{user?.name ?? '—'}</h2>
              <p className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {user?.email ?? '—'}
              </p>
            </div>
          </div>
          <StatusBadge dot variant="confirmed" label="Authenticated" />
        </div>

        <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-border-subtle bg-surface-base/60 p-4">
            <p className="font-semibold text-text-primary">Account Created</p>
            <p className="mt-1 text-text-secondary">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })
                : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-surface-base/60 p-4">
            <p className="inline-flex items-center gap-1.5 font-semibold text-text-primary">
              <ShieldCheck className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
              Session Security
            </p>
            <p className="mt-1 text-text-secondary">
              Protected via signed JWT in an HTTP-only cookie (never stored in localStorage).
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-border-subtle pt-4">
          <SecondaryButton
            variant="danger"
            size="sm"
            onClick={() => void handleLogout()}
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Sign Out
          </SecondaryButton>
        </div>
      </section>
    </div>
  );
}
