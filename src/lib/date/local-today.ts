/**
 * Formats a Date as YYYY-MM-DD in the given IANA timezone.
 * Falls back to UTC if the timezone string is missing or invalid.
 */
export function formatDateInTimeZone(date: Date, timeZone?: string | null): string {
  if (timeZone) {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(date)
    } catch {
      // Invalid IANA timezone string — fall back to UTC
    }
  }
  return date.toISOString().slice(0, 10)
}

/**
 * Pure helper for server-side today lookup from a timezone cookie/header.
 */
export function getTodayIsoForTimeZone(timeZone?: string | null, now = new Date()): string {
  return formatDateInTimeZone(now, timeZone)
}
