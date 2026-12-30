import { AlertTriangle, RotateCcw } from 'lucide-react';
import { SecondaryButton } from './SecondaryButton';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try Again',
  className = '',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-2xl border border-missing-500/25 bg-missing-50/70 px-6 py-10 text-center ${className}`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-missing-100 text-missing-600">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-sm font-bold text-text-primary">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-text-secondary">{message}</p>
      {onRetry && (
        <div className="mt-4">
          <SecondaryButton
            size="sm"
            variant="danger"
            onClick={onRetry}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            {retryLabel}
          </SecondaryButton>
        </div>
      )}
    </div>
  );
}
