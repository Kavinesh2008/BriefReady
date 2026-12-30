import { ClipboardCheck, HelpCircle } from 'lucide-react';
import {
  EmptyState,
  PrimaryButton,
  SectionHeader,
  StatusBadge,
  type StatusBadgeVariant,
} from '@/components/ui';
import type {
  CoverageDecisionRecord,
  CoverageStatus,
  DecisionPriority,
} from '@/types/analysis';

export interface ProjectCoverageSectionProps {
  decisions: CoverageDecisionRecord[];
  checklistUsed?: string;
  isChecking: boolean;
  onCheckCoverage: () => void;
}

const COVERAGE_BADGE_MAP: Record<CoverageStatus, StatusBadgeVariant> = {
  Addressed: 'confirmed',
  Missing: 'missing',
  'Needs Review': 'unclear',
  'Not Applicable': 'neutral',
};

const PRIORITY_BADGE_MAP: Record<DecisionPriority, StatusBadgeVariant> = {
  High: 'missing',
  Medium: 'unclear',
  Low: 'neutral',
};

export function ProjectCoverageSection({
  decisions,
  checklistUsed,
  isChecking,
  onCheckCoverage,
}: ProjectCoverageSectionProps) {
  const total = decisions.length;
  const addressedCount = decisions.filter((d) => d.coverageStatus === 'Addressed').length;
  const missingCount = decisions.filter((d) => d.coverageStatus === 'Missing').length;
  const needsReviewCount = decisions.filter((d) => d.coverageStatus === 'Needs Review').length;

  return (
    <section className="br-card space-y-5 p-6">
      <SectionHeader
        as="h2"
        title="Project Coverage"
        description={
          checklistUsed
            ? `Evaluated using: ${checklistUsed}`
            : 'Check which critical project decisions are addressed, missing, or need review for this project category.'
        }
        actions={
          <PrimaryButton
            size="sm"
            onClick={onCheckCoverage}
            isLoading={isChecking}
            leftIcon={<ClipboardCheck className="h-4 w-4" />}
          >
            {total > 0 ? 'Re-Check Coverage' : 'Check Project Coverage'}
          </PrimaryButton>
        }
      />

      {total === 0 ? (
        <EmptyState
          compact
          icon={<ClipboardCheck className="h-5 w-5" aria-hidden="true" />}
          title="Project coverage has not been checked yet"
          description="Click Check Project Coverage to evaluate this request against its category-specific decision checklist."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-border-subtle bg-surface-base/70 p-3.5">
              <p className="text-[11px] font-semibold text-text-secondary">Decisions Evaluated</p>
              <p className="mt-1 text-2xl font-bold text-text-primary">{total}</p>
            </div>
            <div className="rounded-xl border border-confirmed-500/20 bg-confirmed-50 p-3.5">
              <p className="text-[11px] font-semibold text-confirmed-700">Addressed</p>
              <p className="mt-1 text-2xl font-bold text-confirmed-700">{addressedCount}</p>
            </div>
            <div className="rounded-xl border border-missing-500/20 bg-missing-50 p-3.5">
              <p className="text-[11px] font-semibold text-missing-700">Missing</p>
              <p className="mt-1 text-2xl font-bold text-missing-700">{missingCount}</p>
            </div>
            <div className="rounded-xl border border-unclear-500/20 bg-unclear-50 p-3.5">
              <p className="text-[11px] font-semibold text-unclear-700">Needs Review</p>
              <p className="mt-1 text-2xl font-bold text-unclear-700">{needsReviewCount}</p>
            </div>
          </div>

          <ul className="space-y-3">
            {decisions.map((decision) => (
              <li
                key={decision.decisionTitle}
                className="rounded-2xl border border-border-subtle bg-white p-4 transition-colors hover:border-border-strong"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    dot
                    variant={COVERAGE_BADGE_MAP[decision.coverageStatus]}
                    label={decision.coverageStatus}
                  />
                  <StatusBadge
                    variant={PRIORITY_BADGE_MAP[decision.priority]}
                    label={`${decision.priority} Priority`}
                  />
                  {!decision.isRequiredForProject && (
                    <StatusBadge variant="neutral" label="Optional" />
                  )}
                </div>

                <h3 className="mt-2.5 text-sm font-bold text-text-primary">
                  {decision.decisionTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {decision.reason}
                </p>

                {decision.coverageStatus !== 'Addressed' && decision.suggestedClarification && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/60 px-3 py-2 text-xs text-text-primary">
                    <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden="true" />
                    <div>
                      <span className="font-semibold text-violet-700">Suggested clarification:</span>{' '}
                      {decision.suggestedClarification}
                    </div>
                  </div>
                )}

                {decision.relatedRequirementIds.length > 0 && (
                  <p className="mt-2.5 text-[11px] text-text-secondary">
                    <strong className="font-semibold text-text-primary">Related requirements:</strong>{' '}
                    {decision.relatedRequirementIds.join(', ')}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
