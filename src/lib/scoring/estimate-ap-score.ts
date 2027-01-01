export interface LessonProgressInput {
  lesson_id: string
  completed: boolean
  score: number | null
  attempts?: number | null
}

export interface EstimatedApScore {
  hasData: boolean
  band: number | null
  rawScore: number | null
  nextBand: number | null
  progressToNextPct: number
  averageMasteryPct: number
  scoredLessonsCount: number
  totalLessonsCount: number
}

/**
 * Estimates a student's AP Physics 1 score (1–5) from lesson scores and coverage
 * across all units. Replace this heuristic with an IRT/rubric model later.
 */
export function estimateApScore(
  totalLessons: number,
  progressRows: LessonProgressInput[]
): EstimatedApScore {
  const activeRows = progressRows.filter(
    (r) => r.completed || (r.score ?? 0) > 0 || (r.attempts ?? 0) > 0
  )

  if (totalLessons <= 0 || activeRows.length === 0) {
    return {
      hasData: false,
      band: null,
      rawScore: null,
      nextBand: null,
      progressToNextPct: 0,
      averageMasteryPct: 0,
      scoredLessonsCount: 0,
      totalLessonsCount: totalLessons,
    }
  }

  // Normalize each recorded score (0..100). A completed lesson with no
  // recorded score contributes coverage only — never an invented mastery.
  const scoredRows = activeRows.filter((r) => (r.score ?? 0) > 0)
  if (scoredRows.length === 0) {
    return {
      hasData: false,
      band: null,
      rawScore: null,
      nextBand: null,
      progressToNextPct: 0,
      averageMasteryPct: 0,
      scoredLessonsCount: 0,
      totalLessonsCount: totalLessons,
    }
  }
  const masterySum = scoredRows.reduce((sum, row) => {
    const raw = row.score ?? 0
    return sum + Math.min(100, raw <= 10 ? raw * 10 : raw)
  }, 0)

  const avgAttemptedMastery = masterySum / scoredRows.length
  const coverage = Math.min(1, activeRows.length / totalLessons)

  // Weighted blend: 70% mastery quality on attempted lessons + 30% curriculum coverage
  const compositePct = avgAttemptedMastery * 0.7 + coverage * 100 * 0.3
  const rawScore = Number((1 + (compositePct / 100) * 4).toFixed(2))
  const band = Math.min(5, Math.max(1, Math.round(rawScore)))
  const nextBand = band < 5 ? band + 1 : null

  // Progress toward the next integer band threshold (e.g. 2.5 -> 3.5)
  const lowerBound = band === 1 ? 1.0 : band - 0.5
  const upperBound = band === 5 ? 5.0 : band + 0.5
  const progressToNextPct =
    band === 5
      ? 100
      : Math.min(
          100,
          Math.max(0, Math.round(((rawScore - lowerBound) / (upperBound - lowerBound)) * 100))
        )

  return {
    hasData: true,
    band,
    rawScore,
    nextBand,
    progressToNextPct,
    averageMasteryPct: Math.round(avgAttemptedMastery),
    scoredLessonsCount: scoredRows.length,
    totalLessonsCount: totalLessons,
  }
}
