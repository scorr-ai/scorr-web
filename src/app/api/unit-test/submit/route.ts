import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'
import { estimateApScore } from '@/lib/scoring/estimate-ap-score'
import { selectUnitTestFrq, selectUnitTestProblems } from '@/lib/queries/unit-test'
import type { RubricCriterion } from '@/lib/queries/lessons'

export const TEST_OUT_THRESHOLD_PCT = 80
export const UNIT_TEST_PASS_XP = 50
export const UNIT_TEST_ATTEMPT_XP = 20

interface SubmittedAnswer {
  problemId: string
  selectedIndex: number | null
}

interface FrqGradeResult {
  questionId: string
  totalScore: number
  maxScore: number
  points: { criterion: string; earned: boolean; feedback: string }[]
  overallFeedback: string
  rubric: RubricCriterion[]
  skipped: boolean
  gradingUnavailable?: boolean
}

async function gradeUnitTestFrq(
  questionText: string,
  rubric: RubricCriterion[],
  answerText: string,
  questionId: string
): Promise<FrqGradeResult> {
  const maxScore = rubric.reduce((s, r) => s + r.points, 0)
  if (!answerText.trim()) {
    return {
      questionId,
      totalScore: 0,
      maxScore,
      points: rubric.map((r) => ({
        criterion: r.criterion,
        earned: false,
        feedback: 'Skipped — no written response submitted.',
      })),
      overallFeedback: 'Skipped FRQ (0 points). Review the rubric criteria below.',
      rubric,
      skipped: true,
    }
  }

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const rubricLines = rubric
      .map((r, i) => `Point ${i + 1} (${r.points} pt${r.points > 1 ? 's' : ''}): ${r.criterion}`)
      .join('\n')

    const msg = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 800,
      system: `You are an expert AP exam grader. Grade the student's response strictly against the rubric. Respond ONLY with valid JSON: {"totalScore":<int>,"maxScore":<int>,"points":[{"criterion":"<text>","earned":<bool>,"feedback":"<1 sentence>"}],"overallFeedback":"<1-2 sentences>"}`,
      messages: [
        {
          role: 'user',
          content: `QUESTION:\n${questionText}\n\nRUBRIC (${maxScore} pts):\n${rubricLines}\n\nSTUDENT ANSWER:\n${answerText}`,
        },
      ],
    })

    const raw = msg.content[0]?.type === 'text' ? msg.content[0].text : ''
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
    const parsed = JSON.parse(cleaned) as Omit<FrqGradeResult, 'questionId' | 'rubric' | 'skipped'>
    return {
      questionId,
      totalScore: Math.min(maxScore, Math.max(0, Number(parsed.totalScore) || 0)),
      maxScore,
      points: Array.isArray(parsed.points) ? parsed.points : [],
      overallFeedback: parsed.overallFeedback ?? '',
      rubric,
      skipped: false,
    }
  } catch {
    return {
      questionId,
      totalScore: 0,
      maxScore,
      points: rubric.map((r) => ({
        criterion: r.criterion,
        earned: false,
        feedback: 'Auto-grading unavailable — compare your response against this criterion.',
      })),
      overallFeedback:
        'Auto-grading was temporarily unavailable; your written response was not penalized in your pass/fail score. Review the official rubric below.',
      rubric,
      skipped: false,
      gradingUnavailable: true,
    }
  }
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
    frqSubmission?: unknown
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
  const elapsedSeconds =
    typeof body.elapsedSeconds === 'number' ? Math.max(0, Math.round(body.elapsedSeconds)) : 0
  const frqSub =
    body.frqSubmission && typeof body.frqSubmission === 'object'
      ? (body.frqSubmission as { questionId?: unknown; answerText?: unknown })
      : null

  if (!subjectSlug || !unitId || rawAnswers.length === 0) {
    return Response.json(
      { error: 'subjectSlug, unitId, and answers are required' },
      { status: 400 }
    )
  }

  // Fetch subject + all lessons in this subject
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

  const unitLessonIds = unitLessons.map((l) => l.id)

  // Derive attemptSeed strictly server-side from recorded attempts
  let priorAttemptsCount = 0
  let priorPassed = false
  let bestAttemptPct = 0
  const { data: priorAttempts, error: priorErr } = await supabase
    .from('unit_test_attempts')
    .select('passed, score_pct')
    .eq('user_id', user.id)
    .eq('unit_id', unitId)

  const attemptsTableAvailable = !priorErr
  if (attemptsTableAvailable && priorAttempts) {
    priorAttemptsCount = priorAttempts.length
    priorPassed = priorAttempts.some((a) => a.passed)
    for (const a of priorAttempts) {
      if (a.score_pct > bestAttemptPct) bestAttemptPct = a.score_pct
    }
  }
  const attemptSeed = priorAttemptsCount + 1

  // Recompute expected problem selection server-side to validate membership, count, and no duplicates
  let { data: allUnitProblems, error: probErr } = await supabase
    .from('problems')
    .select('id, lesson_id, options, difficulty, correct_index, explanation, concept, mistake_type')
    .in('lesson_id', unitLessonIds)
    .order('difficulty', { ascending: true })

  if (probErr) {
    const fallback = await supabase
      .from('problems')
      .select('id, lesson_id, options, difficulty, correct_index, explanation, concept')
      .in('lesson_id', unitLessonIds)
      .order('difficulty', { ascending: true })
    allUnitProblems = (fallback.data ?? []).map((p) => ({ ...p, mistake_type: null }))
    probErr = fallback.error
  }

  if (probErr || !allUnitProblems) {
    return Response.json({ error: 'Could not load unit problems' }, { status: 500 })
  }

  const validUnitProblems = allUnitProblems.filter(
    (p) => Array.isArray(p.options) && p.options.length >= 2
  )
  const expectedProblems = selectUnitTestProblems(
    unitLessons,
    validUnitProblems,
    unitId,
    user.id,
    attemptSeed
  )
  const expectedIds = new Set(expectedProblems.map((p) => p.id))

  const submittedIds = rawAnswers.map((a) => a.problemId)
  const uniqueSubmitted = new Set(submittedIds)
  if (
    submittedIds.length !== expectedProblems.length ||
    uniqueSubmitted.size !== expectedProblems.length ||
    submittedIds.some((id) => typeof id !== 'string' || !expectedIds.has(id))
  ) {
    return Response.json(
      { error: 'Submitted question set does not match this unit test.' },
      { status: 400 }
    )
  }

  const subjectLessonIds = allSubjectLessons.map((l) => l.id)
  const { data: existingProgressRows } = await supabase
    .from('progress')
    .select('lesson_id, completed, score, attempts, xp_earned, weak_concepts')
    .eq('user_id', user.id)
    .in('lesson_id', subjectLessonIds)

  const beforeProgress = existingProgressRows ?? []
  const scoreBefore = estimateApScore(allSubjectLessons.length, beforeProgress)

  const probMap = new Map(expectedProblems.map((p) => [p.id, p]))
  const existingByLesson = new Map(beforeProgress.map((r) => [r.lesson_id, r]))

  let totalCorrect = 0
  const missedConceptsByLesson = new Map<string, string[]>()
  const statsByLesson = new Map<string, { correct: number; total: number }>()

  const questionResults = rawAnswers.map((ans) => {
    const prob = probMap.get(ans.problemId)!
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

  // Validate FRQ matches the exact FRQ served for this unit/attemptSeed
  const { data: unitFrqs } = await supabase
    .from('past_exam_questions')
    .select('id, lesson_id, question_text, rubric')
    .in('lesson_id', unitLessonIds)
    .order('year', { ascending: false })
    .order('id', { ascending: true })
    .limit(10)

  const expectedFrq = selectUnitTestFrq(unitFrqs ?? [], attemptSeed)
  if (expectedFrq) {
    if (!frqSub || frqSub.questionId !== expectedFrq.id) {
      return Response.json(
        { error: 'Expected FRQ submission for this unit test.' },
        { status: 400 }
      )
    }
  } else if (frqSub && typeof frqSub.questionId === 'string') {
    return Response.json(
      { error: 'No FRQ belongs to this unit test.' },
      { status: 400 }
    )
  }

  let frqResult: FrqGradeResult | null = null
  if (expectedFrq && frqSub) {
    const rubric = (expectedFrq.rubric ?? []) as RubricCriterion[]
    const answerText = typeof frqSub.answerText === 'string' ? frqSub.answerText : ''
    frqResult = await gradeUnitTestFrq(
      expectedFrq.question_text,
      rubric,
      answerText,
      expectedFrq.id
    )
    if (frqResult.gradingUnavailable) {
      return Response.json(
        {
          error:
            'FRQ grading is temporarily unavailable. Your answers are preserved — please retry submitting in a moment.',
          retryable: true,
        },
        { status: 503 }
      )
    }
  }

  const totalMcq = rawAnswers.length
  const frqMax = frqResult ? frqResult.maxScore : 0
  const frqEarned = frqResult ? frqResult.totalScore : 0
  const totalPoints = totalMcq + frqMax
  const earnedPoints = totalCorrect + frqEarned
  const scorePct = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0
  if (scorePct > bestAttemptPct) bestAttemptPct = scorePct

  const minQuestionsForTestOut = Math.max(4, unitLessons.length)
  const testOutEligible = totalMcq >= minQuestionsForTestOut
  const passed = scorePct >= TEST_OUT_THRESHOLD_PCT && testOutEligible

  const { error: profErr } = await supabase
    .from('profiles')
    .upsert({ id: user.id, email: user.email ?? null }, { onConflict: 'id', ignoreDuplicates: true })
  if (profErr) {
    return Response.json({ error: 'Could not verify profile' }, { status: 500 })
  }

  if (!attemptsTableAvailable) {
    priorPassed = unitLessons.every((l) => existingByLesson.get(l.id)?.completed)
  }

  let xpAwarded = 0
  if (attemptsTableAvailable) {
    if (passed && !priorPassed) {
      xpAwarded = priorAttemptsCount > 0 ? UNIT_TEST_PASS_XP - UNIT_TEST_ATTEMPT_XP : UNIT_TEST_PASS_XP
    } else if (!passed && priorAttemptsCount === 0 && !priorPassed) {
      xpAwarded = UNIT_TEST_ATTEMPT_XP
    }
  } else {
    // Without unit_test_attempts table, never award repeatable failed-attempt XP
    if (passed && !priorPassed) {
      xpAwarded = UNIT_TEST_PASS_XP
    }
  }

  // Insert attempt FIRST so concurrent/retried submits see it before XP is awarded
  if (attemptsTableAvailable) {
    const { error: insErr } = await supabase.from('unit_test_attempts').insert({
      user_id: user.id,
      unit_id: unitId,
      score_pct: scorePct,
      correct_count: totalCorrect,
      total_count: totalMcq,
      passed,
      xp_awarded: xpAwarded,
      elapsed_seconds: elapsedSeconds,
    })
    if (insErr) {
      return Response.json({ error: 'Could not record unit test attempt' }, { status: 500 })
    }
  }

  const nowIso = new Date().toISOString()
  const anchorLessonId = unitLessons[0].id

  for (const lesson of unitLessons) {
    const existing = existingByLesson.get(lesson.id)
    const newMissed = missedConceptsByLesson.get(lesson.id) ?? []
    const mergedWeak = Array.from(
      new Set([...((existing?.weak_concepts as string[] | null) ?? []), ...newMissed])
    ).slice(0, 20)

    const bonusXp = lesson.id === anchorLessonId ? xpAwarded : 0

    if (passed) {
      const existingScore = existing?.score ?? 0
      const nextScore = Math.max(existingScore, scorePct)
      const { error: upErr } = await supabase.from('progress').upsert(
        {
          user_id: user.id,
          lesson_id: lesson.id,
          completed: true,
          score: nextScore,
          attempts: (existing?.attempts ?? 0) + 1,
          xp_earned: (existing?.xp_earned ?? 0) + bonusXp,
          weak_concepts: mergedWeak,
          last_seen: nowIso,
        },
        { onConflict: 'user_id,lesson_id' }
      )
      if (upErr) {
        return Response.json({ error: 'Could not save lesson progress' }, { status: 500 })
      }
    } else if (newMissed.length > 0 || existing || bonusXp > 0) {
      const { error: upErr } = await supabase.from('progress').upsert(
        {
          user_id: user.id,
          lesson_id: lesson.id,
          completed: existing?.completed ?? false,
          score: existing?.score ?? 0,
          attempts: (existing?.attempts ?? 0) + (newMissed.length > 0 ? 1 : 0),
          xp_earned: (existing?.xp_earned ?? 0) + bonusXp,
          weak_concepts: mergedWeak,
          last_seen: nowIso,
        },
        { onConflict: 'user_id,lesson_id' }
      )
      if (upErr) {
        return Response.json({ error: 'Could not save mistake notebook' }, { status: 500 })
      }
    }
  }

  const cookieStore = await cookies()
  const studentTodayIso = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)

  if (xpAwarded > 0) {
    const today = studentTodayIso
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

  // Only complete a cram plan's final day if this test matches its unit AND the final day is due today or earlier
  const { data: cramRow } = await supabase
    .from('cram_plans')
    .select('id, unit_id, plan_json')
    .eq('user_id', user.id)
    .eq('subject_slug', subjectSlug)
    .maybeSingle()
  if (cramRow && cramRow.unit_id === unitId && cramRow.plan_json) {
    const planJson = cramRow.plan_json as {
      days?: Array<{ kind: string; dateIso: string; completed: boolean }>
    }
    if (Array.isArray(planJson.days)) {
      const hasDueFinalDay = planJson.days.some(
        (d) => d.kind === 'unit-test' && d.dateIso <= studentTodayIso
      )
      if (hasDueFinalDay) {
        const updatedPlan = {
          ...planJson,
          days: planJson.days.map((d) =>
            d.kind === 'unit-test' && d.dateIso <= studentTodayIso
              ? { ...d, completed: true }
              : d
          ),
        }
        await supabase
          .from('cram_plans')
          .update({ plan_json: updatedPlan, updated_at: nowIso })
          .eq('id', cramRow.id)
      }
    }
  }

  const { data: afterProgressRows } = await supabase
    .from('progress')
    .select('lesson_id, completed, score, attempts')
    .eq('user_id', user.id)
    .in('lesson_id', subjectLessonIds)

  const scoreAfter = estimateApScore(allSubjectLessons.length, afterProgressRows ?? [])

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

  const weakestLesson =
    [...lessonBreakdown].filter((b) => b.total > 0).sort((a, b) => a.pct - b.pct)[0] ??
    lessonBreakdown[0]

  revalidatePath('/dashboard')
  revalidatePath('/subjects', 'layout')
  revalidatePath('/learn', 'layout')

  return Response.json({
    scorePct,
    bestAttemptPct,
    totalCorrect,
    totalQuestions: totalMcq,
    frqResult,
    passed,
    testOutEligible,
    minQuestionsForTestOut,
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
