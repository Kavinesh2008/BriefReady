import {
  FileText,
  Quote,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  EmptyState,
  InputField,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  TextAreaField,
} from '@/components/ui';
import type { BriefStatus, ProjectBriefSections } from '@/types/analysis';

export interface ProjectBriefEditorProps {
  briefSections: ProjectBriefSections | null;
  briefVersion: number;
  briefStatus: BriefStatus;
  isGenerating: boolean;
  isSaving: boolean;
  onGenerate: () => void;
  onSave: (patch: Partial<ProjectBriefSections>) => Promise<void>;
}

export function ProjectBriefEditor({
  briefSections,
  briefVersion,
  briefStatus,
  isGenerating,
  isSaving,
  onGenerate,
  onSave,
}: ProjectBriefEditorProps) {
  const [draft, setDraft] = useState<ProjectBriefSections | null>(briefSections);
  const [isDirty, setIsDirty] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraft(briefSections);
    setIsDirty(false);
  }, [briefSections]);

  const updateDraft = (updater: (prev: ProjectBriefSections) => ProjectBriefSections) => {
    setDraft((prev) => (prev ? updater(prev) : prev));
    setIsDirty(true);
    setSaveMessage(null);
  };

  const handleSave = async () => {
    if (!draft) return;
    await onSave({
      projectOverview: draft.projectOverview,
      deliverables: draft.deliverables,
      responsibilities: draft.responsibilities,
      constraintsAndDependencies: draft.constraintsAndDependencies,
      acceptanceCriteria: draft.acceptanceCriteria,
      scopeNotes: draft.scopeNotes,
    });
    setIsDirty(false);
    setSaveMessage('Brief changes saved successfully.');
    window.setTimeout(() => setSaveMessage(null), 3000);
  };

  return (
    <section className="br-card space-y-6 p-6 sm:p-8">
      <SectionHeader
        as="h2"
        title="Project Brief"
        description="Structured, editable project brief built strictly from verified evidence and identified scope gaps."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {briefVersion > 0 && (
              <StatusBadge variant="neutral" label={`v${briefVersion} • ${briefStatus}`} />
            )}
            {isDirty && (
              <StatusBadge dot variant="unclear" label="Unsaved changes" />
            )}
            <SecondaryButton
              size="sm"
              onClick={onGenerate}
              isLoading={isGenerating}
              disabled={isSaving}
              leftIcon={
                briefSections ? (
                  <RefreshCw className="h-3.5 w-3.5" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )
              }
            >
              {briefSections ? 'Regenerate Brief' : 'Generate Brief'}
            </SecondaryButton>
            {briefSections && (
              <PrimaryButton
                size="sm"
                onClick={() => void handleSave()}
                isLoading={isSaving}
                disabled={!isDirty || isGenerating}
                leftIcon={<Save className="h-3.5 w-3.5" />}
              >
                Save Changes
              </PrimaryButton>
            )}
          </div>
        }
      />

      {saveMessage && (
        <div
          role="status"
          className="rounded-xl border border-confirmed-500/25 bg-confirmed-50 px-4 py-2.5 text-xs font-medium text-confirmed-700"
        >
          {saveMessage}
        </div>
      )}

      {!draft ? (
        <EmptyState
          compact
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
          title="No project brief generated yet"
          description="Click Generate Brief to compile a structured, evidence-faithful project brief with editable sections."
        />
      ) : (
        <div className="space-y-6">
          {/* A. Project Overview */}
          <div className="space-y-4 rounded-2xl border border-border-subtle bg-surface-base/40 p-5">
            <h3 className="br-heading-card">A. Project Overview</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                label="Project Name"
                value={draft.projectOverview.projectName}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    projectOverview: { ...prev.projectOverview, projectName: e.target.value },
                  }))
                }
              />
              <InputField
                label="Project Category"
                value={draft.projectOverview.projectCategory}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    projectOverview: { ...prev.projectOverview, projectCategory: e.target.value },
                  }))
                }
              />
            </div>
            <TextAreaField
              label="Project Summary"
              rows={2}
              value={draft.projectOverview.summary}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  projectOverview: { ...prev.projectOverview, summary: e.target.value },
                }))
              }
            />
            <InputField
              label="Project Objective"
              value={draft.projectOverview.objective}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  projectOverview: { ...prev.projectOverview, objective: e.target.value },
                }))
              }
            />
          </div>

          {/* B. Confirmed Scope (Read-only evidence preserved) */}
          <div className="space-y-3 rounded-2xl border border-confirmed-500/25 bg-confirmed-50/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="br-heading-card">B. Confirmed Scope</h3>
              <StatusBadge dot variant="confirmed" label={`${draft.confirmedScope.length} verified`} />
            </div>
            {draft.confirmedScope.length === 0 ? (
              <p className="text-xs text-text-secondary">To be confirmed</p>
            ) : (
              <ul className="space-y-2.5">
                {draft.confirmedScope.map((item, idx) => (
                  <li key={`${item.title}-${idx}`} className="rounded-xl border border-confirmed-500/20 bg-white p-3.5">
                    <p className="text-sm font-semibold text-text-primary">{item.title}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">{item.description}</p>
                    <p className="mt-2 inline-flex items-start gap-1.5 text-[11px] text-violet-700">
                      <Quote className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="italic">&ldquo;{item.sourceEvidence}&rdquo;</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* C. Unclear Requirements */}
          <div className="space-y-3 rounded-2xl border border-unclear-500/25 bg-unclear-50/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="br-heading-card">C. Unclear Requirements</h3>
              <StatusBadge dot variant="unclear" label={`${draft.unclearRequirements.length} needing review`} />
            </div>
            {draft.unclearRequirements.length === 0 ? (
              <p className="text-xs text-text-secondary">None identified.</p>
            ) : (
              <ul className="space-y-2.5">
                {draft.unclearRequirements.map((item, idx) => (
                  <li key={`${item.title}-${idx}`} className="rounded-xl border border-unclear-500/20 bg-white p-3.5">
                    <p className="text-sm font-semibold text-text-primary">{item.title}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">{item.explanation}</p>
                    {item.sourceEvidence && (
                      <p className="mt-1.5 text-[11px] italic text-violet-700">
                        Evidence: &ldquo;{item.sourceEvidence}&rdquo;
                      </p>
                    )}
                    {item.relatedQuestions.length > 0 && (
                      <p className="mt-1.5 text-[11px] text-text-secondary">
                        <strong className="font-semibold text-text-primary">Question:</strong>{' '}
                        {item.relatedQuestions.join(' | ')}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* D. Missing Decisions */}
          <div className="space-y-3 rounded-2xl border border-missing-500/25 bg-missing-50/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="br-heading-card">D. Missing Decisions</h3>
              <StatusBadge dot variant="missing" label={`${draft.missingDecisions.length} unanswered`} />
            </div>
            {draft.missingDecisions.length === 0 ? (
              <p className="text-xs text-text-secondary">None identified.</p>
            ) : (
              <ul className="space-y-2">
                {draft.missingDecisions.map((item, idx) => (
                  <li key={`${item.title}-${idx}`} className="rounded-xl border border-missing-500/20 bg-white p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-text-primary">{item.title}</p>
                      <StatusBadge
                        variant={item.priority === 'High' ? 'missing' : item.priority === 'Medium' ? 'unclear' : 'neutral'}
                        label={`${item.priority} Priority`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">{item.suggestedClarification}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* E. Deliverables (editable lines) */}
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-base/40 p-5">
            <h3 className="br-heading-card">E. Deliverables</h3>
            <TextAreaField
              label="Confirmed Deliverables (one per line)"
              rows={3}
              helperText="Do not add unconfirmed deliverables without client sign-off."
              value={draft.deliverables.join('\n')}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  deliverables: e.target.value.split('\n'),
                }))
              }
            />
          </div>

          {/* F. Responsibilities */}
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-base/40 p-5">
            <h3 className="br-heading-card">F. Responsibilities</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextAreaField
                label="Client Responsibilities"
                rows={3}
                value={draft.responsibilities.client}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    responsibilities: { ...prev.responsibilities, client: e.target.value },
                  }))
                }
              />
              <TextAreaField
                label="Developer Responsibilities"
                rows={3}
                value={draft.responsibilities.developer}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    responsibilities: { ...prev.responsibilities, developer: e.target.value },
                  }))
                }
              />
            </div>
          </div>

          {/* G. Constraints and Dependencies */}
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-base/40 p-5">
            <h3 className="br-heading-card">G. Constraints and Dependencies</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <TextAreaField
                label="Technical"
                rows={2}
                value={draft.constraintsAndDependencies.technical}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    constraintsAndDependencies: {
                      ...prev.constraintsAndDependencies,
                      technical: e.target.value,
                    },
                  }))
                }
              />
              <TextAreaField
                label="Timeline"
                rows={2}
                value={draft.constraintsAndDependencies.timeline}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    constraintsAndDependencies: {
                      ...prev.constraintsAndDependencies,
                      timeline: e.target.value,
                    },
                  }))
                }
              />
              <TextAreaField
                label="External Dependencies"
                rows={2}
                value={draft.constraintsAndDependencies.externalDependencies}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    constraintsAndDependencies: {
                      ...prev.constraintsAndDependencies,
                      externalDependencies: e.target.value,
                    },
                  }))
                }
              />
            </div>
          </div>

          {/* H. Clarification Checklist */}
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-base/40 p-5">
            <h3 className="br-heading-card">H. Clarification Checklist</h3>
            {draft.clarificationChecklist.length === 0 ? (
              <p className="text-xs text-text-secondary">To be confirmed</p>
            ) : (
              <ul className="space-y-2">
                {draft.clarificationChecklist.map((item, idx) => (
                  <li key={`${item.question}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-text-primary">{item.question}</span>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge
                        variant={item.priority === 'High' ? 'missing' : item.priority === 'Medium' ? 'unclear' : 'neutral'}
                        label={item.priority}
                      />
                      <StatusBadge
                        variant={item.status === 'Answered' ? 'confirmed' : item.status === 'Skipped' ? 'neutral' : 'info'}
                        label={item.status}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* I. Acceptance Criteria */}
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-base/40 p-5">
            <h3 className="br-heading-card">I. Acceptance Criteria</h3>
            <TextAreaField
              label="Project Completion & Sign-Off Criteria"
              rows={3}
              value={draft.acceptanceCriteria}
              onChange={(e) =>
                updateDraft((prev) => ({ ...prev, acceptanceCriteria: e.target.value }))
              }
            />
          </div>

          {/* J. Scope Notes */}
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-base/40 p-5">
            <h3 className="br-heading-card">J. Scope Notes</h3>
            <div className="space-y-2 text-xs text-text-secondary">
              <p>
                <strong className="font-semibold text-text-primary">Tentative Features:</strong>{' '}
                {draft.scopeNotes.tentativeFeatures.length > 0
                  ? draft.scopeNotes.tentativeFeatures.join(' • ')
                  : 'None.'}
              </p>
              <p>
                <strong className="font-semibold text-text-primary">Contradictions:</strong>{' '}
                {draft.scopeNotes.contradictions.length > 0
                  ? draft.scopeNotes.contradictions.join(' • ')
                  : 'None detected.'}
              </p>
            </div>
            <TextAreaField
              label="Assumptions Requiring Human Review"
              rows={2}
              value={draft.scopeNotes.assumptionsForReview}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  scopeNotes: {
                    ...prev.scopeNotes,
                    assumptionsForReview: e.target.value,
                  },
                }))
              }
            />
          </div>
        </div>
      )}
    </section>
  );
}
