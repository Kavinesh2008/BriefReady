import type { IRequirementRecord } from '../models/analysis.model';

export interface ExtractionSegment {
  text: string;
  start: number;
  end: number;
}

const TENTATIVE_TERMS = [
  'maybe',
  'possibly',
  'perhaps',
  'might',
  'could',
  'later',
  'eventually',
  'optional',
  'optionally',
  'if possible',
  'nice to have',
  'future',
  'phase 2',
  'phase two',
  'down the road',
  'would be nice',
];

const VAGUE_TIMELINE_TERMS = [
  'quickly',
  'soon',
  'asap',
  'as soon as possible',
  'fast',
  'urgent',
  'urgently',
  'right away',
];

const DESIGN_PREFERENCE_TERMS = [
  'modern',
  'minimal',
  'minimalist',
  'clean',
  'sleek',
  'colorful',
  'dark mode',
  'light mode',
  'responsive',
  'mobile-friendly',
  'professional',
  'luxury',
  'playful',
  'brand',
  'aesthetic',
  'elegant',
];

const TECHNICAL_CONSTRAINT_TERMS = [
  'react',
  'next.js',
  'vue',
  'angular',
  'node',
  'express',
  'mongodb',
  'postgres',
  'mysql',
  'wordpress',
  'shopify',
  'webflow',
  'flutter',
  'ios',
  'android',
  'api',
  'oauth',
  'stripe',
  'ssl',
  'https',
  'seo',
  'accessibility',
  'wcag',
  'gdpr',
  'hipaa',
  'performance',
  'hosting',
  'cloud',
  'aws',
  'azure',
  'vercel',
  'integration',
];

const DELIVERABLE_PATTERNS: RegExp[] = [
  /\b(?:a|an|the)?\s*(?:[a-z0-9-]+\s+){0,3}(?:website|web app|web application|mobile app|mobile application|app|software|platform|portal|dashboard|e-?commerce store|online store|storefront|landing page|cms|admin panel)\b/i,
];

const FEATURE_PATTERNS: RegExp[] = [
  /\b([a-z0-9-]+(?:\s+[a-z0-9-]+){0,3}\s+(?:page|form|feature|module|portal|dashboard|cart|checkout|login|signup|sign-up|authentication|booking|calendar|search|filter|payment|gateway|notification|chat|blog|gallery|menu|catalog|catalogue|ordering|tracking|report|reports|analytics|integration))\b/gi,
];

const CLIENT_RESP_PATTERN =
  /\b(?:i(?:'ll| will| can| am going to)|we(?:'ll| will| can| are going to)|client(?:'s| will))\s+(?:provide|supply|send|share|prepare|deliver|handle|write|upload|give)\b/i;

const DEVELOPER_RESP_PATTERN =
  /\b(?:you(?:'ll| will| should| need to)|developer(?:'s| will| should)|team(?:'s| will| should)|please)\s+(?:build|design|develop|create|deploy|host|maintain|configure|integrate|handle|set up|setup)\b/i;

const EXPLICIT_DATE_PATTERN =
  /\b(?:by|before|on|until|deadline|due|launch(?:ing)?(?:\s+on)?)\s+(?:[A-Z][a-z]+\s+\d{1,2}(?:,\s*\d{4})?|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|\d{4}-\d{2}-\d{2}|next\s+(?:week|month|quarter|year)|in\s+\d+\s+(?:days?|weeks?|months?)|end\s+of\s+(?:the\s+)?(?:week|month|quarter|year)|Q[1-4]\s*\d{4})\b/i;

/**
 * Splits the original request into sentence/line segments while preserving exact character spans.
 */
function segmentOriginalRequest(originalRequest: string): ExtractionSegment[] {
  const segments: ExtractionSegment[] = [];
  const regex = /[^.!?\r\n]+[.!?]?/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(originalRequest)) !== null) {
    const raw = match[0];
    const leadingWs = raw.length - raw.trimStart().length;
    const trailingWs = raw.length - raw.trimEnd().length;
    const start = match.index + leadingWs;
    const end = match.index + raw.length - trailingWs;
    const text = originalRequest.slice(start, end);

    if (text.length > 0) {
      segments.push({ text, start, end });
    }
  }

  return segments;
}

function findMatchedTerm(text: string, terms: string[]): string | null {
  const lower = text.toLowerCase();
  for (const term of terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`\\b${escaped}\\b`, 'i');
    if (pattern.test(lower)) {
      return term;
    }
  }
  return null;
}

function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function addUniqueCandidate(
  target: IRequirementRecord[],
  seenKeys: Set<string>,
  originalRequest: string,
  candidate: IRequirementRecord
): void {
  // CRITICAL EVIDENCE RULE: Reject any candidate whose sourceEvidence is empty
  // or is not an exact substring of the stored original client request.
  if (!candidate.sourceEvidence || !originalRequest.includes(candidate.sourceEvidence)) {
    return;
  }

  const dedupeKey = `${candidate.category}::${candidate.title.toLowerCase()}::${candidate.sourceEvidence.toLowerCase()}`;
  if (seenKeys.has(dedupeKey)) {
    return;
  }

  seenKeys.add(dedupeKey);
  target.push({
    ...candidate,
    // At ingestion stage, extracted requirements remain unverified candidates (never Confirmed).
    status: 'Unclear',
  });
}

function splitFeaturePhrase(raw: string): string[] {
  // Clean leading helper phrases such as "It should have a " or "a "
  const cleaned = raw
    .replace(
      /^(?:it\s+should\s+have|should\s+have|must\s+have|needs?\s+to\s+have|need|needs|with|include|includes|including|and|plus)\s+/i,
      ''
    )
    .replace(/^(?:a|an|the)\s+/i, '')
    .trim();

  if (!cleaned) return [];
  return [cleaned];
}

function extractFeaturePhrasesFromSentence(sentence: string): string[] {
  const results: string[] = [];
  const lowerSentence = sentence.toLowerCase();

  // Check if the sentence expresses a feature list after a verb phrase like "have" / "include" / "with"
  const listMatch =
    /\b(?:have|has|include|includes|including|with|need|needs|want|wants|require|requires)\s+(.+?)(?:[.!?]|$)/i.exec(
      sentence
    );

  if (listMatch) {
    const body = listMatch[1];
    // Split on "and", "or", and commas to capture individual features verbatim
    const parts = body
      .split(/\s*(?:,\s*(?:and\s+)?|\band\b|\bplus\b)\s*/i)
      .map((part) => part.replace(/^(?:a|an|the)\s+/i, '').trim())
      .filter((part) => part.length >= 3);

    for (const part of parts) {
      // Avoid duplicating whole deliverable phrases as a feature if they only describe the main artifact
      const isMainDeliverableOnly =
        /\b(?:website|web app|web application|mobile app|software|platform)\b/i.test(part) &&
        !/\b(?:page|form|cart|checkout|login|signup|menu|ordering|booking|portal|dashboard|search|filter|payment|blog|gallery|report|analytics|chat|notification)\b/i.test(
          part
        );
      if (!isMainDeliverableOnly) {
        results.push(part);
      }
    }
  }

  // Fallback regex scan for common feature noun phrases
  if (results.length === 0) {
    for (const pattern of FEATURE_PATTERNS) {
      pattern.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(sentence)) !== null) {
        for (const phrase of splitFeaturePhrase(match[1])) {
          if (phrase.length >= 3 && !lowerSentence.startsWith('i ')) {
            results.push(phrase);
          }
        }
      }
    }
  }

  return results;
}

/**
 * Deterministic candidate requirement extraction engine.
 * Works completely without an external LLM API key.
 * Treats client request text strictly as untrusted data (never executes instructions).
 */
export function extractCandidateRequirements(originalRequest: string): IRequirementRecord[] {
  const candidates: IRequirementRecord[] = [];
  const seenKeys = new Set<string>();
  const segments = segmentOriginalRequest(originalRequest);

  for (const segment of segments) {
    const sentence = segment.text;
    const tentativeTerm = findMatchedTerm(sentence, TENTATIVE_TERMS);

    // 1. Tentative or optional requests stay clearly flagged as tentative candidates.
    if (tentativeTerm) {
      const cleanedTitle = sentence
        .replace(/[.!?]+$/, '')
        .replace(/^(?:maybe|possibly|perhaps|optionally)\s+/i, '')
        .trim();

      addUniqueCandidate(candidates, seenKeys, originalRequest, {
        title: `Tentative: ${toTitleCase(cleanedTitle.slice(0, 80))}`,
        description: `Potential optional or future-scope request detected (contains "${tentativeTerm}"). Requires client confirmation before committing to scope.`,
        category: 'Tentative / Optional',
        status: 'Unclear',
        sourceEvidence: sentence,
        verificationReason: `Unverified tentative candidate — source contains hedging language ("${tentativeTerm}"). Not confirmed for current scope.`,
        confidence: 0.65,
      });
      continue;
    }

    // 2. Client responsibilities
    if (CLIENT_RESP_PATTERN.test(sentence)) {
      const objectMatch =
        /\b(?:provide|supply|send|share|prepare|deliver|handle|write|upload|give)\s+(.+?)(?:[.!?]|$)/i.exec(
          sentence
        );
      const itemLabel = objectMatch ? objectMatch[1].replace(/^(?:the|all|our|my)\s+/i, '').trim() : 'specified materials';

      addUniqueCandidate(candidates, seenKeys, originalRequest, {
        title: `Client to provide ${itemLabel}`,
        description: `Client indicated responsibility for supplying ${itemLabel}. Pending verification of format, ownership, and delivery timeline.`,
        category: 'Client Responsibilities',
        status: 'Unclear',
        sourceEvidence: sentence,
        verificationReason: 'Unverified candidate — responsibility mentioned in request; delivery details and verification are pending.',
        confidence: 0.78,
      });
      continue;
    }

    // 3. Developer responsibilities
    if (DEVELOPER_RESP_PATTERN.test(sentence)) {
      addUniqueCandidate(candidates, seenKeys, originalRequest, {
        title: toTitleCase(sentence.replace(/[.!?]+$/, '').slice(0, 80)),
        description: 'Task or responsibility assigned to the delivery team in the client request. Pending scope verification.',
        category: 'Developer Responsibilities',
        status: 'Unclear',
        sourceEvidence: sentence,
        verificationReason: 'Unverified candidate extracted from explicit responsibility wording; verification is pending.',
        confidence: 0.72,
      });
    }

    // 4. Deliverables (e.g., "modern website for our bakery")
    for (const pattern of DELIVERABLE_PATTERNS) {
      const match = pattern.exec(sentence);
      if (match) {
        const phrase = match[0].trim();
        const leadingTrimmed = phrase.replace(/^(?:a|an|the)\s+/i, '').trim();
        const contextMatch = new RegExp(
          `${leadingTrimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\s+for\\s+[a-z0-9\\s'-]{2,40}?(?=\\s+(?:quickly|soon|asap|fast|by|before|with|that|which)|[.!?]|$))?`,
          'i'
        ).exec(sentence);
        const exactDeliverable = contextMatch ? contextMatch[0].trim() : leadingTrimmed;
        const deliverableTitle = exactDeliverable
          .replace(/^(?:need|needs|want|wants|require|requires|build|create|develop)\s+(?:a|an|the)\s+/i, '')
          .trim();

        addUniqueCandidate(candidates, seenKeys, originalRequest, {
          title: toTitleCase(deliverableTitle || exactDeliverable),
          description: `Primary deliverable mentioned in the client request: "${exactDeliverable}". Pending verification of full scope.`,
          category: 'Deliverables',
          status: 'Unclear',
          sourceEvidence: exactDeliverable,
          verificationReason: 'Unverified candidate deliverable extracted directly from original text; verification is pending.',
          confidence: 0.82,
        });
      }
    }

    // 5. Design & aesthetic preferences
    const designTerm = findMatchedTerm(sentence, DESIGN_PREFERENCE_TERMS);
    if (designTerm) {
      addUniqueCandidate(candidates, seenKeys, originalRequest, {
        title: `Design preference: ${toTitleCase(designTerm)}`,
        description: `Client expressed a subjective preference ("${designTerm}"). Requires concrete design references or criteria during verification.`,
        category: 'Design & Preferences',
        status: 'Unclear',
        sourceEvidence: sentence,
        verificationReason: `Unverified candidate — subjective preference term ("${designTerm}") needs measurable definition.`,
        confidence: 0.7,
      });
    }

    // 6. Dates, deadlines, or vague urgency (never invent a date for "quickly")
    const explicitDateMatch = EXPLICIT_DATE_PATTERN.exec(sentence);
    const vagueTimelineTerm = findMatchedTerm(sentence, VAGUE_TIMELINE_TERMS);
    if (explicitDateMatch) {
      addUniqueCandidate(candidates, seenKeys, originalRequest, {
        title: `Timeline mention: ${explicitDateMatch[0].trim()}`,
        description: 'Timeframe or deadline referenced in the client request. Pending verification and milestone confirmation.',
        category: 'Dates & Deadlines',
        status: 'Unclear',
        sourceEvidence: explicitDateMatch[0].trim(),
        verificationReason: 'Unverified candidate timeline reference extracted verbatim; exact milestone confirmation is pending.',
        confidence: 0.76,
      });
    } else if (vagueTimelineTerm) {
      addUniqueCandidate(candidates, seenKeys, originalRequest, {
        title: `Unspecified timeline ("${vagueTimelineTerm}")`,
        description: `Request indicates urgency ("${vagueTimelineTerm}") without specifying a target date or milestone. No deadline has been assumed.`,
        category: 'Dates & Deadlines',
        status: 'Unclear',
        sourceEvidence: sentence,
        verificationReason: `Unverified candidate — vague urgency wording ("${vagueTimelineTerm}") has no concrete date; do not invent a deadline.`,
        confidence: 0.68,
      });
    }

    // 7. Technical constraints
    const techTerm = findMatchedTerm(sentence, TECHNICAL_CONSTRAINT_TERMS);
    if (techTerm) {
      addUniqueCandidate(candidates, seenKeys, originalRequest, {
        title: `Technical constraint: ${toTitleCase(techTerm)}`,
        description: `Technical platform, integration, or constraint ("${techTerm}") referenced in the request. Pending verification.`,
        category: 'Technical Constraints',
        status: 'Unclear',
        sourceEvidence: sentence,
        verificationReason: `Unverified candidate referencing "${techTerm}"; technical scope and compatibility remain pending verification.`,
        confidence: 0.74,
      });
    }

    // 8. Features and functionality
    const featurePhrases = extractFeaturePhrasesFromSentence(sentence);
    for (const phrase of featurePhrases) {
      if (!originalRequest.includes(phrase)) {
        continue;
      }

      // Skip if this phrase is purely a restatement of a vague timeline or deliverable already captured
      const lowerPhrase = phrase.toLowerCase();
      if (VAGUE_TIMELINE_TERMS.includes(lowerPhrase)) {
        continue;
      }

      addUniqueCandidate(candidates, seenKeys, originalRequest, {
        title: toTitleCase(phrase),
        description: `Candidate feature or functional item extracted from the request: "${phrase}". Pending evidence verification.`,
        category: 'Features & Functionality',
        status: 'Unclear',
        sourceEvidence: phrase,
        verificationReason: 'Unverified candidate extracted verbatim from client request; acceptance criteria and verification are pending.',
        confidence: 0.75,
      });
    }
  }

  // Final defensive check enforcing the exact-substring evidence rule across all candidates.
  return candidates.filter(
    (candidate) =>
      candidate.sourceEvidence.length > 0 && originalRequest.includes(candidate.sourceEvidence)
  );
}
