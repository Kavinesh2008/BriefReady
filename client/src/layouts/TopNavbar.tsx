import { Bell, LogOut, Menu, Settings, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Dropdown, IconButton, SearchBar, Tooltip } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface TopNavbarProps {
  onOpenSidebar: () => void;
}

export function TopNavbar({ onOpenSidebar }: TopNavbarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <IconButton
          label="Open navigation menu"
          onClick={onOpenSidebar}
          className="lg:hidden"
          icon={<Menu className="h-4.5 w-4.5" />}
        />

        <div className="hidden w-full max-w-md sm:block">
          <SearchBar
            disabled
            shortcutHint="⌘K"
            placeholder="Search projects and reports..."
            aria-label="Search projects and reports"
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Tooltip content="Notifications" placement="bottom">
          <IconButton
            label="Notifications"
            variant="ghost"
            disabled
            icon={<Bell className="h-4.5 w-4.5" />}
          />
        </Tooltip>

        <div className="h-6 w-px bg-border-subtle" aria-hidden="true" />

        {user ? (
          <Dropdown
            label="Account menu"
            align="right"
            showChevron
            trigger={
              <span className="inline-flex items-center gap-2.5 rounded-xl px-1.5 py-1 transition-colors hover:bg-surface-muted">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-violet-700 text-xs font-bold text-white">
                  {getInitials(user.name)}
                </span>
                <span className="hidden text-left leading-tight md:block">
                  <span className="block max-w-32 truncate text-xs font-semibold text-text-primary">
                    {user.name}
                  </span>
                  <span className="block max-w-32 truncate text-[11px] text-text-secondary">
                    {user.email}
                  </span>
                </span>
              </span>
            }
            items={[
              {
                id: 'settings',
                label: 'Settings',
                description: 'Manage account preferences',
                icon: <Settings className="h-4 w-4 text-text-secondary" />,
                onSelect: () => navigate('/settings'),
              },
              {
                id: 'logout',
                label: 'Sign Out',
                description: 'End your current session',
                icon: <LogOut className="h-4 w-4" />,
                danger: true,
                onSelect: () => void handleLogout(),
              },
            ]}
          />
        ) : (
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-surface-muted text-text-secondary">
            <UserRound className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </header>
  );
}
