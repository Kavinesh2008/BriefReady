import type { IAmbiguityRecord, IRequirementRecord } from '../models/analysis.model';
import { detectAmbiguities } from './ambiguityDetection.service';
import { verifyRequirementEvidence } from './evidenceVerification.service';

export interface ClassificationResult {
  requirements: IRequirementRecord[];
  ambiguities: IAmbiguityRecord[];
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  classifiedAt: Date;
}

interface MissingDecisionRule {
  title: string;
  description: string;
  category: string;
  presentPattern: RegExp;
  reason: string;
}

const MISSING_DECISION_RULES: MissingDecisionRule[] = [
  {
    title: 'Additional page requirements',
    description:
      'Clarify whether additional standard pages (such as About, Location/Hours, Pricing, Privacy Policy, or FAQ) are needed beyond those explicitly mentioned.',
    category: 'Missing Decision',
    presentPattern: /\b(?:about\s+page|faq|privacy\s+policy|terms\s+of\s+service|all\s+pages|sitemap|only\s+those\s+pages|no\s+other\s+pages)\b/i,
    reason: 'No explicit decision found on whether additional supporting pages are required in scope.',
  },
  {
    title: 'Website content and copywriting responsibility',
    description:
      'Confirm who will write and supply the final text copy (headlines, descriptions, product/menu text, and legal text).',
    category: 'Missing Decision',
    presentPattern: /\b(?:copywriting|website\s+copy|text\s+content|i(?:'ll| will)\s+(?:write|provide)\s+(?:the\s+)?(?:copy|text|content)|we(?:'ll| will)\s+(?:write|provide)\s+(?:the\s+)?(?:copy|text|content))\b/i,
    reason: 'The request does not state who is responsible for producing written website content and copywriting.',
  },
  {
    title: 'Domain and hosting responsibility',
    description:
      'Specify who owns, purchases, configures, and maintains the domain name, SSL, and hosting environment.',
    category: 'Missing Decision',
    presentPattern: /\b(?:domain|hosting|host\s+it|vercel|netlify|aws|azure|godaddy|namecheap|cloudflare|server\s+setup)\b/i,
    reason: 'No domain registration or hosting ownership decision is mentioned in the original request.',
  },
  {
    title: 'Project acceptance criteria',
    description:
      'Define the concrete criteria or sign-off checklist that will determine when the delivered project is complete and accepted.',
    category: 'Missing Decision',
    presentPattern: /\b(?:acceptance\s+criteria|definition\s+of\s+done|sign[- ]?off|approval\s+process|success\s+criteria)\b/i,
    reason: 'The client request does not define measurable completion or acceptance criteria.',
  },
];

function buildMissingDecisions(originalRequest: string): IRequirementRecord[] {
  const missing: IRequirementRecord[] = [];

  for (const rule of MISSING_DECISION_RULES) {
    if (!rule.presentPattern.test(originalRequest)) {
      missing.push({
        title: rule.title,
        description: rule.description,
        category: rule.category,
        status: 'Missing',
        // CRITICAL RULE: Missing decisions have NO fabricated source evidence.
        sourceEvidence: '',
        verificationReason:
          'Not addressed in the original client request; no source quotation exists.',
        classificationReason: rule.reason,
      });
    }
  }

  return missing;
}

/**
 * Classifies requirements into Confirmed, Unclear, and Missing using strict evidence rules.
 * - Reuses `verifyRequirementEvidence` when verification fields are not yet populated.
 * - Keeps `verificationStatus` strictly separate from classification `status`.
 * - Deduplicates Missing decisions and Ambiguities so repeated classification is idempotent.
 */
export function classifyRequirements(
  existingRequirements: IRequirementRecord[],
  originalRequest: string
): ClassificationResult {
  // Exclude previously generated Missing decisions so re-running classification never duplicates them.
  const candidateRequirements = existingRequirements.filter(
    (req) => req.status !== 'Missing' && req.category !== 'Missing Decision'
  );

  // Detect ambiguities across the verbatim original request.
  const ambiguities = detectAmbiguities(originalRequest, candidateRequirements);

  // Classify every client-sourced candidate requirement strictly.
  const classifiedCandidates: IRequirementRecord[] = candidateRequirements.map((req) => {
    const verification =
      req.verificationStatus !== undefined
        ? {
            isEvidenceValid: Boolean(req.isEvidenceValid),
            isMeaningSupported: Boolean(req.isMeaningSupported),
            isTentative: Boolean(req.isTentative),
            containsNegation: Boolean(req.containsNegation),
            hasContradiction: Boolean(req.hasContradiction),
            verificationStatus: req.verificationStatus,
            verificationReason: req.verificationReason,
          }
        : verifyRequirementEvidence(req, originalRequest);

    const isAmbiguousCategory =
      req.category === 'Design & Preferences' ||
      req.category === 'Dates & Deadlines' ||
      req.category === 'Tentative / Optional';

    const linkedAmbiguity = ambiguities.find(
      (amb) =>
        amb.relatedRequirementId === req.title &&
        (isAmbiguousCategory ||
          amb.term.toLowerCase() === 'maybe' ||
          amb.term.toLowerCase() === 'later')
    );

    let status: IRequirementRecord['status'];
    let classificationReason: string;

    if (!verification.isEvidenceValid || !verification.isMeaningSupported) {
      status = 'Unclear';
      classificationReason =
        'Cannot be Confirmed because source evidence is missing, invalid, or does not support the requirement.';
    } else if (verification.hasContradiction) {
      status = 'Unclear';
      classificationReason =
        'Classified as Unclear due to a contradictory statement detected in the original request.';
    } else if (verification.containsNegation) {
      status = 'Unclear';
      classificationReason =
        'Contains negation or exclusion language; kept Unclear for review and must not be treated as a requested feature.';
    } else if (verification.isTentative) {
      status = 'Unclear';
      classificationReason =
        'Tentative or optional wording detected; remains Unclear until the client confirms inclusion.';
    } else if (isAmbiguousCategory || linkedAmbiguity) {
      status = 'Unclear';
      classificationReason = linkedAmbiguity
        ? `Ambiguity detected ("${linkedAmbiguity.term}" — ${linkedAmbiguity.ambiguityType}). Clarification required before confirming.`
        : 'Contains subjective or insufficiently defined expectations requiring client clarification.';
    } else if (verification.verificationStatus === 'Verified') {
      status = 'Confirmed';
      classificationReason =
        'Explicitly requested by the client, backed by exact verified source evidence, and free of tentative, negated, contradictory, or ambiguous wording.';
    } else {
      status = 'Unclear';
      classificationReason = 'Requires further verification or client clarification.';
    }

    return {
      title: req.title,
      description: req.description,
      category: req.category,
      status,
      sourceEvidence: req.sourceEvidence,
      verificationReason: verification.verificationReason,
      classificationReason,
      ...(req.confidence !== undefined ? { confidence: req.confidence } : {}),
      isEvidenceValid: verification.isEvidenceValid,
      isMeaningSupported: verification.isMeaningSupported,
      isTentative: verification.isTentative,
      containsNegation: verification.containsNegation,
      hasContradiction: verification.hasContradiction,
      verificationStatus: verification.verificationStatus,
    };
  });

  // Append unanswered Missing project decisions (no fabricated source evidence).
  const missingDecisions = buildMissingDecisions(originalRequest);
  const allRequirements = [...classifiedCandidates, ...missingDecisions];

  return {
    requirements: allRequirements,
    ambiguities,
    confirmedCount: allRequirements.filter((r) => r.status === 'Confirmed').length,
    unclearCount: allRequirements.filter((r) => r.status === 'Unclear').length,
    missingCount: allRequirements.filter((r) => r.status === 'Missing').length,
    classifiedAt: new Date(),
  };
}
