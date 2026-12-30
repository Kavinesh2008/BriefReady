import type {
  IClarificationQuestion,
  ICoverageDecisionRecord,
  IProjectBriefSections,
  IRequirementRecord,
} from '../models/analysis.model';
import { ApiError } from '../utils/apiError';

const TBC = 'To be confirmed';

export interface GenerateBriefInput {
  projectName: string;
  projectCategory: string;
  projectDescription: string;
  originalRequest: string;
  requirements: IRequirementRecord[];
  coverageDecisions: ICoverageDecisionRecord[];
  clarificationQuestions: IClarificationQuestion[];
}

export function renderBriefMarkdown(sections: IProjectBriefSections): string {
  const lines: string[] = [];

  lines.push(`# ${sections.projectOverview.projectName} — Project Brief`);
  lines.push('');
  lines.push('## A. Project Overview');
  lines.push(`- **Project Name:** ${sections.projectOverview.projectName}`);
  lines.push(`- **Category:** ${sections.projectOverview.projectCategory}`);
  lines.push(`- **Summary:** ${sections.projectOverview.summary}`);
  lines.push(`- **Objective:** ${sections.projectOverview.objective}`);
  lines.push('');

  lines.push('## B. Confirmed Scope');
  if (sections.confirmedScope.length === 0) {
    lines.push(`- ${TBC}`);
  } else {
    for (const item of sections.confirmedScope) {
      lines.push(`- **${item.title}**: ${item.description} (Evidence: "${item.sourceEvidence}")`);
    }
  }
  lines.push('');

  lines.push('## C. Unclear Requirements');
  if (sections.unclearRequirements.length === 0) {
    lines.push('- None identified.');
  } else {
    for (const item of sections.unclearRequirements) {
      lines.push(`- **${item.title}**: ${item.explanation}`);
      if (item.sourceEvidence) {
        lines.push(`  - Evidence: "${item.sourceEvidence}"`);
      }
      if (item.relatedQuestions.length > 0) {
        lines.push(`  - Clarification: ${item.relatedQuestions.join(' | ')}`);
      }
    }
  }
  lines.push('');

  lines.push('## D. Missing Decisions');
  if (sections.missingDecisions.length === 0) {
    lines.push('- None identified.');
  } else {
    for (const item of sections.missingDecisions) {
      lines.push(`- **${item.title}** [${item.priority} Priority]: ${item.suggestedClarification}`);
    }
  }
  lines.push('');

  lines.push('## E. Deliverables');
  if (sections.deliverables.length === 0) {
    lines.push(`- ${TBC}`);
  } else {
    for (const d of sections.deliverables) {
      lines.push(`- ${d}`);
    }
  }
  lines.push('');

  lines.push('## F. Responsibilities');
  lines.push(`- **Client:** ${sections.responsibilities.client}`);
  lines.push(`- **Developer:** ${sections.responsibilities.developer}`);
  lines.push('');

  lines.push('## G. Constraints and Dependencies');
  lines.push(`- **Technical:** ${sections.constraintsAndDependencies.technical}`);
  lines.push(`- **Timeline:** ${sections.constraintsAndDependencies.timeline}`);
  lines.push(`- **External Dependencies:** ${sections.constraintsAndDependencies.externalDependencies}`);
  lines.push('');

  lines.push('## H. Clarification Checklist');
  if (sections.clarificationChecklist.length === 0) {
    lines.push(`- ${TBC}`);
  } else {
    for (const q of sections.clarificationChecklist) {
      lines.push(`- [${q.status}] (${q.priority}) ${q.question}`);
    }
  }
  lines.push('');

  lines.push('## I. Acceptance Criteria');
  lines.push(sections.acceptanceCriteria || TBC);
  lines.push('');

  lines.push('## J. Scope Notes');
  lines.push('**Tentative Features:**');
  if (sections.scopeNotes.tentativeFeatures.length === 0) {
    lines.push('- None.');
  } else {
    for (const t of sections.scopeNotes.tentativeFeatures) {
      lines.push(`- ${t}`);
    }
  }
  lines.push('**Contradictions:**');
  if (sections.scopeNotes.contradictions.length === 0) {
    lines.push('- None detected.');
  } else {
    for (const c of sections.scopeNotes.contradictions) {
      lines.push(`- ${c}`);
    }
  }
  lines.push(`**Assumptions Requiring Review:** ${sections.scopeNotes.assumptionsForReview}`);

  return lines.join('\n');
}

/**
 * Generates a structured, evidence-faithful project brief from existing analysis records.
 * Strict trust rules:
 * - Only verified Confirmed requirements appear in Confirmed Scope.
 * - Unclear requirements stay separate.
 * - Missing decisions never appear as confirmed requirements.
 * - Unknown values strictly use "To be confirmed".
 */
export function generateProjectBrief(input: GenerateBriefInput): {
  briefSections: IProjectBriefSections;
  generatedBrief: string;
} {
  const {
    projectName,
    projectCategory,
    projectDescription,
    originalRequest,
    requirements,
    coverageDecisions,
    clarificationQuestions,
  } = input;

  // Strict rule: ONLY Verified + Confirmed requirements with exact source evidence
  const confirmedReqs = requirements.filter(
    (req) =>
      req.status === 'Confirmed' &&
      req.verificationStatus === 'Verified' &&
      Boolean(req.sourceEvidence) &&
      originalRequest.includes(req.sourceEvidence)
  );

  const unclearReqs = requirements.filter((req) => req.status === 'Unclear');
  const missingReqs = requirements.filter((req) => req.status === 'Missing');

  // Deliverables: strictly from explicit confirmed deliverables/features
  const deliverables = Array.from(
    new Set(
      confirmedReqs
        .filter(
          (req) =>
            req.category === 'Deliverables' || req.category === 'Features & Functionality'
        )
        .map((req) => req.title)
    )
  );

  // Responsibilities
  const clientResps = confirmedReqs
    .filter((req) => req.category === 'Client Responsibilities')
    .map((req) => req.title);
  const devResps = confirmedReqs
    .filter((req) => req.category === 'Developer Responsibilities')
    .map((req) => req.title);

  // Technical & timeline constraints
  const techConstraints = confirmedReqs
    .filter((req) => req.category === 'Technical Constraints')
    .map((req) => `${req.title} ("${req.sourceEvidence}")`);

  const timelineItems = requirements
    .filter((req) => req.category === 'Dates & Deadlines')
    .map((req) =>
      req.status === 'Confirmed'
        ? `${req.title} ("${req.sourceEvidence}")`
        : `${req.title} — ${TBC}`
    );

  // Missing decisions from coverage engine (preferred) or classification Missing items
  const missingFromCoverage = coverageDecisions
    .filter((d) => d.coverageStatus === 'Missing')
    .map((d) => ({
      title: d.decisionTitle,
      priority: d.priority,
      suggestedClarification: d.suggestedClarification || TBC,
    }));

  const missingDecisions =
    missingFromCoverage.length > 0
      ? missingFromCoverage
      : missingReqs.map((req) => ({
          title: req.title,
          priority: 'High' as const,
          suggestedClarification: req.classificationReason || req.description || TBC,
        }));

  // Tentative features & contradictions
  const tentativeFeatures = requirements
    .filter((req) => req.isTentative || req.category === 'Tentative / Optional')
    .map((req) =>
      req.sourceEvidence ? `${req.title} (Evidence: "${req.sourceEvidence}")` : req.title
    );

  const contradictions = requirements
    .filter((req) => req.hasContradiction || req.verificationStatus === 'Contradictory')
    .map((req) => `${req.title}: ${req.verificationReason}`);

  const briefSections: IProjectBriefSections = {
    projectOverview: {
      projectName: projectName.trim() || TBC,
      projectCategory: projectCategory.trim() || 'General',
      summary:
        projectDescription.trim() ||
        `A ${(projectCategory || 'project').toLowerCase()} scope brief generated from the client's verbatim request for ${projectName}.`,
      objective: TBC,
    },
    confirmedScope: confirmedReqs.map((req) => ({
      title: req.title,
      description: req.description,
      sourceEvidence: req.sourceEvidence,
    })),
    unclearRequirements: unclearReqs.map((req) => {
      const relatedQuestions = clarificationQuestions
        .filter((q) => q.relatedRequirementIds.includes(req.title))
        .map((q) => q.question);
      return {
        title: req.title,
        explanation: req.classificationReason || req.verificationReason || req.description,
        sourceEvidence: req.sourceEvidence,
        relatedQuestions,
      };
    }),
    missingDecisions,
    deliverables,
    responsibilities: {
      client:
        clientResps.length > 0
          ? `${clientResps.join('; ')}. Other responsibilities: ${TBC}.`
          : TBC,
      developer: devResps.length > 0 ? `${devResps.join('; ')}. Other responsibilities: ${TBC}.` : TBC,
    },
    constraintsAndDependencies: {
      technical: techConstraints.length > 0 ? techConstraints.join('; ') : TBC,
      timeline: timelineItems.length > 0 ? timelineItems.join('; ') : TBC,
      externalDependencies:
        clientResps.length > 0
          ? `Depends on client-supplied items (${clientResps.join(', ')}). Other dependencies: ${TBC}.`
          : TBC,
    },
    clarificationChecklist: clarificationQuestions.map((q) => ({
      question: q.question,
      priority: q.priority,
      status: q.status,
    })),
    acceptanceCriteria: TBC,
    scopeNotes: {
      tentativeFeatures,
      contradictions,
      assumptionsForReview:
        tentativeFeatures.length > 0 || contradictions.length > 0 || missingDecisions.length > 0
          ? 'Tentative requests, contradictions, and missing decisions require explicit human confirmation before finalizing scope.'
          : TBC,
    },
  };

  return {
    briefSections,
    generatedBrief: renderBriefMarkdown(briefSections),
  };
}

function asTrimmedString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value.trim() : fallback;
}

/**
 * Safely merges user edits into the existing structured brief sections.
 * Never mutates the original client request, requirements, or verification records.
 */
export function applyBriefEdits(
  existing: IProjectBriefSections,
  patch: unknown
): IProjectBriefSections {
  if (typeof patch !== 'object' || patch === null) {
    throw new ApiError(400, 'Invalid brief sections payload.', 'VALIDATION_ERROR');
  }

  const p = patch as Record<string, unknown>;
  const next: IProjectBriefSections = JSON.parse(JSON.stringify(existing)) as IProjectBriefSections;

  if (typeof p.projectOverview === 'object' && p.projectOverview !== null) {
    const ov = p.projectOverview as Record<string, unknown>;
    next.projectOverview = {
      projectName: asTrimmedString(ov.projectName, next.projectOverview.projectName),
      projectCategory: asTrimmedString(ov.projectCategory, next.projectOverview.projectCategory),
      summary: asTrimmedString(ov.summary, next.projectOverview.summary),
      objective: asTrimmedString(ov.objective, next.projectOverview.objective),
    };
  }

  if (Array.isArray(p.deliverables)) {
    next.deliverables = p.deliverables
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (typeof p.responsibilities === 'object' && p.responsibilities !== null) {
    const r = p.responsibilities as Record<string, unknown>;
    next.responsibilities = {
      client: asTrimmedString(r.client, next.responsibilities.client),
      developer: asTrimmedString(r.developer, next.responsibilities.developer),
    };
  }

  if (
    typeof p.constraintsAndDependencies === 'object' &&
    p.constraintsAndDependencies !== null
  ) {
    const c = p.constraintsAndDependencies as Record<string, unknown>;
    next.constraintsAndDependencies = {
      technical: asTrimmedString(c.technical, next.constraintsAndDependencies.technical),
      timeline: asTrimmedString(c.timeline, next.constraintsAndDependencies.timeline),
      externalDependencies: asTrimmedString(
        c.externalDependencies,
        next.constraintsAndDependencies.externalDependencies
      ),
    };
  }

  if (typeof p.acceptanceCriteria === 'string') {
    next.acceptanceCriteria = p.acceptanceCriteria.trim() || TBC;
  }

  if (typeof p.scopeNotes === 'object' && p.scopeNotes !== null) {
    const sn = p.scopeNotes as Record<string, unknown>;
    next.scopeNotes = {
      tentativeFeatures: Array.isArray(sn.tentativeFeatures)
        ? sn.tentativeFeatures.filter((s): s is string => typeof s === 'string').map((s) => s.trim()).filter(Boolean)
        : next.scopeNotes.tentativeFeatures,
      contradictions: Array.isArray(sn.contradictions)
        ? sn.contradictions.filter((s): s is string => typeof s === 'string').map((s) => s.trim()).filter(Boolean)
        : next.scopeNotes.contradictions,
      assumptionsForReview: asTrimmedString(
        sn.assumptionsForReview,
        next.scopeNotes.assumptionsForReview
      ),
    };
  }

  return next;
}
