import type { ReactNode } from 'react';

export interface SectionHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export function SectionHeader({
  title,
  description,
  actions,
  as = 'h2',
  className = '',
}: SectionHeaderProps) {
  const HeadingTag = as;
  const headingClass =
    as === 'h1'
      ? 'br-heading-page'
      : as === 'h2'
        ? 'br-heading-section'
        : 'br-heading-card';

  return (
    <div
      className={[
        'flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between',
        className,
      ].join(' ')}
    >
      <div className="min-w-0">
        <HeadingTag className={headingClass}>{title}</HeadingTag>
        {description && <p className="mt-1 text-sm text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
