import type { IRequirementRecord, VerificationStatus } from '../models/analysis.model';

export interface VerificationResult {
  isEvidenceValid: boolean;
  isMeaningSupported: boolean;
  isTentative: boolean;
  containsNegation: boolean;
  hasContradiction: boolean;
  verificationStatus: VerificationStatus;
  verificationReason: string;
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'at', 'by', 'for',
  'with', 'about', 'against', 'between', 'into', 'through', 'during', 'before', 'after',
  'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under',
  'again', 'further', 'once', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can',
  'could', 'may', 'might', 'must', 'need', 'needs', 'needed', 'want', 'wants', 'wanted',
  'it', 'its', 'we', 'our', 'you', 'your', 'they', 'their', 'i', 'my', 'me', 'us', 'this',
  'that', 'these', 'those', 'not', 'no', 'nor', 'only', 'also', 'very', 'just', 'some',
  'any', 'all', 'each', 'include', 'includes', 'including', 'included', 'support', 'add',
  'create', 'build', 'make', 'provide', 'page', 'feature', 'requirement', 'candidate',
  'extracted', 'client', 'request', 'primary', 'deliverable', 'mentioned', 'pending',
  'verification', 'evidence', 'design', 'preference', 'unspecified', 'timeline', 'tentative',
  'optional', 'future', 'scope', 'status', 'description', 'website', 'site', 'app', 'application',
  'software', 'system', 'project', 'please', 'later', 'maybe', 'possibly', 'perhaps',
]);

const TENTATIVE_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bmaybe\b/i, label: 'maybe' },
  { pattern: /\bpossibly\b/i, label: 'possibly' },
  { pattern: /\bmight\b/i, label: 'might' },
  { pattern: /\bcould\b/i, label: 'could' },
  { pattern: /\bperhaps\b/i, label: 'perhaps' },
  { pattern: /\blater\b/i, label: 'later' },
  { pattern: /\bif needed\b/i, label: 'if needed' },
  { pattern: /\bif possible\b/i, label: 'if possible' },
  { pattern: /\bwe are considering\b/i, label: 'we are considering' },
  { pattern: /\bconsidering\b/i, label: 'considering' },
  { pattern: /\bnice to have\b/i, label: 'nice to have' },
  { pattern: /\boptional(?:ly)?\b/i, label: 'optional' },
  { pattern: /\beventually\b/i, label: 'eventually' },
  { pattern: /\bphase\s*(?:2|two)\b/i, label: 'phase 2' },
  { pattern: /\bdown the road\b/i, label: 'down the road' },
  { pattern: /\bwould be nice\b/i, label: 'would be nice' },
];

const NEGATION_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bdo not\s+(?:need|want|include|add|require|support|build|have)\b/i, label: 'do not ...' },
  { pattern: /\bdon'?t\s+(?:need|want|include|add|require|support|build|have)\b/i, label: "don't ..." },
  { pattern: /\bshould not\s+be\s+(?:included|added|built|required|supported)\b/i, label: 'should not be ...' },
  { pattern: /\bshouldn'?t\s+be\s+(?:included|added|built|required|supported)\b/i, label: "shouldn't be ..." },
  { pattern: /\bmust not\s+(?:be\s+)?(?:included|include|add|have|require|support)\b/i, label: 'must not ...' },
  { pattern: /\bno\s+[a-z0-9-]+(?:\s+[a-z0-9-]+){0,2}\s+(?:is|are)?\s*(?:required|needed|wanted)\b/i, label: 'no ... required/needed' },
  { pattern: /\bwithout\s+[a-z0-9-]+/i, label: 'without ...' },
  { pattern: /\bexclude\s+[a-z0-9-]+/i, label: 'exclude ...' },
  { pattern: /\bnot\s+(?:needed|required|wanted|included)\b/i, label: 'not needed/required/included' },
  { pattern: /\bwon'?t\s+(?:need|be included|require)\b/i, label: "won't ..." },
];

const POSITIVE_DEMAND_PATTERN =
  /\b(?:must|need|needs|needed|require|requires|required|should\s+(?:have|include|support)|want|wants|include|includes|have\s+a)\b/i;

function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\r?\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

function tokenizeSignificantWords(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !STOP_WORDS.has(word));

  return Array.from(new Set(words));
}

function findContainingSentence(originalRequest: string, sourceEvidence: string): string {
  const sentences = splitIntoSentences(originalRequest);
  for (const sentence of sentences) {
    if (sentence.includes(sourceEvidence)) {
      return sentence;
    }
  }
  return sourceEvidence;
}

function detectTentative(text: string): string | null {
  for (const entry of TENTATIVE_PATTERNS) {
    if (entry.pattern.test(text)) {
      return entry.label;
    }
  }
  return null;
}

function detectNegation(text: string): string | null {
  for (const entry of NEGATION_PATTERNS) {
    if (entry.pattern.test(text)) {
      return entry.label;
    }
  }
  return null;
}

function assessMeaningSupport(requirement: IRequirementRecord, evidenceContext: string): boolean {
  const reqTitleTokens = tokenizeSignificantWords(requirement.title);
  const reqCombinedTokens = tokenizeSignificantWords(`${requirement.title}`);
  const evidenceTokens = new Set(tokenizeSignificantWords(evidenceContext));

  // If the requirement title contains meaningful words, verify that the quotation supports them
  // instead of allowing an unrelated quote to justify the requirement.
  if (reqTitleTokens.length > 0) {
    const matchedCount = reqTitleTokens.filter((token) => evidenceTokens.has(token)).length;
    const ratio = matchedCount / reqTitleTokens.length;
    if (matchedCount === 0 || ratio < 0.5) {
      return false;
    }
  } else {
    // Fallback to checking overlap between description and evidence when title is generic
    const descTokens = tokenizeSignificantWords(requirement.description);
    if (descTokens.length > 0 && evidenceTokens.size > 0) {
      const matched = descTokens.some((token) => evidenceTokens.has(token));
      if (!matched) return false;
    }
  }

  // Direct substring match guard for short verbatim titles (e.g., "Menu Page", "Contact Form")
  const normalizedTitle = requirement.title
    .replace(/^(?:Tentative|Design preference|Technical constraint|Timeline mention):\s*/i, '')
    .trim()
    .toLowerCase();

  if (
    reqCombinedTokens.length === 0 &&
    normalizedTitle.length > 0 &&
    !evidenceContext.toLowerCase().includes(normalizedTitle)
  ) {
    return false;
  }

  return true;
}

function detectContradiction(
  requirement: IRequirementRecord,
  evidenceContext: string,
  allSentences: string[]
): string | null {
  if (allSentences.length < 2) return null;

  const targetTokens = tokenizeSignificantWords(requirement.title);
  if (targetTokens.length === 0) return null;

  const evidenceIsNegative = detectNegation(evidenceContext) !== null;
  const evidenceIsPositive = !evidenceIsNegative && POSITIVE_DEMAND_PATTERN.test(evidenceContext);

  for (const sentence of allSentences) {
    if (sentence === evidenceContext) continue;

    const sentenceTokens = new Set(tokenizeSignificantWords(sentence));
    const overlap = targetTokens.filter((token) => sentenceTokens.has(token));

    // Require meaningful topic overlap (at least 1 exact core feature word for single-word topics,
    // or >= 2 words / >= 60% overlap for multi-word topics)
    const strongOverlap =
      targetTokens.length === 1
        ? overlap.length === 1
        : overlap.length >= 2 || overlap.length / targetTokens.length >= 0.6;

    if (!strongOverlap) continue;

    const sentenceIsNegative = detectNegation(sentence) !== null;
    const sentenceIsPositive = !sentenceIsNegative && POSITIVE_DEMAND_PATTERN.test(sentence);

    if ((evidenceIsPositive && sentenceIsNegative) || (evidenceIsNegative && sentenceIsPositive)) {
      return sentence;
    }
  }

  return null;
}

/**
 * Verifies a single candidate requirement against the verbatim original client request.
 * Never deletes unsupported candidates — returns an explainable verification result for review.
 */
export function verifyRequirementEvidence(
  requirement: IRequirementRecord,
  originalRequest: string
): VerificationResult {
  const sourceEvidence = requirement.sourceEvidence ?? '';
  const reasons: string[] = [];

  // A. Exact Source Matching
  const isEvidenceValid =
    sourceEvidence.length > 0 && originalRequest.includes(sourceEvidence);

  if (!isEvidenceValid) {
    return {
      isEvidenceValid: false,
      isMeaningSupported: false,
      isTentative: false,
      containsNegation: false,
      hasContradiction: false,
      verificationStatus: 'Unsupported',
      verificationReason:
        'Quoted source evidence was not found as an exact substring in the original client request.',
    };
  }

  const contextSentence = findContainingSentence(originalRequest, sourceEvidence);
  const allSentences = splitIntoSentences(originalRequest);

  // B. Meaning Support
  const isMeaningSupported = assessMeaningSupport(requirement, contextSentence);
  if (!isMeaningSupported) {
    reasons.push(
      'The source quotation exists in the request, but it does not sufficiently support the extracted requirement title/scope.'
    );
  }

  // C. Tentative Language Detection
  const tentativeMatch = detectTentative(contextSentence);
  const isTentative = tentativeMatch !== null;
  if (isTentative) {
    reasons.push(
      `Source contains tentative or optional wording ("${tentativeMatch}") and cannot be verified as a confirmed requirement.`
    );
  }

  // D. Negation Detection
  const negationMatch = detectNegation(contextSentence);
  const containsNegation = negationMatch !== null;
  if (containsNegation) {
    reasons.push(
      `Source contains negation or exclusion language ("${negationMatch}"); this item must not be treated as a requested feature.`
    );
  }

  // E. Contradiction Detection
  const contradictingSentence = detectContradiction(requirement, contextSentence, allSentences);
  const hasContradiction = contradictingSentence !== null;
  if (hasContradiction) {
    reasons.push(
      `Conflicting statement found elsewhere in the original request: "${contradictingSentence}".`
    );
  }

  // Derive Verification Status (kept strictly separate from classification `status`)
  let verificationStatus: VerificationStatus;
  if (!isMeaningSupported) {
    verificationStatus = 'Unsupported';
  } else if (hasContradiction) {
    verificationStatus = 'Contradictory';
  } else if (isTentative || containsNegation) {
    verificationStatus = 'Needs Review';
  } else {
    verificationStatus = 'Verified';
    reasons.push(
      'Exact source quotation matches the original request, supports the requirement wording, and shows no tentative, negated, or contradictory signals.'
    );
  }

  return {
    isEvidenceValid,
    isMeaningSupported,
    isTentative,
    containsNegation,
    hasContradiction,
    verificationStatus,
    verificationReason: reasons.join(' '),
  };
}

/**
 * Verifies all candidate requirements in an analysis against the stored original request.
 * Preserves every candidate record without silently deleting unsupported items.
 */
export function verifyAllRequirements(
  requirements: IRequirementRecord[],
  originalRequest: string
): IRequirementRecord[] {
  return requirements.map((req) => {
    const result = verifyRequirementEvidence(req, originalRequest);
    return {
      ...req,
      isEvidenceValid: result.isEvidenceValid,
      isMeaningSupported: result.isMeaningSupported,
      isTentative: result.isTentative,
      containsNegation: result.containsNegation,
      hasContradiction: result.hasContradiction,
      verificationStatus: result.verificationStatus,
      verificationReason: result.verificationReason,
    };
  });
}
