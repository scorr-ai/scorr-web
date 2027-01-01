export type CramHorizon = 'tomorrow' | '3days' | 'week'

export interface CramLessonInput {
  id: string
  title: string
  apTopic: string | null
  score: number
  weakConcepts: string[]
  isCompleted: boolean
}

export interface CramDayItem {
  dayIndex: number
  dateIso: string
  label: string
  kind: 'retrieval' | 'unit-test'
  lessonIds: string[]
  lessonTitles: string[]
  weakConcepts: string[]
  completed: boolean
}

export interface CramPlan {
  id?: string
  subjectSlug: string
  unitId: string
  unitTitle: string
  testDate: string // YYYY-MM-DD
  createdAt: string // YYYY-MM-DD
  days: CramDayItem[]
}

export function addDaysIso(baseIso: string, offsetDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1))
  dt.setUTCDate(dt.getUTCDate() + offsetDays)
  return dt.toISOString().slice(0, 10)
}

/** Local calendar date YYYY-MM-DD (avoids ~7pm EST UTC rollover on client). */
export function localTodayIso(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function testDateFromHorizon(horizon: CramHorizon, todayIso = localTodayIso()): string {
  if (horizon === 'tomorrow') return addDaysIso(todayIso, 1)
  if (horizon === '3days') return addDaysIso(todayIso, 3)
  return addDaysIso(todayIso, 7)
}

/**
 * Generates a day-by-day cram queue from real student data:
 * - Weakest lessons first (lowest score + most weak_concepts + incomplete first)
 * - Consecutive days from today through testDate - 1 (no skipped days on "Next week")
 * - Final day (testDate) is always the Unit Test
 * - Tomorrow = 1 compressed retrieval session today + Unit Test on testDate
 */
export function generateCramPlan(params: {
  subjectSlug: string
  unitId: string
  unitTitle: string
  testDate: string
  lessons: CramLessonInput[]
  todayIso?: string
}): CramPlan {
  const todayIso = params.todayIso ?? localTodayIso()
  const ranked = [...params.lessons].sort((a, b) => {
    const aWeakScore = (a.isCompleted ? 20 : 0) + a.score - a.weakConcepts.length * 10
    const bWeakScore = (b.isCompleted ? 20 : 0) + b.score - b.weakConcepts.length * 10
    return aWeakScore - bWeakScore
  })

  const diffMs =
    Date.parse(`${params.testDate}T00:00:00Z`) - Date.parse(`${todayIso}T00:00:00Z`)
  const daysUntil = Math.max(1, Math.round(diffMs / 86400000))
  // Cover every day up to testDate - 1 (or 1 compressed day if testDate is tomorrow)
  const retrievalDayCount = daysUntil <= 1 ? 1 : daysUntil

  const days: CramDayItem[] = []
  for (let i = 0; i < retrievalDayCount; i++) {
    const dateIso = addDaysIso(todayIso, i)
    const slice =
      retrievalDayCount === 1
        ? ranked.slice(0, Math.min(3, ranked.length))
        : [
            ranked[i % ranked.length],
            ranked[(i + 1) % ranked.length],
          ].filter((v, idx, arr) => v && arr.findIndex((x) => x.id === v.id) === idx)

    const weakConcepts = Array.from(
      new Set(slice.flatMap((l) => l.weakConcepts))
    ).slice(0, 5)

    days.push({
      dayIndex: i + 1,
      dateIso,
      label: i === 0 ? `Day 1 (${dateIso}) · Mixed retrieval + FRQ` : `Day ${i + 1} (${dateIso}) · Mixed retrieval + FRQ`,
      kind: 'retrieval',
      lessonIds: slice.map((l) => l.id),
      lessonTitles: slice.map((l) => l.title),
      weakConcepts,
      completed: false,
    })
  }

  days.push({
    dayIndex: retrievalDayCount + 1,
    dateIso: params.testDate,
    label: `Test day (${params.testDate}) · Unit Test`,
    kind: 'unit-test',
    lessonIds: ranked.map((l) => l.id),
    lessonTitles: [params.unitTitle],
    weakConcepts: [],
    completed: false,
  })

  return {
    subjectSlug: params.subjectSlug,
    unitId: params.unitId,
    unitTitle: params.unitTitle,
    testDate: params.testDate,
    createdAt: todayIso,
    days,
  }
}

export function isCramPlanExpired(plan: CramPlan, todayIso = localTodayIso()): boolean {
  return plan.testDate < todayIso
}

export function isCramPlanCompleted(plan: CramPlan): boolean {
  const finalDay = plan.days.find((d) => d.kind === 'unit-test')
  return Boolean(finalDay?.completed) || plan.days.every((d) => d.completed)
}

/**
 * Date-based "today" lookup:
 * - Never pulls tomorrow's day forward if today's day is already completed.
 * - Returns null if the plan is expired or its final unit-test day is completed.
 */
export function getTodaysCramDay(plan: CramPlan, todayIso = localTodayIso()): CramDayItem | null {
  if (isCramPlanExpired(plan, todayIso) || isCramPlanCompleted(plan)) return null
  const todays = plan.days.find((d) => d.dateIso === todayIso)
  if (!todays) return null
  return todays.completed ? null : todays
}
