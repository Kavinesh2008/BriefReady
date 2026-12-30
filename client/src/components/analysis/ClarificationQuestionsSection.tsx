import {
  Check,
  CheckCircle2,
  Copy,
  MessageSquareQuote,
  Pencil,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import {
  EmptyState,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  TextAreaField,
  type StatusBadgeVariant,
} from '@/components/ui';
import type {
  ClarificationQuestion,
  DecisionPriority,
  QuestionStatus,
} from '@/types/analysis';

export interface ClarificationQuestionsSectionProps {
  questions: ClarificationQuestion[];
  isGenerating: boolean;
  onGenerate: () => void;
  onUpdateQuestion: (
    questionId: string,
    updates: { question?: string; status?: QuestionStatus }
  ) => Promise<void>;
}

const PRIORITY_ORDER: DecisionPriority[] = ['High', 'Medium', 'Low'];

const PRIORITY_BADGE_MAP: Record<DecisionPriority, StatusBadgeVariant> = {
  High: 'missing',
  Medium: 'unclear',
  Low: 'neutral',
};

const STATUS_BADGE_MAP: Record<QuestionStatus, StatusBadgeVariant> = {
  Pending: 'info',
  Answered: 'confirmed',
  Skipped: 'neutral',
};

export function ClarificationQuestionsSection({
  questions,
  isGenerating,
  onGenerate,
  onUpdateQuestion,
}: ClarificationQuestionsSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [editing, setEditing] = useState<ClarificationQuestion | null>(null);
  const [editedText, setEditedText] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const showSuccess = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => setFeedback(null), 2500);
  };

  const handleCopy = async (q: ClarificationQuestion) => {
    try {
      await navigator.clipboard.writeText(q.question);
      setCopiedId(q.id);
      showSuccess('Question copied to clipboard.');
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setFeedback('Could not copy automatically. Please copy the text manually.');
    }
  };

  const handleStatusChange = async (q: ClarificationQuestion, status: QuestionStatus) => {
    setBusyId(q.id);
    try {
      await onUpdateQuestion(q.id, { status });
      showSuccess(`Question marked as ${status}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenEdit = (q: ClarificationQuestion) => {
    setEditing(q);
    setEditedText(q.question);
    setEditError(null);
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    const trimmed = editedText.trim();
    if (trimmed.length < 5) {
      setEditError('Question must be at least 5 characters long.');
      return;
    }

    setIsSavingEdit(true);
    setEditError(null);
    try {
      await onUpdateQuestion(editing.id, { question: trimmed });
      setEditing(null);
      showSuccess('Question updated.');
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to update question.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <section className="br-card space-y-5 p-6">
      <SectionHeader
        as="h2"
        title={`Clarification Questions (${questions.length})`}
        description="Prioritized, plain-language questions to send to your client before development starts."
        actions={
          <PrimaryButton
            size="sm"
            onClick={onGenerate}
            isLoading={isGenerating}
            leftIcon={<Sparkles className="h-4 w-4" />}
          >
            {questions.length > 0 ? 'Refresh Questions' : 'Generate Questions'}
          </PrimaryButton>
        }
      />

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-confirmed-500/25 bg-confirmed-50 px-3.5 py-2 text-xs font-medium text-confirmed-700"
        >
          {feedback}
        </div>
      )}

      {questions.length === 0 ? (
        <EmptyState
          compact
          icon={<MessageSquareQuote className="h-5 w-5" aria-hidden="true" />}
          title="No clarification questions generated yet"
          description="Click Generate Questions to create prioritized client questions from unresolved requirements, ambiguities, contradictions, and missing decisions."
        />
      ) : (
        <div className="space-y-6">
          {PRIORITY_ORDER.map((priority) => {
            const group = questions.filter((q) => q.priority === priority);
            if (group.length === 0) return null;

            return (
              <div key={priority} className="space-y-3">
                <div className="flex items-center gap-2">
                  <StatusBadge
                    dot
                    variant={PRIORITY_BADGE_MAP[priority]}
                    size="md"
                    label={`${priority} Priority`}
                  />
                  <span className="text-xs font-medium text-text-secondary">
                    {group.length} {group.length === 1 ? 'question' : 'questions'}
                  </span>
                </div>

                <ul className="space-y-3">
                  {group.map((q) => {
                    const isBusy = busyId === q.id;
                    const linkedItems = [
                      ...q.relatedRequirementIds,
                      ...q.relatedDecisionIds,
                    ];

                    return (
                      <li
                        key={q.id || q.question}
                        className="rounded-2xl border border-border-subtle bg-white p-4 transition-colors hover:border-border-strong"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge variant={STATUS_BADGE_MAP[q.status]} label={q.status} />
                            <StatusBadge variant="neutral" label={q.category} />
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <SecondaryButton
                              size="sm"
                              variant="ghost"
                              disabled={isBusy}
                              onClick={() => void handleCopy(q)}
                              leftIcon={
                                copiedId === q.id ? (
                                  <Check className="h-3.5 w-3.5 text-confirmed-600" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )
                              }
                            >
                              {copiedId === q.id ? 'Copied' : 'Copy'}
                            </SecondaryButton>
                            <SecondaryButton
                              size="sm"
                              variant="ghost"
                              disabled={isBusy}
                              onClick={() => handleOpenEdit(q)}
                              leftIcon={<Pencil className="h-3.5 w-3.5" />}
                            >
                              Edit
                            </SecondaryButton>
                            {q.status !== 'Answered' && (
                              <SecondaryButton
                                size="sm"
                                variant="subtle"
                                isLoading={isBusy}
                                onClick={() => void handleStatusChange(q, 'Answered')}
                                leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                              >
                                Answered
                              </SecondaryButton>
                            )}
                            {q.status !== 'Skipped' && (
                              <SecondaryButton
                                size="sm"
                                variant="ghost"
                                disabled={isBusy}
                                onClick={() => void handleStatusChange(q, 'Skipped')}
                                leftIcon={<SkipForward className="h-3.5 w-3.5" />}
                              >
                                Skip
                              </SecondaryButton>
                            )}
                          </div>
                        </div>

                        <p className="mt-3 text-sm font-semibold text-text-primary">{q.question}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                          <strong className="font-semibold text-text-primary">Why ask:</strong>{' '}
                          {q.reason}
                        </p>

                        {linkedItems.length > 0 && (
                          <p className="mt-2 text-[11px] text-text-secondary">
                            <strong className="font-semibold text-text-primary">Related to:</strong>{' '}
                            {Array.from(new Set(linkedItems)).join(', ')}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Question Modal */}
      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Clarification Question"
        description="Refine the question wording before sending it to your client."
        size="md"
        footer={
          <>
            <SecondaryButton
              size="sm"
              onClick={() => setEditing(null)}
              disabled={isSavingEdit}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              size="sm"
              isLoading={isSavingEdit}
              onClick={() => void handleSaveEdit()}
            >
              Save Question
            </PrimaryButton>
          </>
        }
      >
        <TextAreaField
          label="Question Text"
          rows={4}
          maxLength={500}
          showCharCount
          value={editedText}
          onChange={(event) => setEditedText(event.target.value)}
          error={editError ?? undefined}
        />
      </Modal>
    </section>
  );
}
