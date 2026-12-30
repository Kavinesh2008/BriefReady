import type { IAmbiguityRecord, IRequirementRecord } from '../models/analysis.model';

interface AmbiguityRule {
  pattern: RegExp;
  ambiguityType: string;
  explanation: string;
}

const AMBIGUITY_RULES: AmbiguityRule[] = [
  {
    pattern: /\bmodern(?:\s+design)?\b/i,
    ambiguityType: 'Design preference undefined',
    explanation:
      'Visual style expectations ("modern") are subjective without reference designs, brand guidelines, or layout criteria.',
  },
  {
    pattern: /\bquickly\b|\bsoon\b|\basap\b|\bas soon as possible\b|\bfast\b|\burgent(?:ly)?\b/i,
    ambiguityType: 'Deadline unspecified',
    explanation:
      'Urgency is expressed without a concrete launch date, milestone schedule, or timeframe.',
  },
  {
    pattern: /\buser[- ]friendly\b|\bintuitive\b|\beasy to use\b/i,
    ambiguityType: 'Usability expectations unclear',
    explanation:
      'Usability goals are not backed by measurable user flows, accessibility targets, or acceptance criteria.',
  },
  {
    pattern: /\baffordable\b|\bcheap\b|\bbudget[- ]friendly\b|\blow cost\b|\breasonable price\b/i,
    ambiguityType: 'Budget unspecified',
    explanation:
      'Cost expectations are subjective because no numeric budget range or cost ceiling is defined.',
  },
  {
    pattern: /\bsecure\b|\bsafe\b/i,
    ambiguityType: 'Security expectations unclear',
    explanation:
      'Specific security requirements (authentication, encryption, compliance, or audit standards) are not defined.',
  },
  {
    pattern: /\blater\b|\beventually\b|\bdown the road\b|\bphase\s*(?:2|two)\b/i,
    ambiguityType: 'Timing and scope uncertain',
    explanation:
      'Deferral wording leaves it unclear whether this item belongs in the current release or a future phase.',
  },
  {
    pattern: /\bmaybe\b|\bpossibly\b|\bperhaps\b|\bmight\b|\bcould\b|\bwe are considering\b|\boptional(?:ly)?\b|\bif needed\b/i,
    ambiguityType: 'Tentative decision',
    explanation:
      'Hedging language indicates an unconfirmed idea rather than a committed requirement.',
  },
  {
    pattern: /\bcomplete website\b|\bfull website\b|\beverything\b|\band more\b|\betc\.?\b/i,
    ambiguityType: 'Deliverables undefined',
    explanation:
      'Broad wording does not enumerate the exact pages, modules, or deliverables included in scope.',
  },
];

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\r?\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

function findRelatedRequirementId(
  requirements: IRequirementRecord[],
  term: string,
  sentence: string
): string {
  const lowerTerm = term.toLowerCase();

  // Prefer matching a dedicated category requirement first (e.g., Design preference, Dates & Deadlines, Tentative)
  const exactTitleMatch = requirements.find((req) =>
    req.title.toLowerCase().includes(lowerTerm)
  );
  if (exactTitleMatch) return exactTitleMatch.title;

  const evidenceMatch = requirements.find(
    (req) =>
      req.sourceEvidence.length > 0 &&
      (req.sourceEvidence === sentence || sentence.includes(req.sourceEvidence))
  );
  if (evidenceMatch) return evidenceMatch.title;

  return '';
}

/**
 * Detects vague or ambiguous expressions in the original client request.
 * Always preserves exact source quotations from `originalRequest`.
 * Deduplicates entries so repeated runs never create duplicate ambiguity records.
 */
export function detectAmbiguities(
  originalRequest: string,
  requirements: IRequirementRecord[] = []
): IAmbiguityRecord[] {
  const sentences = splitSentences(originalRequest);
  const results: IAmbiguityRecord[] = [];
  const seenKeys = new Set<string>();

  for (const sentence of sentences) {
    for (const rule of AMBIGUITY_RULES) {
      const match = rule.pattern.exec(sentence);
      if (!match) continue;

      const matchedTerm = match[0].trim();
      // Preserve exact source quotation directly from originalRequest
      if (!originalRequest.includes(sentence)) continue;

      const dedupeKey = `${rule.ambiguityType}::${matchedTerm.toLowerCase()}::${sentence.toLowerCase()}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      results.push({
        term: matchedTerm,
        sourceEvidence: sentence,
        ambiguityType: rule.ambiguityType,
        explanation: rule.explanation,
        relatedRequirementId: findRelatedRequirementId(requirements, matchedTerm, sentence),
        requiresClarification: true,
      });
    }
  }

  return results;
}
