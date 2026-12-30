import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface DropdownOption {
  id: string;
  label: string;
  icon?: ReactNode;
  description?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export interface DropdownProps {
  trigger: ReactNode;
  items: DropdownOption[];
  align?: 'left' | 'right';
  showChevron?: boolean;
  label?: string;
  className?: string;
}

export function Dropdown({
  trigger,
  items,
  align = 'right',
  showChevron = false,
  label = 'Open menu',
  className = '',
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="br-focus-ring inline-flex items-center gap-1.5 rounded-xl"
      >
        {trigger}
        {showChevron && (
          <ChevronDown
            className={`h-4 w-4 text-text-secondary transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className={[
            'absolute top-full z-40 mt-2 min-w-52 rounded-xl border border-border-subtle bg-white p-1.5 shadow-[var(--shadow-popover)]',
            align === 'right' ? 'right-0' : 'left-0',
          ].join(' ')}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={[
                'br-focus-ring flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                'disabled:pointer-events-none disabled:opacity-50',
                item.danger
                  ? 'text-missing-700 hover:bg-missing-50'
                  : 'text-text-primary hover:bg-violet-50 hover:text-violet-700',
              ].join(' ')}
            >
              {item.icon && <span className="mt-0.5 shrink-0">{item.icon}</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{item.label}</span>
                {item.description && (
                  <span className="block truncate text-xs text-text-secondary">
                    {item.description}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
