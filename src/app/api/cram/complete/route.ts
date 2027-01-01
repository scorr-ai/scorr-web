import { createHash } from 'node:crypto'
import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient, isServiceKeyConfigured } from '@/lib/supabase/service'
import { getActiveCramPlan } from '@/lib/queries/cram'
import { isCramPlanExpired } from '@/lib/cram/cram-plan'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'

const CRAM_DAY_XP = 15

interface AnsweredEntry {
  problemId: string
  selectedIndex: number | null
  revealed?: boolean
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  let body: {
    subjectSlug?: unknown
    unitId?: unknown
    dayIndex?: unknown
    answeredProblems?: unknown
    frqQuestionId?: unknown
    frqAnswerText?: unknown
    weakConcepts?: unknown
  }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const subjectSlug = typeof body.subjectSlug === 'string' ? body.subjectSlug : ''
  const unitId = typeof body.unitId === 'string' ? body.unitId : ''
  const dayIndex = typeof body.dayIndex === 'number' ? Math.floor(body.dayIndex) : 0
  const rawAnswered = Array.isArray(body.answeredProblems)
    ? (body.answeredProblems as AnsweredEntry[])
    : []
  const frqQuestionId = typeof body.frqQuestionId === 'string' ? body.frqQuestionId : null
  const frqAnswerText = typeof body.frqAnswerText === 'string' ? body.frqAnswerText.trim() : ''
  if (!subjectSlug || !unitId || dayIndex < 1) {
    return Response.json(
      { error: 'subjectSlug, unitId, and dayIndex are required' },
      { status: 400 }
    )
  }

  const validAnswered = rawAnswered.filter(
    (a) =>
      typeof a.selectedIndex === 'number' &&
      Number.isInteger(a.selectedIndex) &&
      a.selectedIndex >= 0 &&
      a.selectedIndex <= 10 &&
      !a.revealed
  )
  const hasFrqProof = Boolean(frqQuestionId && frqAnswerText.length >= 40)
  const hasProblemProof = validAnswered.length >= 3
  if (!hasProblemProof && !hasFrqProof) {
    return Response.json(
      { error: 'Answer at least 3 served questions without reveal (or submit a ≥40-character FRQ response) to complete this cram day.' },
      { status: 400 }
    )
  }

  const answeredIds = validAnswered.map((a) => a.problemId)
  if (
    answeredIds.some((id) => typeof id !== 'string' || !id) ||
    new Set(answeredIds).size !== answeredIds.length
  ) {
    return Response.json(
      { error: 'Duplicate or invalid problem IDs in submission.' },
      { status: 400 }
    )
  }

  const cookieStore = await cookies()
  const studentTodayIso = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)

  const { plan, tableAvailable } = await getActiveCramPlan(user.id, subjectSlug)
  if (!tableAvailable) {
    return Response.json(
      { error: 'Cram plan table is not available yet — cannot persist cram XP.' },
      { status: 503 }
    )
  }
  if (!plan || plan.unitId !== unitId) {
    return Response.json(
      { error: 'No active cram plan found for this unit.' },
      { status: 404 }
    )
  }
  if (isCramPlanExpired(plan, studentTodayIso)) {
    return Response.json({ error: 'This cram plan has expired.' }, { status: 400 })
  }

  const targetDay = plan.days.find((d) => d.dayIndex === dayIndex)
  if (!targetDay) {
    return Response.json({ error: 'Cram day not found in plan.' }, { status: 404 })
  }
  if (targetDay.kind === 'unit-test') {
    return Response.json(
      { error: 'The final unit-test day can only be completed by submitting the unit test.' },
      { status: 400 }
    )
  }
  if (targetDay.dateIso !== studentTodayIso) {
    return Response.json(
      { error: `Only today's scheduled cram day (${targetDay.dateIso}) can be completed.` },
      { status: 403 }
    )
  }
  if (targetDay.completed) {
    return Response.json(
      { error: `Day ${dayIndex} is already completed.` },
      { status: 409 }
    )
  }

  if (!isServiceKeyConfigured()) {
    return Response.json(
      { error: 'Server configuration error: SUPABASE_SERVICE_ROLE_KEY is not configured.' },
      { status: 503 }
    )
  }
  const service = createServiceClient()

  const { data: unitLessons } = await service
    .from('lessons')
    .select('id')
    .eq('unit_id', unitId)
    .order('order_num', { ascending: true })
  const unitLessonIds = (unitLessons ?? []).map((l) => l.id)
  if (unitLessonIds.length === 0) {
    return Response.json({ error: 'Unit has no lessons.' }, { status: 400 })
  }

  const dayLessonSet = new Set(
    targetDay.lessonIds.filter((lid) => unitLessonIds.includes(lid))
  )
  const allowedLessons = dayLessonSet.size > 0 ? Array.from(dayLessonSet) : unitLessonIds

  let correctCount = 0
  // Derive weak concepts strictly server-side from wrong/revealed answers (ignore client-supplied list)
  const derivedWeakConcepts = new Set<string>()

  if (answeredIds.length > 0) {
    // Reject if fewer than 3 fresh (not previously used) problems are submitted without FRQ proof
    const { data: priorUses } = await service
      .from('cram_problem_uses')
      .select('problem_id, used_date')
      .eq('user_id', user.id)
      .eq('subject_slug', subjectSlug)
      .in('problem_id', answeredIds)

    const priorUsedBeforeToday = new Set(
      (priorUses ?? [])
        .filter((u) => u.used_date !== studentTodayIso)
        .map((u) => u.problem_id)
    )
    const freshProblemCount = answeredIds.filter((id) => !priorUsedBeforeToday.has(id)).length
    if (freshProblemCount < Math.min(3, answeredIds.length) && !hasFrqProof) {
      return Response.json(
        { error: 'These problems were already used to complete an earlier cram day.' },
        { status: 400 }
      )
    }

    const { data: probs } = await service
      .from('problems')
      .select('id, correct_index, lesson_id, concept, mistake_type')
      .in('id', answeredIds)
      .in('lesson_id', allowedLessons)

    if (!probs || probs.length !== answeredIds.length) {
      return Response.json(
        { error: 'Submitted problem IDs do not match this cram day.' },
        { status: 400 }
      )
    }

    const probMap = new Map(probs.map((p) => [p.id, p]))
    for (const ans of validAnswered) {
      const p = probMap.get(ans.problemId)
      if (!p) continue
      if (ans.selectedIndex === p.correct_index) {
        correctCount += 1
      } else {
        const diag = p.mistake_type?.trim() || p.concept?.trim()
        if (diag) derivedWeakConcepts.add(diag)
      }
    }
  }

  if (answeredIds.length >= 3 && correctCount < 1 && !hasFrqProof) {
    return Response.json(
      { error: 'Get at least 1 question right (or submit a ≥40-character FRQ response) to complete this cram day.' },
      { status: 400 }
    )
  }

  let frqHashMarker: string | null = null
  let shouldRecordFrq = false
  if (frqQuestionId) {
    const { data: matchedFrq } = await service
      .from('past_exam_questions')
      .select('id')
      .eq('id', frqQuestionId)
      .in('lesson_id', allowedLessons)
      .maybeSingle()
    if (!matchedFrq) {
      return Response.json(
        { error: 'Submitted FRQ does not match this cram day.' },
        { status: 400 }
      )
    }

    // Prevent reusing the exact same FRQ response across different days as sole proof
    if (hasFrqProof && (answeredIds.length < 3 || correctCount < 1)) {
      const normalizedFrq = frqAnswerText.trim().toLowerCase().replace(/\s+/g, ' ')
      const hash = createHash('sha256').update(normalizedFrq).digest('hex')
      frqHashMarker = `cram-frq:${hash}`
      const { data: priorFrqs } = await service
        .from('past_exam_attempts')
        .select('answer_text, overall_feedback, created_at')
        .eq('user_id', user.id)
        .eq('question_id', frqQuestionId)
      const reused = (priorFrqs ?? []).some((r) => {
        const isEarlierDay = r.created_at.slice(0, 10) !== studentTodayIso
        if (!isEarlierDay) return false
        if (r.overall_feedback === frqHashMarker) return true
        return (
          typeof r.answer_text === 'string' &&
          r.answer_text.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedFrq
        )
      })
      if (reused) {
        return Response.json(
          { error: 'This FRQ response was already used on an earlier day. Write a fresh response or answer 3 MCQs.' },
          { status: 400 }
        )
      }

      const alreadyRecordedToday = (priorFrqs ?? []).some(
        (r) =>
          r.created_at.slice(0, 10) === studentTodayIso &&
          (r.overall_feedback === frqHashMarker ||
            (typeof r.answer_text === 'string' &&
              r.answer_text.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedFrq))
      )
      shouldRecordFrq = !alreadyRecordedToday
    }
  }

  const weakArray = Array.from(derivedWeakConcepts).slice(0, 20)

  const { data: rpcRes, error: rpcErr } = await service.rpc('scorr_complete_cram_day', {
    p_user_id: user.id,
    p_subject_slug: subjectSlug,
    p_unit_id: unitId,
    p_day_index: dayIndex,
    p_today_iso: studentTodayIso,
    p_xp: CRAM_DAY_XP,
    p_first_lesson_id: unitLessonIds[0],
    p_problem_ids: answeredIds,
    p_weak_concepts: weakArray,
  })

  if (rpcErr) {
    return Response.json(
      { error: rpcErr.message || 'Could not complete cram day.' },
      { status: 400 }
    )
  }

  // Record FRQ submission in past_exam_attempts AFTER successful completion RPC
  if (frqQuestionId && shouldRecordFrq && frqHashMarker) {
    const { error: frqInsertErr } = await service.from('past_exam_attempts').insert({
      user_id: user.id,
      question_id: frqQuestionId,
      answer_text: frqAnswerText,
      total_score: null,
      max_score: null,
      points_detail: [],
      overall_feedback: frqHashMarker,
    })
    if (frqInsertErr) {
      return Response.json(
        { error: 'Cram day completed, but FRQ ledger failed to record. Please retry.' },
        { status: 500 }
      )
    }
  }

  revalidatePath('/dashboard')
  revalidatePath(`/subjects/${subjectSlug}`)

  const out = rpcRes as { xpPersisted?: number; plan?: unknown } | null
  return Response.json({
    ok: true,
    correctCount,
    totalCount: answeredIds.length,
    xpPersisted: out?.xpPersisted ?? 0,
    notebookSaved: true,
    storage: 'supabase',
    plan: out?.plan ?? null,
  })
}
