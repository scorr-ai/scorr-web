import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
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

  if (!subjectSlug || !unitId || dayIndex < 1) {
    return Response.json(
      { error: 'subjectSlug, unitId, and dayIndex are required' },
      { status: 400 }
    )
  }

  if (rawAnswered.length === 0 && !frqQuestionId) {
    return Response.json(
      { error: 'Graded answers for this day are required.' },
      { status: 400 }
    )
  }

  const answeredIds = rawAnswered.map((a) => a.problemId)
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

  // Verify unit lessons and grade/validate submitted problem IDs belong to this unit
  const { data: unitLessons } = await supabase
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
  if (answeredIds.length > 0) {
    const { data: probs } = await supabase
      .from('problems')
      .select('id, correct_index, lesson_id')
      .in('id', answeredIds)
      .in('lesson_id', allowedLessons)

    if (!probs || probs.length !== answeredIds.length) {
      return Response.json(
        { error: 'Submitted problem IDs do not match this cram day.' },
        { status: 400 }
      )
    }
    const probMap = new Map(probs.map((p) => [p.id, p]))
    for (const ans of rawAnswered) {
      const p = probMap.get(ans.problemId)
      if (p && !ans.revealed && ans.selectedIndex === p.correct_index) {
        correctCount += 1
      }
    }
  }

  if (frqQuestionId) {
    const { data: matchedFrq } = await supabase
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
  }

  // Atomic RPC transaction: ledger + plan_json + progress XP + daily_activity
  const { data: rpcRes, error: rpcErr } = await supabase.rpc('scorr_complete_cram_day', {
    p_subject_slug: subjectSlug,
    p_unit_id: unitId,
    p_day_index: dayIndex,
    p_today_iso: studentTodayIso,
    p_xp: CRAM_DAY_XP,
    p_first_lesson_id: unitLessonIds[0],
  })

  if (rpcErr) {
    return Response.json(
      { error: rpcErr.message || 'Could not complete cram day.' },
      { status: 400 }
    )
  }

  revalidatePath('/dashboard')
  revalidatePath(`/subjects/${subjectSlug}`)

  const out = rpcRes as { xpPersisted?: number; plan?: unknown } | null
  return Response.json({
    ok: true,
    correctCount,
    totalCount: answeredIds.length,
    xpPersisted: out?.xpPersisted ?? 0,
    storage: 'supabase',
    plan: out?.plan ?? null,
  })
}
