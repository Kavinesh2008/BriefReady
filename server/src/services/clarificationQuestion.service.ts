import type {
  DecisionPriority,
  IAmbiguityRecord,
  IClarificationQuestion,
  ICoverageDecisionRecord,
  IRequirementRecord,
} from '../models/analysis.model';
import { evaluateProjectCoverage } from './projectCoverage.service';

const PRIORITY_RANK: Record<DecisionPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

function normalizeQuestionKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapDecisionToQuestion(
  decision: ICoverageDecisionRecord
): Omit<IClarificationQuestion, '_id' | 'createdAt'> | null {
  if (
    decision.coverageStatus === 'Addressed' ||
    decision.coverageStatus === 'Not Applicable'
  ) {
    return null;
  }

  const title = decision.decisionTitle.toLowerCase();

  // Tailor plain-English, single-decision questions for common decisions
  if (title.includes('deadline') || title.includes('delivery')) {
    return {
      question: 'What is your expected project completion date?',
      description: 'Clarify target launch date or milestone schedule.',
      priority: 'High',
      category: 'Timeline & Delivery',
      reason:
        'High priority because delivery commitments directly affect scheduling, scope trade-offs, and resource planning.',
      relatedRequirementIds: decision.relatedRequirementIds,
      relatedDecisionIds: [decision.decisionTitle],
      status: 'Pending',
    };
  }

  if (title.includes('online ordering')) {
    return {
      question:
        'Should online ordering be included in the initial release or considered for a future phase?',
      description: 'Clarify phase scope for tentative online ordering.',
      priority: 'High',
      category: 'Scope Boundary',
      reason:
        'High priority because online ordering adds payment, cart, and order-management complexity that significantly impacts scope and cost.',
      relatedRequirementIds: decision.relatedRequirementIds,
      relatedDecisionIds: [decision.decisionTitle],
      status: 'Pending',
    };
  }

  if (title.includes('required pages')) {
    return {
      question:
        'What pages and core functionality should be included in the final website?',
      description: 'Confirm complete page list and required functionality.',
      priority: 'High',
      category: 'Core Scope',
      reason:
        'High priority because the total set of pages and features defines the core deliverable scope.',
      relatedRequirementIds: decision.relatedRequirementIds,
      relatedDecisionIds: [decision.decisionTitle],
      status: 'Pending',
    };
  }

  if (title.includes('design preferences') || title.includes('branding')) {
    return {
      question: 'Do you have any preferred design styles or reference websites?',
      description: 'Replace subjective design terms with concrete references.',
      priority: 'Medium',
      category: 'Design & Branding',
      reason:
        'Medium priority because clear visual references prevent rework during design and review.',
      relatedRequirementIds: decision.relatedRequirementIds,
      relatedDecisionIds: [decision.decisionTitle],
      status: 'Pending',
    };
  }

  if (title.includes('copywriting') || title.includes('content')) {
    return {
      question:
        'Will you provide the website content, or should we prepare it?',
      description: 'Assign ownership for written copy and page text.',
      priority: 'Medium',
      category: 'Content Ownership',
      reason:
        'Medium priority because content ownership affects delivery dependencies and timelines.',
      relatedRequirementIds: decision.relatedRequirementIds,
      relatedDecisionIds: [decision.decisionTitle],
      status: 'Pending',
    };
  }

  if (title.includes('domain') || title.includes('hosting')) {
    return {
      question:
        'Will you provide the domain and hosting, or should we arrange them?',
      description: 'Clarify domain registration and hosting responsibility.',
      priority: 'Medium',
      category: 'Technical Ownership',
      reason:
        'Medium priority because hosting and domain ownership affect deployment setup and ongoing costs.',
      relatedRequirementIds: decision.relatedRequirementIds,
      relatedDecisionIds: [decision.decisionTitle],
      status: 'Pending',
    };
  }

  if (title.includes('acceptance criteria')) {
    return {
      question: 'What would you consider a successfully completed project?',
      description: 'Define clear sign-off and completion expectations.',
      priority: 'High',
      category: 'Acceptance Criteria',
      reason:
        'High priority because agreed acceptance criteria prevent scope disputes at project handover.',
      relatedRequirementIds: decision.relatedRequirementIds,
      relatedDecisionIds: [decision.decisionTitle],
      status: 'Pending',
    };
  }

  if (!decision.suggestedClarification) {
    return null;
  }

  const priority: DecisionPriority = decision.isRequiredForProject
    ? decision.priority
    : 'Low';

  const priorityExplanation =
    priority === 'High'
      ? 'High priority because it substantially affects scope, architecture, cost, or delivery.'
      : priority === 'Medium'
        ? 'Medium priority because it affects implementation details, ownership, or user experience.'
        : 'Low priority optional refinement that can be clarified after core scope decisions.';

  return {
    question: decision.suggestedClarification,
    description: decision.description,
    priority,
    category: decision.category,
    reason: `${priorityExplanation} ${decision.reason}`,
    relatedRequirementIds: decision.relatedRequirementIds,
    relatedDecisionIds: [decision.decisionTitle],
    status: 'Pending',
  };
}

/**
 * Generates prioritized, deduplicated clarification questions from existing analysis data.
 * Never asks about Addressed decisions or Confirmed requirements.
 * Preserves existing questions (including Answered/Skipped status) when re-run.
 */
export function generateClarificationQuestions(params: {
  projectCategory: string;
  originalRequest: string;
  requirements: IRequirementRecord[];
  ambiguities: IAmbiguityRecord[];
  coverageDecisions: ICoverageDecisionRecord[];
  existingQuestions: IClarificationQuestion[];
}): IClarificationQuestion[] {
  const {
    projectCategory,
    originalRequest,
    requirements,
    ambiguities,
    existingQuestions,
  } = params;

  // Reuse existing coverage engine if coverage hasn't been evaluated yet
  const coverageDecisions =
    params.coverageDecisions.length > 0
      ? params.coverageDecisions
      : evaluateProjectCoverage(
          projectCategory,
          originalRequest,
          requirements,
          ambiguities
        ).decisions;

  // Preserve existing questions so Answered/Skipped statuses and edits are never lost
  const merged: IClarificationQuestion[] = [...existingQuestions];
  const seenQuestionTexts = new Set(
    existingQuestions.map((q) => normalizeQuestionKey(q.question))
  );
  const seenDecisionIds = new Set(
    existingQuestions.flatMap((q) =>
      (q.relatedDecisionIds ?? []).map((id) => id.toLowerCase())
    )
  );
  const seenRequirementIds = new Set(
    existingQuestions.flatMap((q) =>
      (q.relatedRequirementIds ?? []).map((id) => id.toLowerCase())
    )
  );

  const tryAdd = (candidate: Omit<IClarificationQuestion, '_id' | 'createdAt'>): boolean => {
    const qKey = normalizeQuestionKey(candidate.question);
    if (!qKey || seenQuestionTexts.has(qKey)) return false;

    const decisionAlreadyCovered = candidate.relatedDecisionIds.some((id) =>
      seenDecisionIds.has(id.toLowerCase())
    );
    if (decisionAlreadyCovered) return false;

    seenQuestionTexts.add(qKey);
    for (const id of candidate.relatedDecisionIds) seenDecisionIds.add(id.toLowerCase());
    for (const id of candidate.relatedRequirementIds) seenRequirementIds.add(id.toLowerCase());

    merged.push({
      ...candidate,
      createdAt: new Date(),
    });
    return true;
  };

  // 1. Contradictory requirements always receive High priority
  for (const req of requirements) {
    if (req.hasContradiction || req.verificationStatus === 'Contradictory') {
      if (seenRequirementIds.has(req.title.toLowerCase())) continue;
      tryAdd({
        question: `Should "${req.title}" be included or excluded from the project scope?`,
        description: 'Resolve conflicting statements identified in the original request.',
        priority: 'High',
        category: 'Contradiction',
        reason: `High priority contradiction: ${req.verificationReason}`,
        relatedRequirementIds: [req.title],
        relatedDecisionIds: [],
        sourceEvidence: req.sourceEvidence || undefined,
        status: 'Pending',
      });
    }
  }

  // 2. Negated requirements needing scope confirmation
  for (const req of requirements) {
    if (
      req.containsNegation &&
      !req.hasContradiction &&
      req.verificationStatus !== 'Contradictory'
    ) {
      if (seenRequirementIds.has(req.title.toLowerCase())) continue;
      tryAdd({
        question: `Please confirm that "${req.title}" should be excluded from this project.`,
        description: 'Verify exclusion wording detected in the original request.',
        priority: 'Medium',
        category: 'Scope Exclusion',
        reason: `Medium priority: negative wording detected (${req.verificationReason})`,
        relatedRequirementIds: [req.title],
        relatedDecisionIds: [],
        sourceEvidence: req.sourceEvidence || undefined,
        status: 'Pending',
      });
    }
  }

  // 3. Unresolved decisions from the coverage engine (prioritizing High/Medium; capping Low)
  const decisionQuestions = coverageDecisions
    .map(mapDecisionToQuestion)
    .filter((item): item is Omit<IClarificationQuestion, '_id' | 'createdAt'> => item !== null)
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  let lowCount = merged.filter((q) => q.priority === 'Low').length;
  const maxLowQuestions = 2;

  for (const dq of decisionQuestions) {
    // Avoid overwhelming users with optional low-priority checklist items
    if (dq.priority === 'Low' && lowCount >= maxLowQuestions) {
      continue;
    }
    const added = tryAdd(dq);
    if (added && dq.priority === 'Low') {
      lowCount += 1;
    }
  }

  // Keep consistent High -> Medium -> Low ordering
  return merged.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
}
