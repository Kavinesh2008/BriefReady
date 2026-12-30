import {
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Settings,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { IconButton } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
}

const primaryNavItems: SidebarNavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'New Analysis', to: '/analysis/new', icon: Sparkles },
  { label: 'My Projects', to: '/projects', icon: FolderKanban },
  { label: 'Verification Reports', to: '/reports', icon: FileCheck2 },
  { label: 'Clarification Questions', to: '/questions', icon: MessageSquareQuote },
  { label: 'Settings', to: '/settings', icon: Settings },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-navy-950/60 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={[
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-navy-950 text-white transition-transform duration-200 lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-base font-bold tracking-tight text-white">BriefReady</p>
              <p className="truncate text-[11px] font-medium text-violet-400">
                Verified Scope Intelligence
              </p>
            </div>
          </div>
          <IconButton
            label="Close sidebar"
            variant="dark"
            size="sm"
            onClick={onClose}
            className="lg:hidden"
            icon={<X className="h-4 w-4" />}
          />
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-5">
          <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400/75">
            Navigation
          </p>
          <ul className="space-y-1">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      [
                        'br-focus-ring group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                        isActive
                          ? 'border border-violet-400/30 bg-gradient-to-r from-violet-600 to-violet-700 text-white shadow-sm shadow-navy-950/60'
                          : 'border border-transparent text-slate-300/85 hover:bg-indigo-900/70 hover:text-white',
                      ].join(' ')
                    }
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Authenticated User Profile */}
        <div className="shrink-0 border-t border-white/10 p-3.5">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-indigo-900/55 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-violet-600/35 text-xs font-bold text-white">
                {user ? getInitials(user.name) : <UserRound className="h-4 w-4" aria-hidden="true" />}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-semibold text-white">
                  {user ? user.name : 'Account'}
                </p>
                <p className="truncate text-[11px] text-slate-300/75">
                  {user ? user.email : 'Not signed in'}
                </p>
              </div>
            </div>

            {user && (
              <IconButton
                label="Sign out"
                variant="dark"
                size="sm"
                onClick={() => void handleLogout()}
                icon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
              />
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
