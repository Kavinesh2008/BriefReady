import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

export interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightAdornment?: ReactNode;
}

export function InputField({
  label,
  helperText,
  error,
  leftIcon,
  rightAdornment,
  id,
  className = '',
  ...props
}: InputFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const hasMessage = Boolean(error || helperText);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-text-primary">
          {label}
          {props.required && <span className="ml-0.5 text-missing-600">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 inline-flex text-text-secondary">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={hasMessage ? messageId : undefined}
          className={[
            'br-focus-ring h-10 w-full rounded-xl border bg-white text-sm text-text-primary transition-colors',
            'placeholder:text-text-secondary/75 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-75',
            leftIcon ? 'pl-10' : 'pl-3.5',
            rightAdornment ? 'pr-10' : 'pr-3.5',
            error
              ? 'border-missing-500 focus-visible:outline-missing-500'
              : 'border-border-subtle hover:border-border-strong focus:border-violet-600',
            className,
          ].join(' ')}
          {...props}
        />
        {rightAdornment && (
          <span className="absolute right-3 inline-flex items-center text-text-secondary">
            {rightAdornment}
          </span>
        )}
      </div>
      {hasMessage && (
        <p
          id={messageId}
          className={`text-xs ${error ? 'font-medium text-missing-600' : 'text-text-secondary'}`}
        >
          {error ?? helperText}
        </p>
      )}
    </div>
  );
}
