import { ApiError } from '../utils/apiError';

export const MAX_CLIENT_REQUEST_LENGTH = 15000;
export const MIN_CLIENT_REQUEST_NON_WS_LENGTH = 5;

export interface IngestedClientRequest {
  /** Exact, unmodified original client request as submitted. */
  originalRequest: string;
  /** Separate normalized copy strictly for downstream text processing. */
  normalizedText: string;
  /** Character length of the original text. */
  characterCount: number;
  /** Approximate word count from the normalized copy. */
  wordCount: number;
  /** Number of line breaks present in the original text. */
  lineCount: number;
}

/**
 * Validates and ingests an untrusted client request string.
 * Never trims, rewrites, summarizes, or mutates `originalRequest`.
 */
export function ingestClientRequest(rawInput: unknown): IngestedClientRequest {
  if (typeof rawInput !== 'string') {
    throw new ApiError(
      400,
      'Original client request must be a valid text string.',
      'INVALID_CLIENT_REQUEST'
    );
  }

  if (rawInput.length > MAX_CLIENT_REQUEST_LENGTH) {
    throw new ApiError(
      400,
      `Original client request must be ${MAX_CLIENT_REQUEST_LENGTH.toLocaleString()} characters or fewer.`,
      'CLIENT_REQUEST_TOO_LARGE'
    );
  }

  const trimmedForValidation = rawInput.trim();
  if (trimmedForValidation.length < MIN_CLIENT_REQUEST_NON_WS_LENGTH) {
    throw new ApiError(
      400,
      `Please provide a client request of at least ${MIN_CLIENT_REQUEST_NON_WS_LENGTH} characters.`,
      'CLIENT_REQUEST_EMPTY'
    );
  }

  // Keep originalRequest strictly verbatim (wording, punctuation, capitalization, line breaks, whitespace).
  const originalRequest = rawInput;

  // Build a separate normalized version exclusively for processing.
  const normalizedText = rawInput
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\t ]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const words = normalizedText.split(/\s+/).filter(Boolean);
  const lines = originalRequest.split(/\r\n|\r|\n/);

  return {
    originalRequest,
    normalizedText,
    characterCount: originalRequest.length,
    wordCount: words.length,
    lineCount: lines.length,
  };
}
