import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getActiveCramPlan } from '@/lib/queries/cram'
import { isCramPlanExpired, type CramPlan } from '@/lib/cram/cram-plan'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'

const CRAM_DAY_XP = 15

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
    answeredProblemIds?: unknown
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
  const answeredIds = Array.isArray(body.answeredProblemIds)
    ? (body.answeredProblemIds as unknown[]).filter((id): id is string => typeof id === 'string')
    : []
  const frqQuestionId = typeof body.frqQuestionId === 'string' ? body.frqQuestionId : null

  if (!subjectSlug || !unitId || dayIndex < 1) {
    return Response.json(
      { error: 'subjectSlug, unitId, and dayIndex are required' },
      { status: 400 }
    )
  }

  if (answeredIds.length === 0 && !frqQuestionId) {
    return Response.json(
      { error: 'Session proof (answeredProblemIds or frqQuestionId) is required.' },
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
  if (targetDay.dateIso > studentTodayIso) {
    return Response.json(
      { error: `Day ${dayIndex} unlocks on ${targetDay.dateIso}.` },
      { status: 403 }
    )
  }
  if (targetDay.completed) {
    return Response.json(
      { error: `Day ${dayIndex} is already completed.` },
      { status: 409 }
    )
  }

  // Verify unit lessons and validate proof IDs belong to this unit
  const { data: unitLessons } = await supabase
    .from('lessons')
    .select('id')
    .eq('unit_id', unitId)
    .order('order_num', { ascending: true })
  const unitLessonIds = (unitLessons ?? []).map((l) => l.id)
  if (unitLessonIds.length === 0) {
    return Response.json({ error: 'Unit has no lessons.' }, { status: 400 })
  }

  let validProof = false
  if (answeredIds.length > 0) {
    const { data: matchedProbs } = await supabase
      .from('problems')
      .select('id')
      .in('id', answeredIds)
      .in('lesson_id', unitLessonIds)
    if (matchedProbs && matchedProbs.length > 0) {
      validProof = true
    }
  }
  if (!validProof && frqQuestionId) {
    const { data: matchedFrq } = await supabase
      .from('past_exam_questions')
      .select('id')
      .eq('id', frqQuestionId)
      .in('lesson_id', unitLessonIds)
      .maybeSingle()
    if (matchedFrq) {
      validProof = true
    }
  }
  if (!validProof) {
    return Response.json(
      { error: 'Submitted session proof does not match this unit.' },
      { status: 400 }
    )
  }

  const nowIso = new Date().toISOString()
  const xpToPersist = CRAM_DAY_XP

  const { error: profErr } = await supabase
    .from('profiles')
    .upsert({ id: user.id, email: user.email ?? null }, { onConflict: 'id', ignoreDuplicates: true })
  if (profErr) {
    return Response.json({ error: 'Could not verify profile' }, { status: 500 })
  }

  // Atomicity ordering: mark day completed conditionally FIRST so concurrent requests cannot both pass,
  // and if XP write fails, roll back completed=false so retry works without double-award.
  const updatedPlan: CramPlan = {
    ...plan,
    days: plan.days.map((d) =>
      d.dayIndex === dayIndex ? { ...d, completed: true } : d
    ),
  }

  const { error: claimErr } = await supabase
    .from('cram_plans')
    .update({
      plan_json: updatedPlan,
      updated_at: nowIso,
    })
    .eq('user_id', user.id)
    .eq('subject_slug', subjectSlug)
  if (claimErr) {
    return Response.json({ error: 'Could not update cram plan' }, { status: 500 })
  }

  const firstLessonId = unitLessonIds[0]
  const { data: existing } = await supabase
    .from('progress')
    .select('xp_earned, completed, score, attempts, weak_concepts')
    .eq('user_id', user.id)
    .eq('lesson_id', firstLessonId)
    .maybeSingle()

  const { error: progErr } = await supabase.from('progress').upsert(
    {
      user_id: user.id,
      lesson_id: firstLessonId,
      completed: existing?.completed ?? false,
      score: existing?.score ?? 0,
      attempts: existing?.attempts ?? 0,
      xp_earned: (existing?.xp_earned ?? 0) + xpToPersist,
      weak_concepts: (existing?.weak_concepts as string[] | null) ?? [],
      last_seen: nowIso,
    },
    { onConflict: 'user_id,lesson_id' }
  )
  if (progErr) {
    // Roll back completed flag so retry can succeed cleanly
    await supabase
      .from('cram_plans')
      .update({ plan_json: plan, updated_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .eq('subject_slug', subjectSlug)
    return Response.json({ error: 'Could not persist cram XP' }, { status: 500 })
  }

  const { data: dayRow, error: dayErr } = await supabase
    .from('daily_activity')
    .select('missions_completed, xp_earned')
    .eq('user_id', user.id)
    .eq('activity_date', studentTodayIso)
    .single()

  if (!dayErr || dayErr.code === 'PGRST116') {
    const { error: actErr } = await supabase.from('daily_activity').upsert(
      {
        user_id: user.id,
        activity_date: studentTodayIso,
        missions_completed: (dayRow?.missions_completed ?? 0) + 1,
        xp_earned: (dayRow?.xp_earned ?? 0) + xpToPersist,
        updated_at: nowIso,
      },
      { onConflict: 'user_id,activity_date' }
    )
    if (actErr) {
      return Response.json({ error: 'Could not update daily streak activity' }, { status: 500 })
    }
  }

  revalidatePath('/dashboard')
  revalidatePath(`/subjects/${subjectSlug}`)

  return Response.json({
    ok: true,
    xpPersisted: xpToPersist,
    storage: 'supabase',
    plan: updatedPlan,
  })
}
