import type { ReactNode } from 'react';

export interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon,
  badge,
  footer,
  className = '',
}: MetricCardProps) {
  return (
    <article className={`br-card flex flex-col justify-between p-5 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-2 text-xs font-semibold text-text-secondary">
          {icon && <span className="inline-flex shrink-0 items-center text-violet-600">{icon}</span>}
          <span className="truncate">{title}</span>
        </span>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>

      <div className="mt-4">
        <p className="text-2xl font-bold tracking-tight text-text-primary">{value}</p>
        {subtitle && <p className="mt-1 truncate text-xs text-text-secondary">{subtitle}</p>}
      </div>

      {footer && <div className="mt-3 border-t border-border-subtle pt-3">{footer}</div>}
    </article>
  );
}
