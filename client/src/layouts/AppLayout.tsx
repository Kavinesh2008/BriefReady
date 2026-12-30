import {
  FileCheck2,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
}

const primaryNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'New Analysis', to: '/analysis/new', icon: Sparkles },
  { label: 'My Projects', to: '/projects', icon: FolderKanban },
  { label: 'Verification Reports', to: '/reports', icon: FileCheck2 },
  { label: 'Clarification Questions', to: '/questions', icon: MessageSquareQuote },
];

const utilityNavItems: NavItem[] = [
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Help & Guide', to: '/help', icon: HelpCircle },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderNavLink = (item: NavItem) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/'}
        onClick={() => setSidebarOpen(false)}
        className={({ isActive }) =>
          [
            'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
            isActive
              ? 'border border-violet-400/25 bg-gradient-to-r from-violet-600/90 to-purple-600/80 text-white shadow-sm shadow-violet-900/40'
              : 'text-slate-300/85 hover:bg-white/6 hover:text-white',
          ].join(' ')
        }
      >
        <Icon className="h-4.5 w-4.5 shrink-0" />
        <span className="truncate">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <div className="flex min-h-screen bg-surface-base text-navy-900">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-navy-950/55 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Left Sidebar — modeled on dashboard-reference.png */}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-navy-950 text-white transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/8 px-5">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <div className="leading-tight">
              <p className="text-base font-bold tracking-tight text-white">BriefReady</p>
              <p className="text-[11px] font-medium text-violet-300/80">VSI Platform</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col justify-between overflow-y-auto px-3.5 py-5">
          <div className="space-y-6">
            <div>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400/70">
                Workspace
              </p>
              <div className="space-y-1">{primaryNavItems.map(renderNavLink)}</div>
            </div>

            <div className="border-t border-white/8 pt-5">
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400/70">
                System
              </p>
              <div className="space-y-1">{utilityNavItems.map(renderNavLink)}</div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-semibold text-white">Foundation Stage 01</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300/80">
              Verified Scope Intelligence workspace initialized and ready for upcoming modules.
            </p>
          </div>
        </nav>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar — modeled on dashboard-reference.png */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border-subtle bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle text-navy-700 hover:bg-surface-muted lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <div className="relative hidden w-full max-w-md sm:block">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                disabled
                placeholder="Search projects and reports (coming soon)..."
                aria-label="Search projects and reports"
                className="w-full rounded-xl border border-border-subtle bg-surface-muted/80 py-2 pr-14 pl-10 text-sm text-navy-800 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-80"
              />
              <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-border-strong bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                ⌘K
              </kbd>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 sm:inline-flex">
              v1.0 Foundation
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
