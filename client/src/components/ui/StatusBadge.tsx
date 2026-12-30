import type { ReactNode } from 'react';

export type StatusBadgeVariant =
  | 'confirmed'
  | 'unclear'
  | 'missing'
  | 'neutral'
  | 'info';

export interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  label: string;
  dot?: boolean;
  icon?: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

const badgeStyles: Record<StatusBadgeVariant, { container: string; dot: string }> = {
  confirmed: {
    container: 'bg-confirmed-50 text-confirmed-700 border-confirmed-500/25',
    dot: 'bg-confirmed-500',
  },
  unclear: {
    container: 'bg-unclear-50 text-unclear-700 border-unclear-500/25',
    dot: 'bg-unclear-500',
  },
  missing: {
    container: 'bg-missing-50 text-missing-700 border-missing-500/25',
    dot: 'bg-missing-500',
  },
  info: {
    container: 'bg-violet-50 text-violet-700 border-violet-400/30',
    dot: 'bg-violet-600',
  },
  neutral: {
    container: 'bg-surface-muted text-text-secondary border-border-subtle',
    dot: 'bg-text-secondary',
  },
};

export function StatusBadge({
  variant,
  label,
  dot = false,
  icon,
  size = 'sm',
  className = '',
}: StatusBadgeProps) {
  const style = badgeStyles[variant];
  const sizeClass = size === 'sm' ? 'px-2.5 py-0.5 text-[11px] gap-1.5' : 'px-3 py-1 text-xs gap-1.5';

  return (
    <span
      className={[
        'inline-flex shrink-0 items-center rounded-full border font-semibold whitespace-nowrap',
        sizeClass,
        style.container,
        className,
      ].join(' ')}
    >
      {icon ? (
        <span className="inline-flex shrink-0 items-center">{icon}</span>
      ) : (
        dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}
