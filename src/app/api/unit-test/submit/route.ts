import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { estimateApScore } from '@/lib/scoring/estimate-ap-score'

export const TEST_OUT_THRESHOLD_PCT = 80
export const UNIT_TEST_PASS_XP = 50
export const UNIT_TEST_ATTEMPT_XP = 20

interface SubmittedAnswer {
  problemId: string
  selectedIndex: number | null
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: {
    subjectSlug?: unknown
    unitId?: unknown
    answers?: unknown
    elapsedSeconds?: unknown
  }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const subjectSlug = typeof body.subjectSlug === 'string' ? body.subjectSlug : ''
  const unitId = typeof body.unitId === 'string' ? body.unitId : ''
  const rawAnswers = Array.isArray(body.answers) ? (body.answers as SubmittedAnswer[]) : []
  const elapsedSeconds = typeof body.elapsedSeconds === 'number' ? Math.max(0, Math.round(body.elapsedSeconds)) : 0

  if (!subjectSlug || !unitId || rawAnswers.length === 0) {
    return Response.json(
      { error: 'subjectSlug, unitId, and answers are required' },
      { status: 400 }
    )
  }

  const problemIds = rawAnswers.map((a) => a.problemId).filter((id) => typeof id === 'string')

  // Fetch subject + all lessons in this subject for before/after score estimate
  const { data: subject } = await supabase
    .from('subjects')
    .select('id')
    .eq('slug', subjectSlug)
    .single()
  if (!subject) {
    return Response.json({ error: 'Subject not found' }, { status: 404 })
  }

  const { data: subjectUnits } = await supabase
    .from('units')
    .select('id')
    .eq('subject_id', subject.id)
  const subjectUnitIds = (subjectUnits ?? []).map((u) => u.id)

  const { data: subjectLessons } = await supabase
    .from('lessons')
    .select('id, unit_id, title, ap_topic, order_num')
    .in('unit_id', subjectUnitIds)
    .order('order_num', { ascending: true })

  const allSubjectLessons = subjectLessons ?? []
  const unitLessons = allSubjectLessons.filter((l) => l.unit_id === unitId)
  if (unitLessons.length === 0) {
    return Response.json({ error: 'Unit not found' }, { status: 404 })
  }

  const subjectLessonIds = allSubjectLessons.map((l) => l.id)
  const { data: existingProgressRows } = await supabase
    .from('progress')
    .select('lesson_id, completed, score, attempts, xp_earned, weak_concepts')
    .eq('user_id', user.id)
    .in('lesson_id', subjectLessonIds)

  const beforeProgress = existingProgressRows ?? []
  const scoreBefore = estimateApScore(allSubjectLessons.length, beforeProgress)

  // Fetch problems WITH correct_index server-side
  let { data: problems, error: probErr } = await supabase
    .from('problems')
    .select('id, lesson_id, correct_index, explanation, concept, mistake_type')
    .in('id', problemIds)

  if (probErr) {
    const fallback = await supabase
      .from('problems')
      .select('id, lesson_id, correct_index, explanation, concept')
      .in('id', problemIds)
    problems = (fallback.data ?? []).map((p) => ({ ...p, mistake_type: null }))
    probErr = fallback.error
  }

  if (probErr || !problems) {
    return Response.json({ error: 'Could not load problems' }, { status: 500 })
  }

  const probMap = new Map(problems.map((p) => [p.id, p]))
  const existingByLesson = new Map(beforeProgress.map((r) => [r.lesson_id, r]))

  let totalCorrect = 0
  const missedConceptsByLesson = new Map<string, string[]>()
  const statsByLesson = new Map<string, { correct: number; total: number }>()

  const questionResults = rawAnswers.map((ans) => {
    const prob = probMap.get(ans.problemId)
    if (!prob) {
      return {
        problemId: ans.problemId,
        lessonId: '',
        selectedIndex: ans.selectedIndex,
        correctIndex: -1,
        correct: false,
        explanation: '',
        mistakeType: null as string | null,
      }
    }

    const correct = ans.selectedIndex !== null && ans.selectedIndex === prob.correct_index
    if (correct) totalCorrect += 1

    const cur = statsByLesson.get(prob.lesson_id) ?? { correct: 0, total: 0 }
    cur.total += 1
    if (correct) cur.correct += 1
    statsByLesson.set(prob.lesson_id, cur)

    const diag = !correct
      ? prob.mistake_type?.trim() || prob.concept?.trim() || null
      : null
    if (diag) {
      const list = missedConceptsByLesson.get(prob.lesson_id) ?? []
      if (!list.includes(diag)) list.push(diag)
      missedConceptsByLesson.set(prob.lesson_id, list)
    }

    return {
      problemId: prob.id,
      lessonId: prob.lesson_id,
      selectedIndex: ans.selectedIndex,
      correctIndex: prob.correct_index,
      correct,
      explanation: prob.explanation ?? '',
      mistakeType: diag,
    }
  })

  const totalQuestions = rawAnswers.length
  const scorePct = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0
  const passed = scorePct >= TEST_OUT_THRESHOLD_PCT

  // Ensure profiles row exists
  await supabase
    .from('profiles')
    .upsert({ id: user.id, email: user.email ?? null }, { onConflict: 'id', ignoreDuplicates: true })

  // Check prior attempts for XP deduplication (defensive if table doesn't exist)
  let priorAttemptsCount = 0
  let priorPassed = false
  const { data: priorAttempts, error: priorErr } = await supabase
    .from('unit_test_attempts')
    .select('passed')
    .eq('user_id', user.id)
    .eq('unit_id', unitId)

  const attemptsTableAvailable = !priorErr
  if (attemptsTableAvailable && priorAttempts) {
    priorAttemptsCount = priorAttempts.length
    priorPassed = priorAttempts.some((a) => a.passed)
  } else {
    // Fallback heuristic if table not migrated yet: if all unit lessons were already completed, treat as retake
    priorPassed = unitLessons.every((l) => existingByLesson.get(l.id)?.completed)
  }

  let xpAwarded = 0
  if (passed && !priorPassed) {
    xpAwarded = priorAttemptsCount > 0 ? UNIT_TEST_PASS_XP - UNIT_TEST_ATTEMPT_XP : UNIT_TEST_PASS_XP
  } else if (!passed && priorAttemptsCount === 0 && !priorPassed) {
    xpAwarded = UNIT_TEST_ATTEMPT_XP
  }

  // Persist progress per lesson in the unit
  const nowIso = new Date().toISOString()
  for (const lesson of unitLessons) {
    const existing = existingByLesson.get(lesson.id)
    const newMissed = missedConceptsByLesson.get(lesson.id) ?? []
    const mergedWeak = Array.from(
      new Set([...((existing?.weak_concepts as string[] | null) ?? []), ...newMissed])
    ).slice(0, 20)

    if (passed) {
      // Test-out rule: mark complete with test score ONLY if not already completed with a higher score
      const existingScore = existing?.score ?? 0
      const nextScore = Math.max(existingScore, scorePct)
      await supabase.from('progress').upsert(
        {
          user_id: user.id,
          lesson_id: lesson.id,
          completed: true,
          score: nextScore,
          attempts: (existing?.attempts ?? 0) + 1,
          xp_earned: existing?.xp_earned ?? 0,
          weak_concepts: mergedWeak,
          last_seen: nowIso,
        },
        { onConflict: 'user_id,lesson_id' }
      )
    } else if (newMissed.length > 0 || existing) {
      // Below threshold: lessons stay incomplete, missed concepts still added to Mistake Notebook
      await supabase.from('progress').upsert(
        {
          user_id: user.id,
          lesson_id: lesson.id,
          completed: existing?.completed ?? false,
          score: existing?.score ?? 0,
          attempts: (existing?.attempts ?? 0) + (newMissed.length > 0 ? 1 : 0),
          xp_earned: existing?.xp_earned ?? 0,
          weak_concepts: mergedWeak,
          last_seen: nowIso,
        },
        { onConflict: 'user_id,lesson_id' }
      )
    }
  }

  // Record attempt in unit_test_attempts if table exists
  if (attemptsTableAvailable) {
    await supabase.from('unit_test_attempts').insert({
      user_id: user.id,
      unit_id: unitId,
      score_pct: scorePct,
      correct_count: totalCorrect,
      total_count: totalQuestions,
      passed,
      xp_awarded: xpAwarded,
      elapsed_seconds: elapsedSeconds,
    })
  }

  // Update daily_activity best-effort
  if (xpAwarded > 0) {
    const today = nowIso.slice(0, 10)
    const { data: dayRow, error: dayErr } = await supabase
      .from('daily_activity')
      .select('missions_completed, xp_earned')
      .eq('user_id', user.id)
      .eq('activity_date', today)
      .single()
    if (!dayErr || dayErr.code === 'PGRST116') {
      await supabase.from('daily_activity').upsert(
        {
          user_id: user.id,
          activity_date: today,
          missions_completed: (dayRow?.missions_completed ?? 0) + (passed ? 1 : 0),
          xp_earned: (dayRow?.xp_earned ?? 0) + xpAwarded,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,activity_date' }
      )
    }
  }

  // Re-fetch progress for accurate scoreBefore -> scoreAfter
  const { data: afterProgressRows } = await supabase
    .from('progress')
    .select('lesson_id, completed, score, attempts')
    .eq('user_id', user.id)
    .in('lesson_id', subjectLessonIds)

  const scoreAfter = estimateApScore(allSubjectLessons.length, afterProgressRows ?? [])

  // Per-lesson breakdown
  const lessonBreakdown = unitLessons.map((l) => {
    const st = statsByLesson.get(l.id) ?? { correct: 0, total: 0 }
    const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0
    const status: 'strong' | 'shaky' | 'weak' | 'untested' =
      st.total === 0 ? 'untested' : pct >= 75 ? 'strong' : pct >= 50 ? 'shaky' : 'weak'
    return {
      lessonId: l.id,
      title: l.title,
      apTopic: l.ap_topic,
      correct: st.correct,
      total: st.total,
      pct,
      status,
    }
  })

  const weakestLesson = [...lessonBreakdown]
    .filter((b) => b.total > 0)
    .sort((a, b) => a.pct - b.pct)[0] ?? lessonBreakdown[0]

  revalidatePath('/dashboard')
  revalidatePath('/subjects', 'layout')
  revalidatePath('/learn', 'layout')

  return Response.json({
    scorePct,
    totalCorrect,
    totalQuestions,
    passed,
    thresholdPct: TEST_OUT_THRESHOLD_PCT,
    xpAwarded,
    questionResults,
    lessonBreakdown,
    weakestLesson: weakestLesson
      ? {
          lessonId: weakestLesson.lessonId,
          title: weakestLesson.title,
          href: `/learn/${subjectSlug}/${unitId}/${weakestLesson.lessonId}`,
        }
      : null,
    scoreBefore: { band: scoreBefore.band, rawScore: scoreBefore.rawScore },
    scoreAfter: { band: scoreAfter.band, rawScore: scoreAfter.rawScore },
    missedConcepts: Array.from(new Set(Array.from(missedConceptsByLesson.values()).flat())),
  })
}
