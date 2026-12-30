import {
  ArrowLeft,
  Clock,
  FileText,
  FolderKanban,
  Quote,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '@/components/ui';
import { getAnalysisById } from '@/services/analysisService';
import { ApiClientError } from '@/services/apiClient';
import type { AnalysisRecord } from '@/types/analysis';
import type { ProjectRecord } from '@/types/project';

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AnalysisResultPage() {
  const { analysisId = '' } = useParams<{ analysisId: string }>();
  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState<AnalysisRecord | null>(null);
  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalysis = useCallback(async () => {
    if (!analysisId) {
      setError('Missing analysis ID.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await getAnalysisById(analysisId);
      setAnalysis(response.data.analysis);
      setProject(response.data.project);
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : 'Unable to load analysis details.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [analysisId]);

  useEffect(() => {
    void loadAnalysis();
  }, [loadAnalysis]);

  if (isLoading) {
    return (
      <div className="br-card py-12">
        <LoadingState
          size="lg"
          label="Loading extracted candidates..."
          description="Retrieving the preserved client request and candidate requirements."
        />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="space-y-4">
        <SecondaryButton
          size="sm"
          variant="ghost"
          onClick={() => navigate('/projects')}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to Projects
        </SecondaryButton>
        <ErrorState
          title="Could not load analysis"
          message={error ?? 'Analysis record was not found.'}
          onRetry={() => void loadAnalysis()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SecondaryButton
          size="sm"
          variant="ghost"
          onClick={() => navigate('/projects')}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to Projects
        </SecondaryButton>

        <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          Created {formatTimestamp(analysis.createdAt)}
        </span>
      </div>

      <SectionHeader
        as="h1"
        title={project ? project.name : 'Extracted Candidate Requirements'}
        description={
          project
            ? `${project.category} • Candidate extraction complete`
            : 'Candidate extraction complete'
        }
        actions={
          <StatusBadge
            dot
            variant="unclear"
            size="md"
            label="Verification Pending"
          />
        }
      />

      {/* Verification Pending Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-unclear-500/30 bg-unclear-50 px-5 py-4 text-sm text-unclear-700">
        <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-text-primary">
            Candidate requirements extracted — verification is pending
          </p>
          <p className="text-xs leading-relaxed text-text-secondary">
            All items below are unverified candidates linked to exact quotations from the stored
            original client request. None have been automatically marked as Confirmed, and tentative
            items remain flagged for review. Missing requirements and clarification questions will
            be generated in later stages.
          </p>
        </div>
      </div>

      {/* Preserved Original Client Request */}
      <section className="br-card p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="br-heading-card inline-flex items-center gap-2">
            <FileText className="h-4 w-4 text-violet-600" aria-hidden="true" />
            Original Client Request (Verbatim)
          </h2>
          <StatusBadge variant="neutral" label={`${analysis.originalRequest.length} chars`} />
        </div>
        <pre className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-border-subtle bg-surface-base p-4 font-sans text-sm leading-relaxed text-text-primary">
          {analysis.originalRequest}
        </pre>
      </section>

      {/* Extracted Candidate Requirements */}
      <section className="br-card space-y-5 p-6">
        <SectionHeader
          as="h2"
          title={`Extracted Candidate Requirements (${analysis.requirements.length})`}
          description="Every candidate includes an exact source quotation from the original text."
          actions={
            project ? (
              <SecondaryButton
                size="sm"
                variant="outline"
                onClick={() => navigate('/analysis/new')}
                leftIcon={<FolderKanban className="h-3.5 w-3.5" />}
              >
                New Analysis
              </SecondaryButton>
            ) : undefined
          }
        />

        {analysis.requirements.length === 0 ? (
          <EmptyState
            compact
            title="No candidate requirements detected"
            description="No extractable requirement candidates with exact source quotations were matched in this request."
          />
        ) : (
          <ul className="space-y-4">
            {analysis.requirements.map((req, index) => (
              <li
                key={`${req.category}-${req.title}-${index}`}
                className="rounded-2xl border border-border-subtle bg-white p-5 transition-colors hover:border-border-strong"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        variant={req.category === 'Tentative / Optional' ? 'unclear' : 'info'}
                        label={req.category}
                      />
                      <StatusBadge
                        dot
                        variant="unclear"
                        label={`${req.status} (Pending)`}
                      />
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold text-text-primary">{req.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                      {req.description}
                    </p>
                  </div>
                </div>

                {/* Exact Source Quotation */}
                <blockquote className="mt-4 flex items-start gap-2.5 rounded-xl border border-violet-200 bg-violet-50/60 px-3.5 py-2.5 text-xs text-text-primary">
                  <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="font-semibold text-violet-700">Source Quotation:</span>{' '}
                    <span className="italic">&ldquo;{req.sourceEvidence}&rdquo;</span>
                  </div>
                </blockquote>

                <p className="mt-2.5 text-[11px] text-text-secondary">
                  <strong className="font-semibold text-text-primary">Status note:</strong>{' '}
                  {req.verificationReason}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
