/**
 * AP exam dates (YYYY-MM-DD).
 *
 * Source of truth order:
 *   1. subjects.ap_exam_date in the database (set per subject in admin)
 *   2. this fallback map, keyed by subject slug (update once per school year)
 *   3. null — the UI hides the countdown rather than guessing a date
 */
export const AP_PHYSICS_1_EXAM_DATE = '2027-05-07'

const FALLBACK_EXAM_DATES: Record<string, string> = {
  // Only dates we have actually confirmed. Do not add guesses here.
  'ap-physics-1': AP_PHYSICS_1_EXAM_DATE,
}

export function resolveExamDate(subjectSlug: string, dbExamDate: string | null | undefined): string | null {
  if (dbExamDate && /^\d{4}-\d{2}-\d{2}/.test(dbExamDate)) return dbExamDate.slice(0, 10)
  return FALLBACK_EXAM_DATES[subjectSlug] ?? null
}

export function getDaysUntilExam(
  examDateIso: string = AP_PHYSICS_1_EXAM_DATE,
  studentTodayIso?: string
): number | null {
  const todayStr = studentTodayIso ?? new Date().toISOString().slice(0, 10)
  const [ty, tm, td] = todayStr.split('-').map(Number)
  const todayUtc = Date.UTC(ty, (tm || 1) - 1, td || 1)
  const [y, m, d] = examDateIso.split('-').map(Number)
  if (!y || !m || !d) return null

  let targetUtc = Date.UTC(y, m - 1, d)
  if (targetUtc <= todayUtc) {
    targetUtc = Date.UTC(ty, m - 1, d)
    if (targetUtc <= todayUtc) {
      targetUtc = Date.UTC(ty + 1, m - 1, d)
    }
  }

  const diffDays = Math.ceil((targetUtc - todayUtc) / (1000 * 60 * 60 * 24))
  return diffDays > 0 ? diffDays : null
}
