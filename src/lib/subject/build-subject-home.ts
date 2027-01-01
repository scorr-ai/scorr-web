import type { CourseLessonMeta, CourseStructure } from '@/lib/queries/course'
import type { HomeProgressRow } from '@/lib/queries/home'
import { estimateApScore, type EstimatedApScore } from '@/lib/scoring/estimate-ap-score'
import { getDaysUntilExam, resolveExamDate } from '@/lib/config/exam'

export type FlatLesson = CourseLessonMeta & { unitId: string; unitTitle: string }

export interface WeakConceptItem {
  concept: string
  lessonId: string
  unitId: string
  lessonTitle: string
}

export interface SubjectMission {
  lesson: FlatLesson
  reason: string
  isDiagnostic: boolean
}

export interface SubjectHome {
  course: CourseStructure
  allLessons: FlatLesson[]
  /** Progress rows scoped to this subject's lessons only */
  subjectProgress: HomeProgressRow[]
  scoreByLesson: Map<string, number>
  estimatedScore: EstimatedApScore
  weakItems: WeakConceptItem[]
  mission: SubjectMission | null
  completedCount: number
  totalLessons: number
  /** Most recent progress.last_seen in this subject (ISO) or null */
  lastActiveAt: string | null
  daysToExam: number | null
}

/** Normalizes stored lesson scores (legacy 0–10 or 0–100) to 0–100. */
export function normalizeLessonScore(raw: number | null | undefined): number {
  const v = raw ?? 0
  return v > 0 && v <= 10 ? v * 10 : Math.min(100, Math.max(0, v))
}

/**
 * Pure builder shared by /dashboard (subject cards + mission) and
 * /subjects/[subjectSlug] (full subject page). Everything is scoped to the
 * subject's own lessons so predicted scores never mix subjects.
 */
export function buildSubjectHome(
  course: CourseStructure,
  allProgressRows: HomeProgressRow[],
  studentTodayIso?: string
): SubjectHome {
  const units = course.units
  const allLessons: FlatLesson[] = units.flatMap((u) =>
    u.lessons.map((l) => ({ ...l, unitId: u.id, unitTitle: u.title }))
  )
  const lessonLookup = new Map(allLessons.map((l) => [l.id, l]))
  const subjectProgress = allProgressRows.filter((r) => lessonLookup.has(r.lesson_id))

  const scoreByLesson = new Map(
    subjectProgress.map((r) => [r.lesson_id, normalizeLessonScore(r.score)])
  )
  const estimatedScore = estimateApScore(allLessons.length, subjectProgress)

  const weakItems: WeakConceptItem[] = []
  const seen = new Set<string>()
  for (const row of subjectProgress) {
    const meta = lessonLookup.get(row.lesson_id)
    if (!meta || !Array.isArray(row.weak_concepts)) continue
    for (const concept of row.weak_concepts) {
      const clean = concept?.trim()
      if (!clean) continue
      const key = `${row.lesson_id}::${clean.toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)
      weakItems.push({
        concept: clean,
        lessonId: row.lesson_id,
        unitId: meta.unitId,
        lessonTitle: meta.title,
      })
    }
  }

  const nextIncomplete = allLessons.find((l) => !l.isCompleted)
  const weakResurface = weakItems.length > 0 ? lessonLookup.get(weakItems[0].lessonId) : undefined
  const missionLesson = nextIncomplete ?? weakResurface ?? allLessons[0]

  let mission: SubjectMission | null = null
  if (missionLesson) {
    const reason = !estimatedScore.hasData
      ? 'Take this 7-minute check to get your first score estimate.'
      : nextIncomplete
      ? weakItems.length > 0 && weakResurface?.id === nextIncomplete.id
        ? `Resurfaced to fix: ${weakItems[0].concept}`
        : `Next in your ${course.subjectTitle} sequence.`
      : weakItems.length > 0
      ? `Targeted review for: ${weakItems[0].concept}`
      : 'All lessons complete — run a quick refresher to stay sharp.'
    mission = { lesson: missionLesson, reason, isDiagnostic: !estimatedScore.hasData }
  }

  const lastActiveAt =
    subjectProgress
      .map((r) => r.last_seen)
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop() ?? null

  const examDate = resolveExamDate(course.subjectSlug, course.examDate)

  return {
    course,
    allLessons,
    subjectProgress,
    scoreByLesson,
    estimatedScore,
    weakItems,
    mission,
    completedCount: allLessons.filter((l) => l.isCompleted).length,
    totalLessons: allLessons.length,
    lastActiveAt,
    daysToExam: examDate ? getDaysUntilExam(examDate, studentTodayIso) : null,
  }
}
