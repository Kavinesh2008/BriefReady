import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Layers,
  LayoutDashboard,
  MessageSquareQuote,
  Printer,
  Quote,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ClarificationQuestionsSection } from '@/components/analysis/ClarificationQuestionsSection';
import { OriginalRequestViewer } from '@/components/analysis/OriginalRequestViewer';
import { PrintableReport } from '@/components/analysis/PrintableReport';
import { ProjectBriefEditor } from '@/components/analysis/ProjectBriefEditor';
import { ProjectCoverageSection } from '@/components/analysis/ProjectCoverageSection';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  MetricCard,
  PrimaryButton,
  ProgressIndicator,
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
  RequirementStatus,
  VerificationStatus,
} from '@/types/analysis';
import type { ProjectRecord } from '@/types/project';
import { exportAnalysisReportPdf } from '@/utils/exportReportPdf';

type WorkspaceTab =
  | 'overview'
  | 'original'
  | 'requirements'
  | 'verification'
  | 'coverage'
  | 'questions'
  | 'brief';

const WORKSPACE_TABS: Array<{ id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'original', label: 'Original Request', icon: FileText },
  { id: 'requirements', label: 'Requirements', icon: Layers },
  { id: 'verification', label: 'Evidence Verification', icon: ShieldCheck },
  { id: 'coverage', label: 'Project Coverage', icon: ClipboardCheck },
  { id: 'questions', label: 'Clarification Questions', icon: MessageSquareQuote },
  { id: 'brief', label: 'Project Brief', icon: FileText },
];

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
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [reqFilter, setReqFilter] = useState<RequirementStatus | 'All'>('All');
  const [highlightQuote, setHighlightQuote] = useState<string | null>(null);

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
      setActionError(
        err instanceof ApiClientError ? err.message : 'Unable to verify evidence right now.'
      );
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
    } catch (err) {
      setActionError(
        err instanceof ApiClientError ? err.message : 'Unable to classify requirements right now.'
      );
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
      setActionError(
        err instanceof ApiClientError ? err.message : 'Unable to evaluate project coverage right now.'
      );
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
      setActionError(
        err instanceof ApiClientError ? err.message : 'Unable to generate questions right now.'
      );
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
      setActionError(
        err instanceof ApiClientError ? err.message : 'Unable to generate brief right now.'
      );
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
      setActionError(
        err instanceof ApiClientError ? err.message : 'Unable to save brief changes right now.'
      );
      throw err;
    } finally {
      setIsSavingBrief(false);
    }
  };

  const handleInspectInSource = (quote: string) => {
    setHighlightQuote(quote);
    setActiveTab('original');
  };

  if (isLoading) {
    return (
      <div className="br-card py-12">
        <LoadingState
          size="lg"
          label="Loading verification workspace..."
          description="Retrieving saved request, requirements, verification, coverage, questions, and brief."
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
          title="Could not load verification workspace"
          message={error ?? 'Analysis record was not found.'}
          onRetry={() => void loadAnalysis()}
        />
      </div>
    );
  }

  const confirmedItems = analysis.requirements.filter((r) => r.status === 'Confirmed');
  const unclearItems = analysis.requirements.filter((r) => r.status === 'Unclear');
  const missingItems = analysis.requirements.filter((r) => r.status === 'Missing');
  const candidateItems = analysis.requirements.filter((r) => r.status !== 'Missing');
  const verifiedChecks = candidateItems.filter((r) => r.verificationStatus !== undefined).length;
  const pendingQuestions = (analysis.clarificationQuestions ?? []).filter(
    (q) => q.status === 'Pending'
  ).length;

  const verificationProgress =
    candidateItems.length > 0 ? Math.round((verifiedChecks / candidateItems.length) * 100) : 0;

  const completedSteps = [
    analysis.requirements.length > 0,
    verifiedChecks > 0,
    Boolean(analysis.classifiedAt),
    (analysis.coverageDecisions ?? []).length > 0,
    (analysis.clarificationQuestions ?? []).length > 0,
    Boolean(analysis.briefSections),
  ].filter(Boolean).length;

  const filteredRequirements =
    reqFilter === 'All'
      ? analysis.requirements
      : analysis.requirements.filter((r) => r.status === reqFilter);

  return (
    <div className="print-container mx-auto max-w-6xl space-y-6">
      {/* Screen Workspace */}
      <div className="no-print space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SecondaryButton
            size="sm"
            variant="ghost"
            onClick={() => navigate('/projects')}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to Projects
          </SecondaryButton>

          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton
              size="sm"
              variant="outline"
              onClick={() => window.print()}
              leftIcon={<Printer className="h-3.5 w-3.5" />}
            >
              Print View
            </SecondaryButton>
            <PrimaryButton
              size="sm"
              onClick={() => exportAnalysisReportPdf(analysis, project)}
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              Export PDF
            </PrimaryButton>
          </div>
        </div>

        <SectionHeader
          as="h1"
          title={project ? project.name : 'Verification Workspace'}
          description={`${project?.category ?? 'General'} • Created ${formatTimestamp(analysis.createdAt)}`}
          actions={
            <StatusBadge
              dot
              size="md"
              variant={analysis.analysisStatus === 'Completed' ? 'confirmed' : 'unclear'}
              label={`Status: ${analysis.analysisStatus}`}
            />
          }
        />

        {actionError && (
          <ErrorState
            title="Action failed"
            message={actionError}
            onRetry={() => void loadAnalysis()}
          />
        )}

        {/* Workspace Tab Navigation */}
        <nav
          aria-label="Verification workspace sections"
          className="br-card flex gap-1.5 overflow-x-auto p-2"
        >
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'br-focus-ring inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all',
                  active
                    ? 'bg-gradient-to-r from-violet-600 to-violet-700 text-white shadow-sm shadow-violet-700/25'
                    : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary',
                ].join(' ')}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <MetricCard
                title="Extracted"
                value={candidateItems.length}
                subtitle="Candidate requirements"
              />
              <MetricCard
                title="Confirmed"
                badge={<StatusBadge dot variant="confirmed" label="Verified" />}
                value={confirmedItems.length}
                subtitle="Explicit & evidenced"
              />
              <MetricCard
                title="Unclear"
                badge={<StatusBadge dot variant="unclear" label="Review" />}
                value={unclearItems.length}
                subtitle="Ambiguous or tentative"
              />
              <MetricCard
                title="Missing"
                badge={<StatusBadge dot variant="missing" label="Gap" />}
                value={missingItems.length}
                subtitle="Unanswered decisions"
              />
              <MetricCard
                title="Pending Questions"
                badge={<StatusBadge variant="info" label="Client Qs" />}
                value={pendingQuestions}
                subtitle="Awaiting client reply"
              />
            </div>

            <div className="br-card space-y-5 p-6">
              <SectionHeader
                as="h2"
                title="Verification Workflow Progress"
                description={`${completedSteps} of 6 workspace stages completed using real saved database data.`}
              />
              <ProgressIndicator
                label="Candidate Evidence Verification"
                value={verificationProgress}
                variant={verificationProgress === 100 ? 'confirmed' : 'violet'}
              />
              <div className="flex flex-wrap gap-2.5 pt-2">
                <SecondaryButton
                  size="sm"
                  isLoading={isVerifying}
                  onClick={() => void handleVerifyEvidence()}
                  leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                >
                  {verifiedChecks > 0 ? 'Re-Verify Evidence' : 'Verify Evidence'}
                </SecondaryButton>
                <SecondaryButton
                  size="sm"
                  isLoading={isClassifying}
                  onClick={() => void handleClassifyRequirements()}
                  leftIcon={<Layers className="h-3.5 w-3.5" />}
                >
                  {analysis.classifiedAt ? 'Re-Classify' : 'Classify Requirements'}
                </SecondaryButton>
                <SecondaryButton
                  size="sm"
                  isLoading={isCheckingCoverage}
                  onClick={() => void handleCheckCoverage()}
                  leftIcon={<ClipboardCheck className="h-3.5 w-3.5" />}
                >
                  Check Coverage
                </SecondaryButton>
                <SecondaryButton
                  size="sm"
                  isLoading={isGeneratingQuestions}
                  onClick={() => void handleGenerateQuestions()}
                  leftIcon={<MessageSquareQuote className="h-3.5 w-3.5" />}
                >
                  Generate Questions
                </SecondaryButton>
                <PrimaryButton
                  size="sm"
                  isLoading={isGeneratingBrief}
                  onClick={() => {
                    void handleGenerateBrief();
                    setActiveTab('brief');
                  }}
                  leftIcon={<FileText className="h-3.5 w-3.5" />}
                >
                  {analysis.briefSections ? 'Open Project Brief' : 'Generate Project Brief'}
                </PrimaryButton>
              </div>
            </div>
          </div>
        )}

        {/* 2. ORIGINAL REQUEST TAB */}
        {activeTab === 'original' && (
          <OriginalRequestViewer
            originalRequest={analysis.originalRequest}
            highlightQuote={highlightQuote}
            onClearHighlight={() => setHighlightQuote(null)}
          />
        )}

        {/* 3. REQUIREMENTS TAB */}
        {activeTab === 'requirements' && (
          <section className="br-card space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionHeader
                as="h2"
                title={`Requirements (${filteredRequirements.length})`}
                description="Inspect classification, evidence quotations, verification status, and linked ambiguities."
              />
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Confirmed', 'Unclear', 'Missing'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setReqFilter(status)}
                    className={[
                      'br-focus-ring rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                      reqFilter === status
                        ? 'bg-violet-600 text-white'
                        : 'bg-surface-muted text-text-secondary hover:bg-violet-50 hover:text-violet-700',
                    ].join(' ')}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {filteredRequirements.length === 0 ? (
              <EmptyState compact title="No requirements in this filter" />
            ) : (
              <ul className="space-y-4">
                {filteredRequirements.map((req, index) => {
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
                      className="rounded-2xl border border-border-subtle bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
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
                        {req.sourceEvidence && (
                          <SecondaryButton
                            size="sm"
                            variant="ghost"
                            onClick={() => handleInspectInSource(req.sourceEvidence)}
                          >
                            Highlight in Source
                          </SecondaryButton>
                        )}
                      </div>

                      <h3 className="mt-2.5 text-sm font-bold text-text-primary">{req.title}</h3>
                      <p className="mt-1 text-xs text-text-secondary">{req.description}</p>

                      {req.sourceEvidence ? (
                        <blockquote className="mt-3 flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/60 px-3.5 py-2.5 text-xs">
                          <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden="true" />
                          <span className="italic">&ldquo;{req.sourceEvidence}&rdquo;</span>
                        </blockquote>
                      ) : (
                        <p className="mt-3 rounded-xl border border-dashed border-missing-500/30 bg-missing-50/60 px-3.5 py-2 text-[11px] font-medium text-missing-700">
                          No source quotation exists — unanswered project decision.
                        </p>
                      )}

                      {linkedAmbiguities.map((amb, i) => (
                        <div
                          key={i}
                          className="mt-2.5 flex items-start gap-2 rounded-xl border border-unclear-500/25 bg-unclear-50 px-3 py-2 text-xs text-unclear-700"
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            <strong>{amb.ambiguityType}:</strong> &ldquo;{amb.term}&rdquo; —{' '}
                            {amb.explanation}
                          </span>
                        </div>
                      ))}

                      <div className="mt-2.5 space-y-1 text-[11px] text-text-secondary">
                        {req.classificationReason && (
                          <p>
                            <strong className="text-text-primary">Classification:</strong>{' '}
                            {req.classificationReason}
                          </p>
                        )}
                        {req.verificationReason && (
                          <p>
                            <strong className="text-text-primary">Verification:</strong>{' '}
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
        )}

        {/* 4. EVIDENCE VERIFICATION TAB */}
        {activeTab === 'verification' && (
          <section className="br-card space-y-5 p-6">
            <SectionHeader
              as="h2"
              title="Evidence Verification"
              description="Automated source matching, meaning support, tentative, negation, and contradiction checks."
              actions={
                <PrimaryButton
                  size="sm"
                  isLoading={isVerifying}
                  onClick={() => void handleVerifyEvidence()}
                  leftIcon={<ShieldCheck className="h-4 w-4" />}
                >
                  {verifiedChecks > 0 ? 'Re-Verify Evidence' : 'Verify Evidence'}
                </PrimaryButton>
              }
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-confirmed-500/20 bg-confirmed-50 p-4">
                <p className="text-xs font-semibold text-confirmed-700">Verified</p>
                <p className="mt-1 text-2xl font-bold text-confirmed-700">
                  {candidateItems.filter((r) => r.verificationStatus === 'Verified').length}
                </p>
              </div>
              <div className="rounded-xl border border-unclear-500/20 bg-unclear-50 p-4">
                <p className="text-xs font-semibold text-unclear-700">Needs Review</p>
                <p className="mt-1 text-2xl font-bold text-unclear-700">
                  {candidateItems.filter((r) => r.verificationStatus === 'Needs Review').length}
                </p>
              </div>
              <div className="rounded-xl border border-missing-500/20 bg-missing-50 p-4">
                <p className="text-xs font-semibold text-missing-700">Unsupported</p>
                <p className="mt-1 text-2xl font-bold text-missing-700">
                  {candidateItems.filter((r) => r.verificationStatus === 'Unsupported').length}
                </p>
              </div>
              <div className="rounded-xl border border-missing-500/20 bg-missing-50 p-4">
                <p className="text-xs font-semibold text-missing-700">Contradictory</p>
                <p className="mt-1 text-2xl font-bold text-missing-700">
                  {candidateItems.filter((r) => r.verificationStatus === 'Contradictory').length}
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {candidateItems.map((req, idx) => {
                const meta = req.verificationStatus
                  ? getVerificationBadgeMeta(req.verificationStatus)
                  : null;
                const Icon = meta?.icon;
                return (
                  <li key={`${req.title}-${idx}`} className="rounded-xl border border-border-subtle p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-text-primary">{req.title}</p>
                      {meta && Icon ? (
                        <StatusBadge
                          variant={meta.variant}
                          icon={<Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                          label={meta.label}
                        />
                      ) : (
                        <StatusBadge variant="neutral" label="Not Verified" />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-text-secondary">{req.verificationReason}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* 5. PROJECT COVERAGE TAB */}
        {activeTab === 'coverage' && (
          <ProjectCoverageSection
            decisions={analysis.coverageDecisions ?? []}
            checklistUsed={analysis.coverageChecklistUsed}
            isChecking={isCheckingCoverage}
            onCheckCoverage={() => void handleCheckCoverage()}
          />
        )}

        {/* 6. CLARIFICATION QUESTIONS TAB */}
        {activeTab === 'questions' && (
          <ClarificationQuestionsSection
            questions={analysis.clarificationQuestions ?? []}
            isGenerating={isGeneratingQuestions}
            onGenerate={() => void handleGenerateQuestions()}
            onUpdateQuestion={handleUpdateQuestion}
          />
        )}

        {/* 7. PROJECT BRIEF TAB */}
        {activeTab === 'brief' && (
          <ProjectBriefEditor
            briefSections={analysis.briefSections ?? null}
            briefVersion={analysis.briefVersion ?? 0}
            briefStatus={analysis.briefStatus ?? 'Draft'}
            isGenerating={isGeneratingBrief}
            isSaving={isSavingBrief}
            onGenerate={() => void handleGenerateBrief()}
            onSave={handleSaveBrief}
          />
        )}
      </div>

      {/* Print-Friendly Report (visible only when printing) */}
      <PrintableReport analysis={analysis} project={project} />
    </div>
  );
}
