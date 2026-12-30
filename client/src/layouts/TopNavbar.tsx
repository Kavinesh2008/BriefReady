import { Bell, Menu, UserRound } from 'lucide-react';
import { IconButton, SearchBar, Tooltip } from '@/components/ui';

export interface TopNavbarProps {
  onOpenSidebar: () => void;
}

export function TopNavbar({ onOpenSidebar }: TopNavbarProps) {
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

        <Tooltip content="Profile (sign-in coming soon)" placement="bottom">
          <button
            type="button"
            disabled
            aria-label="User profile"
            className="br-focus-ring inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-surface-muted text-text-secondary transition-colors disabled:cursor-not-allowed disabled:opacity-80"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
          </button>
        </Tooltip>
      </div>
    </header>
  );
}
