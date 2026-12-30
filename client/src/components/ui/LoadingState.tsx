import { Loader2 } from 'lucide-react';

export interface LoadingStateProps {
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const spinnerSizes = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export function LoadingState({
  label = 'Loading...',
  description,
  size = 'md',
  className = '',
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center px-6 py-10 text-center ${className}`}
    >
      <span className="inline-flex items-center justify-center rounded-2xl bg-violet-50 p-3 text-violet-600">
        <Loader2 className={`${spinnerSizes[size]} animate-spin`} aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-semibold text-text-primary">{label}</p>
      {description && <p className="mt-1 max-w-xs text-xs text-text-secondary">{description}</p>}
    </div>
  );
}
