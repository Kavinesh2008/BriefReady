/**
 * Safely converts a Date, string, number, or missing/invalid timestamp to an ISO string.
 * Prevents crashes when documents were inserted manually without BSON Date timestamps.
 */
export function toSafeIsoString(value: unknown, fallback?: string): string {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? (fallback ?? new Date().toISOString())
      : value.toISOString();
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  return fallback ?? new Date().toISOString();
}

/**
 * Safely converts an optional timestamp field to an ISO string, or undefined if absent/invalid.
 */
export function toOptionalIsoString(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  return undefined;
}
