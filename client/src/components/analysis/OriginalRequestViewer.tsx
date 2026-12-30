import { Check, Copy, FileText, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { SecondaryButton, StatusBadge } from '@/components/ui';

export interface OriginalRequestViewerProps {
  originalRequest: string;
  highlightQuote?: string | null;
  onClearHighlight?: () => void;
}

function renderHighlightedText(text: string, quote: string | null | undefined): ReactNode {
  if (!quote || !text.includes(quote)) {
    return text;
  }

  const index = text.indexOf(quote);
  const before = text.slice(0, index);
  const match = text.slice(index, index + quote.length);
  const after = text.slice(index + quote.length);

  return (
    <>
      {before}
      <mark className="rounded bg-violet-200/80 px-1 py-0.5 font-semibold text-navy-950 ring-1 ring-violet-400/50">
        {match}
      </mark>
      {after}
    </>
  );
}

export function OriginalRequestViewer({
  originalRequest,
  highlightQuote,
  onClearHighlight,
}: OriginalRequestViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(originalRequest);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Silently ignore if clipboard API is unavailable
    }
  };

  return (
    <section className="br-card space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="br-heading-card inline-flex items-center gap-2">
            <FileText className="h-4 w-4 text-violet-600" aria-hidden="true" />
            Original Client Request (Verbatim Source Evidence)
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Stored exactly as submitted — wording, punctuation, capitalization, and line breaks are
            never modified.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge variant="neutral" label={`${originalRequest.length} chars`} />
          {highlightQuote && onClearHighlight && (
            <SecondaryButton
              size="sm"
              variant="subtle"
              onClick={onClearHighlight}
              leftIcon={<X className="h-3.5 w-3.5" />}
            >
              Clear Highlight
            </SecondaryButton>
          )}
          <SecondaryButton
            size="sm"
            variant="outline"
            onClick={() => void handleCopy()}
            leftIcon={
              copied ? (
                <Check className="h-3.5 w-3.5 text-confirmed-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )
            }
          >
            {copied ? 'Copied' : 'Copy Original'}
          </SecondaryButton>
        </div>
      </div>

      {highlightQuote && (
        <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-3.5 py-2 text-xs text-violet-700">
          Highlighting exact quotation: <strong className="italic">&ldquo;{highlightQuote}&rdquo;</strong>
        </div>
      )}

      <pre className="whitespace-pre-wrap break-words rounded-2xl border border-border-subtle bg-surface-base p-5 font-sans text-sm leading-7 text-text-primary">
        {renderHighlightedText(originalRequest, highlightQuote)}
      </pre>
    </section>
  );
}
