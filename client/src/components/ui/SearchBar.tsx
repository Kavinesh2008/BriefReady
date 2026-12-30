import { Search, X } from 'lucide-react';
import type { InputHTMLAttributes } from 'react';

export interface SearchBarProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
  shortcutHint?: string;
  onClear?: () => void;
}

export function SearchBar({
  value,
  onChange,
  onClear,
  shortcutHint,
  placeholder = 'Search projects, reports...',
  disabled = false,
  className = '',
  ...props
}: SearchBarProps) {
  const showClear = Boolean(value && onClear && !disabled);

  return (
    <div className={`relative w-full ${className}`}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-secondary"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className={[
          'br-focus-ring h-10 w-full rounded-xl border border-border-subtle bg-surface-base/90 pl-10 text-sm text-text-primary transition-colors',
          'placeholder:text-text-secondary/80 hover:border-border-strong focus:border-violet-600 focus:bg-white',
          'disabled:cursor-not-allowed disabled:opacity-75',
          shortcutHint || showClear ? 'pr-14' : 'pr-3.5',
        ].join(' ')}
        {...props}
      />

      {showClear ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="br-focus-ring absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-text-secondary hover:bg-surface-muted hover:text-text-primary"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        shortcutHint && (
          <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-border-strong bg-white px-1.5 py-0.5 text-[11px] font-medium text-text-secondary">
            {shortcutHint}
          </kbd>
        )
      )}
    </div>
  );
}
