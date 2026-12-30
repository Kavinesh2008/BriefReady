import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { ButtonSize } from './PrimaryButton';

export type SecondaryButtonVariant = 'outline' | 'subtle' | 'ghost' | 'danger';

export interface SecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ButtonSize;
  variant?: SecondaryButtonVariant;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
};

const variantClasses: Record<SecondaryButtonVariant, string> = {
  outline:
    'border border-border-subtle bg-white text-text-primary shadow-xs hover:border-violet-400/60 hover:bg-violet-50/70',
  subtle:
    'border border-transparent bg-surface-muted text-text-primary hover:bg-violet-100/70 hover:text-violet-700',
  ghost:
    'border border-transparent bg-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary',
  danger:
    'border border-missing-500/25 bg-missing-50 text-missing-700 hover:border-missing-500/45 hover:bg-missing-100',
};

export function SecondaryButton({
  children,
  size = 'md',
  variant = 'outline',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  type = 'button',
  className = '',
  ...props
}: SecondaryButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={[
        'br-focus-ring inline-flex items-center justify-center font-semibold transition-all duration-150',
        'active:scale-[0.99] disabled:pointer-events-none disabled:opacity-55',
        sizeClasses[size],
        variantClasses[variant],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0 items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className="inline-flex shrink-0 items-center">{rightIcon}</span>
      )}
    </button>
  );
}
