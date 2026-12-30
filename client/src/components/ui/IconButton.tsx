import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type IconButtonVariant = 'outline' | 'ghost' | 'subtle' | 'dark';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const sizeClasses: Record<IconButtonSize, string> = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-9 w-9 rounded-xl',
  lg: 'h-10 w-10 rounded-xl',
};

const variantClasses: Record<IconButtonVariant, string> = {
  outline:
    'border border-border-subtle bg-white text-text-secondary hover:border-violet-400/50 hover:bg-violet-50 hover:text-violet-700',
  ghost:
    'border border-transparent bg-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary',
  subtle:
    'border border-transparent bg-surface-muted text-text-primary hover:bg-violet-100 hover:text-violet-700',
  dark:
    'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/12 hover:text-white',
};

export function IconButton({
  label,
  icon,
  variant = 'outline',
  size = 'md',
  type = 'button',
  className = '',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={[
        'br-focus-ring inline-flex shrink-0 items-center justify-center transition-all duration-150',
        'disabled:pointer-events-none disabled:opacity-50',
        sizeClasses[size],
        variantClasses[variant],
        className,
      ].join(' ')}
      {...props}
    >
      {icon}
    </button>
  );
}
