/**
 * Formats a Date as YYYY-MM-DD in the given IANA timezone.
 * Validates that the timezone is a real IANA zone and that the resulting calendar
 * date is within ±1 day of UTC (prevents spoofing to unlock cram early / backdate streaks).
 */
export function formatDateInTimeZone(date: Date, timeZone?: string | null): string {
  const utcIso = date.toISOString().slice(0, 10)
  if (!timeZone) return utcIso

  let decoded = timeZone
  try {
    decoded = decodeURIComponent(timeZone)
  } catch {
    return utcIso
  }

  try {
    const candidate = new Intl.DateTimeFormat('en-CA', {
      timeZone: decoded,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date)

    if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return utcIso
    const diffMs = Math.abs(Date.parse(`${candidate}T00:00:00Z`) - Date.parse(`${utcIso}T00:00:00Z`))
    if (diffMs > 86400000) return utcIso
    return candidate
  } catch {
    return utcIso
  }
}

export function getTodayIsoForTimeZone(timeZone?: string | null, now = new Date()): string {
  return formatDateInTimeZone(now, timeZone)
}
