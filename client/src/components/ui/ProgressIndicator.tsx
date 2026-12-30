export type ProgressVariant = 'violet' | 'confirmed' | 'unclear' | 'missing';

export interface ProgressIndicatorProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  variant?: ProgressVariant;
  size?: 'sm' | 'md';
  className?: string;
}

const barColors: Record<ProgressVariant, string> = {
  violet: 'bg-gradient-to-r from-violet-600 to-violet-400',
  confirmed: 'bg-confirmed-500',
  unclear: 'bg-unclear-500',
  missing: 'bg-missing-500',
};

export function ProgressIndicator({
  value,
  max = 100,
  label,
  showValue = true,
  variant = 'violet',
  size = 'md',
  className = '',
}: ProgressIndicatorProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percentage = Math.round((clamped / safeMax) * 100);

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-text-primary">{label ?? ''}</span>
          {showValue && <span className="font-semibold text-text-secondary">{percentage}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
        className={[
          'w-full overflow-hidden rounded-full bg-surface-muted',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
        ].join(' ')}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColors[variant]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
