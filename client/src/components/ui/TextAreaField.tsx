import { useId, type TextareaHTMLAttributes } from 'react';

export interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  showCharCount?: boolean;
}

export function TextAreaField({
  label,
  helperText,
  error,
  showCharCount = false,
  maxLength,
  value,
  id,
  rows = 5,
  className = '',
  ...props
}: TextAreaFieldProps) {
  const generatedId = useId();
  const textAreaId = id ?? generatedId;
  const messageId = `${textAreaId}-message`;
  const hasMessage = Boolean(error || helperText);
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className="w-full space-y-1.5">
      {(label || (showCharCount && maxLength)) && (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label htmlFor={textAreaId} className="block text-xs font-semibold text-text-primary">
              {label}
              {props.required && <span className="ml-0.5 text-missing-600">*</span>}
            </label>
          ) : (
            <span />
          )}
          {showCharCount && maxLength !== undefined && (
            <span className="text-xs font-medium text-text-secondary">
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
      )}

      <textarea
        id={textAreaId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={hasMessage ? messageId : undefined}
        className={[
          'br-focus-ring w-full resize-y rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-text-primary transition-colors',
          'placeholder:text-text-secondary/75 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-75',
          error
            ? 'border-missing-500 focus-visible:outline-missing-500'
            : 'border-border-subtle hover:border-border-strong focus:border-violet-600',
          className,
        ].join(' ')}
        {...props}
      />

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
