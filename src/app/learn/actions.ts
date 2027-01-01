'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient, isServiceKeyConfigured } from '@/lib/supabase/service'
import { revalidatePath } from 'next/cache'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'

export interface LessonCheckSubmission {
  problemId: string
  selectedIndex: number | null
  revealed?: boolean
}

export async function completeLessonAction(
  lessonId: string,
  submittedChecks: LessonCheckSubmission[] = [],
  frqQuestionId: string | null = null,
  newWeakConcepts: string[] = []
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  if (!isServiceKeyConfigured()) {
    return { error: 'Server configuration error: SUPABASE_SERVICE_ROLE_KEY is not configured.' }
  }
  // Ignore client-supplied newWeakConcepts; derive strictly server-side below.
  void newWeakConcepts

  const service = createServiceClient()

  const [{ data: lessonRow }, { data: lessonProblems }] = await Promise.all([
    service.from('lessons').select('id, xp_reward').eq('id', lessonId).single(),
    service
      .from('problems')
      .select('id, correct_index, options, concept, mistake_type')
      .eq('lesson_id', lessonId),
  ])
  if (!lessonRow) return { error: 'Lesson not found' }

  const probMap = new Map((lessonProblems ?? []).map((p) => [p.id, p]))
  const hasProblems = probMap.size > 0

  // Dedupe submitted problem IDs and grade strictly server-side
  const seen = new Set<string>()
  let correctCount = 0
  let validSubmittedCount = 0
  let unrevealedCount = 0
  const serverWeakConcepts: string[] = []
  for (const sub of submittedChecks) {
    if (!sub || typeof sub.problemId !== 'string' || seen.has(sub.problemId)) continue
    const prob = probMap.get(sub.problemId)
    if (!prob) continue
    const optsLen = Array.isArray(prob.options) ? prob.options.length : 4
    if (
      !sub.revealed &&
      (typeof sub.selectedIndex !== 'number' ||
        !Number.isInteger(sub.selectedIndex) ||
        sub.selectedIndex < 0 ||
        sub.selectedIndex >= optsLen)
    ) {
      continue
    }
    seen.add(sub.problemId)
    validSubmittedCount += 1
    if (!sub.revealed) {
      unrevealedCount += 1
      if (sub.selectedIndex === prob.correct_index) {
        correctCount += 1
      } else {
        const diag = prob.mistake_type?.trim() || prob.concept?.trim()
        if (diag && !serverWeakConcepts.includes(diag)) serverWeakConcepts.push(diag)
      }
    } else {
      const diag = prob.mistake_type?.trim() || prob.concept?.trim()
      if (diag && !serverWeakConcepts.includes(diag)) serverWeakConcepts.push(diag)
    }
  }

  // Direct action call without answers when lesson has problems grants 0 XP & 0 score
  if (hasProblems && validSubmittedCount === 0) {
    return { error: 'Complete at least one quick check before finishing this lesson.' }
  }

  // Bites-only (lesson has no problems in DB): do NOT mark completed, award XP, or increment streak
  if (!hasProblems) {
    return {
      ok: true,
      xpEarned: 0,
      score: 0,
      streakUpdated: false,
      bitesOnly: true,
    }
  }

  // No completion XP for bites-only; revealed-all earns no base XP
  const rawBaseXp = Math.max(0, Math.min(100, lessonRow.xp_reward ?? 20))
  const checkTotal = Math.min(5, probMap.size)
  const boundedScore =
    checkTotal > 0 ? Math.min(100, Math.round((correctCount / checkTotal) * 100)) : 0
  const attemptFactor = checkTotal > 0 ? Math.min(1, validSubmittedCount / checkTotal) : 0
  const accuracyFactor = checkTotal > 0 ? Math.min(1, correctCount / checkTotal) : 0
  const allRevealed = validSubmittedCount > 0 && unrevealedCount === 0
  const baseXp = allRevealed
    ? 0
    : Math.round(rawBaseXp * attemptFactor * (0.4 + 0.6 * accuracyFactor))
  const checkXp = Math.min(25, correctCount * 5)

  // FRQ XP conditional on a graded past_exam_attempts row for this user & lesson
  let frqXp = 0
  if (frqQuestionId) {
    const { data: frqRow } = await service
      .from('past_exam_questions')
      .select('id, points')
      .eq('id', frqQuestionId)
      .eq('lesson_id', lessonId)
      .maybeSingle()
    if (frqRow) {
      const { data: attempt } = await service
        .from('past_exam_attempts')
        .select('total_score')
        .eq('user_id', user.id)
        .eq('question_id', frqRow.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (attempt && typeof attempt.total_score === 'number') {
        frqXp = Math.min(frqRow.points * 5, Math.max(0, attempt.total_score * 5))
      }
    }
  }

  // Revealed-all: do NOT mark completed, award XP, or increment streak
  if (allRevealed) {
    return {
      ok: true,
      xpEarned: 0,
      score: 0,
      streakUpdated: false,
      allRevealed: true,
    }
  }

  const serverXp = baseXp + checkXp + frqXp

  await service
    .from('profiles')
    .upsert(
      { id: user.id, email: user.email ?? null },
      { onConflict: 'id', ignoreDuplicates: true }
    )

  const { data: existing } = await service
    .from('progress')
    .select('completed, xp_earned, score, weak_concepts')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .single()

  // Prevent double-counting XP or lowering best score on revisit
  const bestXp = Math.max(existing?.xp_earned ?? 0, serverXp)
  const bestScore = Math.max(existing?.score ?? 0, boundedScore)
  const deltaXp = Math.max(0, bestXp - (existing?.xp_earned ?? 0))
  const isFirstCompletion = !existing?.completed

  const mergedWeakConcepts = Array.from(
    new Set([
      ...((existing?.weak_concepts as string[] | null) ?? []),
      ...serverWeakConcepts,
    ])
  ).slice(0, 20)

  const { error: progressError } = await service.from('progress').upsert(
    {
      user_id: user.id,
      lesson_id: lessonId,
      completed: true,
      xp_earned: bestXp,
      score: bestScore,
      weak_concepts: mergedWeakConcepts,
      last_seen: new Date().toISOString(),
    },
    { onConflict: 'user_id,lesson_id' }
  )

  if (progressError) {
    return { error: 'Could not save progress' }
  }

  let streakUpdated = false
  if (isFirstCompletion || deltaXp > 0) {
    const cookieStore = await cookies()
    const today = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)
    const { data: dayRow, error: dayErr } = await service
      .from('daily_activity')
      .select('missions_completed, xp_earned')
      .eq('user_id', user.id)
      .eq('activity_date', today)
      .single()

    if (!dayErr || dayErr.code === 'PGRST116') {
      const { error: actErr } = await service.from('daily_activity').upsert(
        {
          user_id: user.id,
          activity_date: today,
          missions_completed:
            (dayRow?.missions_completed ?? 0) + (isFirstCompletion ? 1 : 0),
          xp_earned: (dayRow?.xp_earned ?? 0) + deltaXp,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,activity_date' }
      )
      if (!actErr) streakUpdated = true
    }
  }

  revalidatePath('/dashboard')
  revalidatePath('/subjects', 'layout')
  revalidatePath('/learn', 'layout')
  return {
    ok: true,
    xpAdded: deltaXp,
    scoreSaved: bestScore,
    streakUpdated,
    alreadyCompleted: Boolean(existing?.completed),
  }
}
