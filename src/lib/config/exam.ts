/**
 * Single configurable AP exam date constant (YYYY-MM-DD).
 * Update this once per academic year rather than hardcoding dates in components.
 */
export const AP_PHYSICS_1_EXAM_DATE = '2027-05-07'

export function getDaysUntilExam(examDateIso: string = AP_PHYSICS_1_EXAM_DATE): number {
  const now = new Date()
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const [y, m, d] = examDateIso.split('-').map(Number)
  const targetUtc = Date.UTC(y, (m || 5) - 1, d || 1)
  const diffDays = Math.ceil((targetUtc - todayUtc) / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
}
