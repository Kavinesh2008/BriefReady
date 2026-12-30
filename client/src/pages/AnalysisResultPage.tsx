import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Quote,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  type StatusBadgeVariant,
} from '@/components/ui';
import { getAnalysisById, verifyAnalysisEvidence } from '@/services/analysisService';
import { ApiClientError } from '@/services/apiClient';
import type { AnalysisRecord, VerificationStatus } from '@/types/analysis';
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

function getVerificationBadgeMeta(status: VerificationStatus): {
  variant: StatusBadgeVariant;
  icon: typeof CheckCircle2;
  label: string;
} {
  switch (status) {
    case 'Verified':
      return { variant: 'confirmed', icon: CheckCircle2, label: 'Verified' };
    case 'Needs Review':
      return { variant: 'unclear', icon: Clock, label: 'Needs Review' };
    case 'Unsupported':
      return { variant: 'missing', icon: XCircle, label: 'Unsupported' };
    case 'Contradictory':
      return { variant: 'missing', icon: AlertTriangle, label: 'Contradictory' };
  }
}

export function AnalysisResultPage() {
  const { analysisId = '' } = useParams<{ analysisId: string }>();
  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState<AnalysisRecord | null>(null);
  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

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

  const handleVerifyEvidence = async () => {
    if (!analysisId) return;
    setIsVerifying(true);
    setVerifyError(null);
    try {
      const response = await verifyAnalysisEvidence(analysisId);
      setAnalysis(response.data.analysis);
      if (response.data.project) {
        setProject(response.data.project);
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to run evidence verification right now.';
      setVerifyError(message);
    } finally {
      setIsVerifying(false);
    }
  };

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

  const hasVerificationResults = analysis.requirements.some(
    (req) => req.verificationStatus !== undefined
  );

  const verificationCounts = analysis.requirements.reduce(
    (acc, req) => {
      if (req.verificationStatus === 'Verified') acc.verified += 1;
      if (req.verificationStatus === 'Needs Review') acc.needsReview += 1;
      if (req.verificationStatus === 'Unsupported') acc.unsupported += 1;
      if (req.verificationStatus === 'Contradictory') acc.contradictory += 1;
      return acc;
    },
    { verified: 0, needsReview: 0, unsupported: 0, contradictory: 0 }
  );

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
            ? `${project.category} • Evidence verification & candidate review`
            : 'Evidence verification & candidate review'
        }
        actions={
          <PrimaryButton
            onClick={() => void handleVerifyEvidence()}
            isLoading={isVerifying}
            disabled={analysis.requirements.length === 0}
            leftIcon={<ShieldCheck className="h-4 w-4" />}
          >
            {hasVerificationResults ? 'Re-Verify Evidence' : 'Verify Evidence'}
          </PrimaryButton>
        }
      />

      {verifyError && (
        <ErrorState
          title="Verification failed"
          message={verifyError}
          onRetry={() => void handleVerifyEvidence()}
        />
      )}

      {/* Summary Banner */}
      {hasVerificationResults ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="br-card p-4">
            <StatusBadge
              variant="confirmed"
              icon={<CheckCircle2 className="h-3.5 w-3.5" />}
              label="Verified"
            />
            <p className="mt-2.5 text-2xl font-bold text-text-primary">
              {verificationCounts.verified}
            </p>
          </div>
          <div className="br-card p-4">
            <StatusBadge
              variant="unclear"
              icon={<Clock className="h-3.5 w-3.5" />}
              label="Needs Review"
            />
            <p className="mt-2.5 text-2xl font-bold text-text-primary">
              {verificationCounts.needsReview}
            </p>
          </div>
          <div className="br-card p-4">
            <StatusBadge
              variant="missing"
              icon={<XCircle className="h-3.5 w-3.5" />}
              label="Unsupported"
            />
            <p className="mt-2.5 text-2xl font-bold text-text-primary">
              {verificationCounts.unsupported}
            </p>
          </div>
          <div className="br-card p-4">
            <StatusBadge
              variant="missing"
              icon={<AlertTriangle className="h-3.5 w-3.5" />}
              label="Contradictory"
            />
            <p className="mt-2.5 text-2xl font-bold text-text-primary">
              {verificationCounts.contradictory}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-unclear-500/30 bg-unclear-50 px-5 py-4 text-sm text-unclear-700">
          <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-text-primary">
              Candidate requirements extracted — verification is pending
            </p>
            <p className="text-xs leading-relaxed text-text-secondary">
              Click <strong>Verify Evidence</strong> to run exact source matching, meaning support,
              tentative wording, negation, and contradiction checks against the stored client
              request.
            </p>
          </div>
        </div>
      )}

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

      {/* Extracted Candidate Requirements & Verification Details */}
      <section className="br-card space-y-5 p-6">
        <SectionHeader
          as="h2"
          title={`Candidate Requirements (${analysis.requirements.length})`}
          description="Verification status is kept strictly separate from requirement classification."
        />

        {analysis.requirements.length === 0 ? (
          <EmptyState
            compact
            title="No candidate requirements detected"
            description="No extractable requirement candidates with exact source quotations were matched in this request."
          />
        ) : (
          <ul className="space-y-4">
            {analysis.requirements.map((req, index) => {
              const verificationMeta = req.verificationStatus
                ? getVerificationBadgeMeta(req.verificationStatus)
                : null;
              const VerificationIcon = verificationMeta?.icon;

              return (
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
                        {verificationMeta && VerificationIcon ? (
                          <StatusBadge
                            variant={verificationMeta.variant}
                            icon={<VerificationIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                            label={verificationMeta.label}
                          />
                        ) : (
                          <StatusBadge
                            dot
                            variant="neutral"
                            label="Not Verified Yet"
                          />
                        )}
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

                  {/* Check flags */}
                  {req.verificationStatus && (
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                      <StatusBadge
                        variant={req.isEvidenceValid ? 'confirmed' : 'missing'}
                        label={`Evidence: ${req.isEvidenceValid ? 'Exact Match' : 'Missing/Invalid'}`}
                      />
                      <StatusBadge
                        variant={req.isMeaningSupported ? 'confirmed' : 'missing'}
                        label={`Meaning: ${req.isMeaningSupported ? 'Supported' : 'Unsupported'}`}
                      />
                      {req.isTentative && (
                        <StatusBadge variant="unclear" label="Tentative Wording" />
                      )}
                      {req.containsNegation && (
                        <StatusBadge variant="missing" label="Contains Negation" />
                      )}
                      {req.hasContradiction && (
                        <StatusBadge
                          variant="missing"
                          icon={<AlertTriangle className="h-3 w-3" aria-hidden="true" />}
                          label="Contradiction Detected"
                        />
                      )}
                    </div>
                  )}

                  <p className="mt-2.5 text-[11px] leading-relaxed text-text-secondary">
                    <strong className="font-semibold text-text-primary">Verification explanation:</strong>{' '}
                    {req.verificationReason}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
