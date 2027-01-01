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

export function todayUtcIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function testDateFromHorizon(horizon: CramHorizon, todayIso = todayUtcIso()): string {
  if (horizon === 'tomorrow') return addDaysIso(todayIso, 1)
  if (horizon === '3days') return addDaysIso(todayIso, 3)
  return addDaysIso(todayIso, 7)
}

/**
 * Generates a day-by-day cram queue from real student data:
 * - Weakest lessons first (lowest score + most weak_concepts + incomplete first)
 * - Each retrieval day mixes problems from those lessons + mistake notebook + 1 FRQ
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
  const todayIso = params.todayIso ?? todayUtcIso()
  const ranked = [...params.lessons].sort((a, b) => {
    const aWeakScore = (a.isCompleted ? 20 : 0) + a.score - a.weakConcepts.length * 10
    const bWeakScore = (b.isCompleted ? 20 : 0) + b.score - b.weakConcepts.length * 10
    return aWeakScore - bWeakScore
  })

  const diffMs =
    Date.parse(`${params.testDate}T00:00:00Z`) - Date.parse(`${todayIso}T00:00:00Z`)
  const daysUntil = Math.max(1, Math.round(diffMs / 86400000))
  const retrievalDayCount = daysUntil <= 1 ? 1 : Math.min(daysUntil, 6)

  const days: CramDayItem[] = []
  for (let i = 0; i < retrievalDayCount; i++) {
    const dateIso = addDaysIso(todayIso, i)
    // Assign 2 weakest lessons per day (or all ranked lessons on compressed 1-day cram)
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
      label: i === 0 ? 'Today · Mixed retrieval + 1 FRQ' : `Day ${i + 1} · Mixed retrieval + 1 FRQ`,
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

export function isCramPlanExpired(plan: CramPlan, todayIso = todayUtcIso()): boolean {
  return plan.testDate < todayIso
}

export function getTodaysCramDay(plan: CramPlan, todayIso = todayUtcIso()): CramDayItem | null {
  if (isCramPlanExpired(plan, todayIso)) return null
  const exactToday = plan.days.find((d) => d.dateIso === todayIso && !d.completed)
  if (exactToday) return exactToday
  return plan.days.find((d) => !d.completed) ?? null
}
