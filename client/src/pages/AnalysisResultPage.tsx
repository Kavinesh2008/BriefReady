import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Quote,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ClarificationQuestionsSection } from '@/components/analysis/ClarificationQuestionsSection';
import { ProjectBriefEditor } from '@/components/analysis/ProjectBriefEditor';
import { ProjectCoverageSection } from '@/components/analysis/ProjectCoverageSection';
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
import {
  checkProjectCoverage,
  classifyAnalysisRequirements,
  generateClarificationQuestions,
  generateProjectBrief,
  getAnalysisById,
  updateAnalysisQuestion,
  updateProjectBrief,
  verifyAnalysisEvidence,
} from '@/services/analysisService';
import { ApiClientError } from '@/services/apiClient';
import type {
  AnalysisRecord,
  ProjectBriefSections,
  QuestionStatus,
  RequirementRecord,
  RequirementStatus,
  VerificationStatus,
} from '@/types/analysis';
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
  const [activeTab, setActiveTab] = useState<RequirementStatus>('Confirmed');

  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);
  const [isCheckingCoverage, setIsCheckingCoverage] = useState(false);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);
  const [isSavingBrief, setIsSavingBrief] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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
      if (response.data.analysis.confirmedCount === 0 && response.data.analysis.unclearCount > 0) {
        setActiveTab('Unclear');
      }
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
    setActionError(null);
    try {
      const response = await verifyAnalysisEvidence(analysisId);
      setAnalysis(response.data.analysis);
      if (response.data.project) setProject(response.data.project);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to run evidence verification right now.';
      setActionError(message);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleClassifyRequirements = async () => {
    if (!analysisId) return;
    setIsClassifying(true);
    setActionError(null);
    try {
      const response = await classifyAnalysisRequirements(analysisId);
      setAnalysis(response.data.analysis);
      if (response.data.project) setProject(response.data.project);
      if (response.data.analysis.confirmedCount > 0) {
        setActiveTab('Confirmed');
      } else if (response.data.analysis.unclearCount > 0) {
        setActiveTab('Unclear');
      } else {
        setActiveTab('Missing');
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to classify requirements right now.';
      setActionError(message);
    } finally {
      setIsClassifying(false);
    }
  };

  const handleCheckCoverage = async () => {
    if (!analysisId) return;
    setIsCheckingCoverage(true);
    setActionError(null);
    try {
      const response = await checkProjectCoverage(analysisId);
      setAnalysis(response.data.analysis);
      if (response.data.project) setProject(response.data.project);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to evaluate project coverage right now.';
      setActionError(message);
    } finally {
      setIsCheckingCoverage(false);
    }
  };

  const handleGenerateQuestions = async () => {
    if (!analysisId) return;
    setIsGeneratingQuestions(true);
    setActionError(null);
    try {
      const response = await generateClarificationQuestions(analysisId);
      setAnalysis(response.data.analysis);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to generate clarification questions right now.';
      setActionError(message);
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleUpdateQuestion = async (
    questionId: string,
    updates: { question?: string; status?: QuestionStatus }
  ) => {
    if (!analysisId) return;
    const response = await updateAnalysisQuestion(analysisId, questionId, updates);
    setAnalysis(response.data.analysis);
  };

  const handleGenerateBrief = async () => {
    if (!analysisId) return;
    setIsGeneratingBrief(true);
    setActionError(null);
    try {
      const response = await generateProjectBrief(analysisId);
      setAnalysis(response.data.analysis);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to generate project brief right now.';
      setActionError(message);
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const handleSaveBrief = async (patch: Partial<ProjectBriefSections>) => {
    if (!analysisId) return;
    setIsSavingBrief(true);
    setActionError(null);
    try {
      const response = await updateProjectBrief(analysisId, patch);
      setAnalysis(response.data.analysis);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to save brief changes right now.';
      setActionError(message);
      throw err;
    } finally {
      setIsSavingBrief(false);
    }
  };

  if (isLoading) {
    return (
      <div className="br-card py-12">
        <LoadingState
          size="lg"
          label="Loading analysis..."
          description="Retrieving the preserved client request, verification, and classification results."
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
  const isClassified = Boolean(analysis.classifiedAt);

  const confirmedItems = analysis.requirements.filter((r) => r.status === 'Confirmed');
  const unclearItems = analysis.requirements.filter((r) => r.status === 'Unclear');
  const missingItems = analysis.requirements.filter((r) => r.status === 'Missing');

  const tabItems: Array<{
    key: RequirementStatus;
    label: string;
    count: number;
    items: RequirementRecord[];
    tone: string;
    emptyTitle: string;
    emptyDesc: string;
  }> = [
    {
      key: 'Confirmed',
      label: 'Confirmed Requirements',
      count: confirmedItems.length,
      items: confirmedItems,
      tone: 'border-confirmed-500 bg-confirmed-50 text-confirmed-700',
      emptyTitle: 'No confirmed requirements yet',
      emptyDesc:
        'Click Classify Requirements after verifying evidence to promote clear, explicit client requests to Confirmed.',
    },
    {
      key: 'Unclear',
      label: 'Unclear Requirements',
      count: unclearItems.length,
      items: unclearItems,
      tone: 'border-unclear-500 bg-unclear-50 text-unclear-700',
      emptyTitle: 'No unclear requirements',
      emptyDesc: 'No tentative, ambiguous, contradictory, or unsupported items remain.',
    },
    {
      key: 'Missing',
      label: 'Missing Decisions',
      count: missingItems.length,
      items: missingItems,
      tone: 'border-missing-500 bg-missing-50 text-missing-700',
      emptyTitle: 'No missing decisions flagged',
      emptyDesc:
        'Run Classify Requirements to identify necessary project decisions absent from the client request.',
    },
  ];

  const currentTab = tabItems.find((t) => t.key === activeTab) ?? tabItems[0];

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
          {analysis.classifiedAt && ` • Classified ${formatTimestamp(analysis.classifiedAt)}`}
        </span>
      </div>

      <SectionHeader
        as="h1"
        title={project ? project.name : 'Analysis Results'}
        description={
          project
            ? `${project.category} • Evidence verification & three-status classification`
            : 'Evidence verification & three-status classification'
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <SecondaryButton
              onClick={() => void handleVerifyEvidence()}
              isLoading={isVerifying}
              disabled={analysis.requirements.length === 0 || isClassifying}
              leftIcon={<ShieldCheck className="h-4 w-4" />}
            >
              {hasVerificationResults ? 'Re-Verify Evidence' : 'Verify Evidence'}
            </SecondaryButton>
            <PrimaryButton
              onClick={() => void handleClassifyRequirements()}
              isLoading={isClassifying}
              disabled={isVerifying}
              leftIcon={<Layers className="h-4 w-4" />}
            >
              {isClassified ? 'Re-Classify' : 'Classify Requirements'}
            </PrimaryButton>
          </div>
        }
      />

      {actionError && (
        <ErrorState
          title="Action failed"
          message={actionError}
          onRetry={() => void loadAnalysis()}
        />
      )}

      {/* Three-Status Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="br-card border-l-4 border-l-confirmed-500 p-5">
          <StatusBadge
            dot
            variant="confirmed"
            label="Total Confirmed"
          />
          <p className="mt-3 text-3xl font-bold text-text-primary">{confirmedItems.length}</p>
          <p className="mt-1 text-xs text-text-secondary">Explicit &amp; evidence-verified</p>
        </div>

        <div className="br-card border-l-4 border-l-unclear-500 p-5">
          <StatusBadge
            dot
            variant="unclear"
            label="Total Unclear"
          />
          <p className="mt-3 text-3xl font-bold text-text-primary">{unclearItems.length}</p>
          <p className="mt-1 text-xs text-text-secondary">
            Ambiguous, tentative, negated, or contradictory
          </p>
        </div>

        <div className="br-card border-l-4 border-l-missing-500 p-5">
          <StatusBadge
            dot
            variant="missing"
            label="Total Missing"
          />
          <p className="mt-3 text-3xl font-bold text-text-primary">{missingItems.length}</p>
          <p className="mt-1 text-xs text-text-secondary">
            Unanswered project decisions (no source quote)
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

      {/* Three-Tab Classification View */}
      <section className="br-card space-y-5 p-6">
        <div
          role="tablist"
          aria-label="Requirement classification tabs"
          className="flex flex-wrap gap-2 border-b border-border-subtle pb-4"
        >
          {tabItems.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={[
                  'br-focus-ring inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-all',
                  active
                    ? tab.tone
                    : 'border-border-subtle bg-surface-base/70 text-text-secondary hover:border-border-strong hover:text-text-primary',
                ].join(' ')}
              >
                <span>{tab.label}</span>
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-text-primary">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {currentTab.items.length === 0 ? (
          <EmptyState
            compact
            title={currentTab.emptyTitle}
            description={currentTab.emptyDesc}
          />
        ) : (
          <ul className="space-y-4">
            {currentTab.items.map((req, index) => {
              const verificationMeta = req.verificationStatus
                ? getVerificationBadgeMeta(req.verificationStatus)
                : null;
              const VerificationIcon = verificationMeta?.icon;
              const linkedAmbiguities = (analysis.ambiguities ?? []).filter(
                (amb) => amb.relatedRequirementId === req.title
              );

              return (
                <li
                  key={`${req.status}-${req.title}-${index}`}
                  className="rounded-2xl border border-border-subtle bg-white p-5 transition-colors hover:border-border-strong"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      dot
                      variant={
                        req.status === 'Confirmed'
                          ? 'confirmed'
                          : req.status === 'Missing'
                            ? 'missing'
                            : 'unclear'
                      }
                      label={req.status}
                    />
                    <StatusBadge variant="neutral" label={req.category} />
                    {verificationMeta && VerificationIcon && (
                      <StatusBadge
                        variant={verificationMeta.variant}
                        icon={<VerificationIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                        label={`Evidence: ${verificationMeta.label}`}
                      />
                    )}
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold text-text-primary">{req.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {req.description}
                  </p>

                  {/* Source Quotation (only when genuinely available; never for Missing) */}
                  {req.sourceEvidence ? (
                    <blockquote className="mt-4 flex items-start gap-2.5 rounded-xl border border-violet-200 bg-violet-50/60 px-3.5 py-2.5 text-xs text-text-primary">
                      <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden="true" />
                      <div className="min-w-0">
                        <span className="font-semibold text-violet-700">Source Quotation:</span>{' '}
                        <span className="italic">&ldquo;{req.sourceEvidence}&rdquo;</span>
                      </div>
                    </blockquote>
                  ) : (
                    <p className="mt-3 rounded-xl border border-dashed border-missing-500/30 bg-missing-50/60 px-3.5 py-2 text-[11px] font-medium text-missing-700">
                      No source quotation exists — this is an unanswered project decision, not a
                      statement made by the client.
                    </p>
                  )}

                  {/* Linked Ambiguities (Unclear items) */}
                  {req.status === 'Unclear' && linkedAmbiguities.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {linkedAmbiguities.map((amb, ambIdx) => (
                        <div
                          key={`${amb.term}-${ambIdx}`}
                          className="flex items-start gap-2 rounded-xl border border-unclear-500/25 bg-unclear-50 px-3.5 py-2.5 text-xs text-unclear-700"
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <div>
                            <strong className="font-semibold">
                              Ambiguity ({amb.ambiguityType}): &ldquo;{amb.term}&rdquo;
                            </strong>
                            <p className="mt-0.5 text-[11px] text-text-secondary">
                              {amb.explanation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Classification & Verification Explanations */}
                  <div className="mt-3 space-y-1 text-[11px] leading-relaxed text-text-secondary">
                    {req.classificationReason && (
                      <p>
                        <strong className="font-semibold text-text-primary">
                          Classification reason:
                        </strong>{' '}
                        {req.classificationReason}
                      </p>
                    )}
                    {req.verificationReason && (
                      <p>
                        <strong className="font-semibold text-text-primary">
                          Verification note:
                        </strong>{' '}
                        {req.verificationReason}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Context-Aware Project Coverage Section */}
      <ProjectCoverageSection
        decisions={analysis.coverageDecisions ?? []}
        checklistUsed={analysis.coverageChecklistUsed}
        isChecking={isCheckingCoverage}
        onCheckCoverage={() => void handleCheckCoverage()}
      />

      {/* Prioritized Clarification Questions Section */}
      <ClarificationQuestionsSection
        questions={analysis.clarificationQuestions ?? []}
        isGenerating={isGeneratingQuestions}
        onGenerate={() => void handleGenerateQuestions()}
        onUpdateQuestion={handleUpdateQuestion}
      />

      {/* Editable Project Brief Workspace */}
      <ProjectBriefEditor
        briefSections={analysis.briefSections ?? null}
        briefVersion={analysis.briefVersion ?? 0}
        briefStatus={analysis.briefStatus ?? 'Draft'}
        isGenerating={isGeneratingBrief}
        isSaving={isSavingBrief}
        onGenerate={() => void handleGenerateBrief()}
        onSave={handleSaveBrief}
      />
    </div>
  );
}
