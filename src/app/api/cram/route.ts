import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getActiveCramPlan } from '@/lib/queries/cram'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'
import {
  generateCramPlan,
  testDateFromHorizon,
  type CramHorizon,
  type CramLessonInput,
  type CramPlan,
} from '@/lib/cram/cram-plan'
import { normalizeLessonScore } from '@/lib/subject/build-subject-home'

function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    Boolean(err.message && /does not exist|schema cache/i.test(err.message))
  )
}

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const subjectSlug = request.nextUrl.searchParams.get('subjectSlug') ?? ''
  if (!subjectSlug) {
    return Response.json({ error: 'subjectSlug is required' }, { status: 400 })
  }

  const res = await getActiveCramPlan(user.id, subjectSlug)
  return Response.json({
    plan: res.plan,
    storage: res.tableAvailable ? 'supabase' : 'local_fallback',
  })
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { subjectSlug?: unknown; unitId?: unknown; horizon?: unknown }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const subjectSlug = typeof body.subjectSlug === 'string' ? body.subjectSlug.trim() : ''
  const unitId = typeof body.unitId === 'string' ? body.unitId.trim() : ''
  const horizon = body.horizon as CramHorizon
  if (
    !subjectSlug ||
    !unitId ||
    (horizon !== 'tomorrow' && horizon !== '3days' && horizon !== 'week')
  ) {
    return Response.json(
      { error: 'subjectSlug, unitId, and horizon (tomorrow|3days|week) are required' },
      { status: 400 }
    )
  }

  // Verify subject <-> unit match in DB
  const { data: subject } = await supabase
    .from('subjects')
    .select('id, slug')
    .eq('slug', subjectSlug)
    .single()
  if (!subject) {
    return Response.json({ error: 'Subject not found' }, { status: 404 })
  }

  const { data: unit } = await supabase
    .from('units')
    .select('id, title, subject_id')
    .eq('id', unitId)
    .eq('subject_id', subject.id)
    .single()
  if (!unit) {
    return Response.json({ error: 'Unit does not belong to this subject' }, { status: 400 })
  }

  const { data: unitLessons } = await supabase
    .from('lessons')
    .select('id, title, ap_topic, order_num')
    .eq('unit_id', unit.id)
    .order('order_num', { ascending: true })
  if (!unitLessons || unitLessons.length === 0) {
    return Response.json({ error: 'Unit has no lessons' }, { status: 400 })
  }

  const lessonIds = unitLessons.map((l) => l.id)
  const { data: progressRows } = await supabase
    .from('progress')
    .select('lesson_id, completed, score, weak_concepts')
    .eq('user_id', user.id)
    .in('lesson_id', lessonIds)

  const progMap = new Map((progressRows ?? []).map((r) => [r.lesson_id, r]))
  const cramLessons: CramLessonInput[] = unitLessons.map((l) => {
    const p = progMap.get(l.id)
    return {
      id: l.id,
      title: l.title,
      apTopic: l.ap_topic ?? null,
      score: normalizeLessonScore(p?.score),
      weakConcepts: Array.isArray(p?.weak_concepts) ? p.weak_concepts : [],
      isCompleted: Boolean(p?.completed),
    }
  })

  const cookieStore = await cookies()
  const studentTodayIso = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)
  const testDate = testDateFromHorizon(horizon, studentTodayIso)

  const generated: CramPlan = generateCramPlan({
    subjectSlug,
    unitId: unit.id,
    unitTitle: unit.title,
    testDate,
    lessons: cramLessons,
    todayIso: studentTodayIso,
  })

  // Preserve already-completed dates if overwriting an existing plan for this subject
  // so resetting/re-creating a plan cannot re-farm XP on the same calendar date.
  const existing = await getActiveCramPlan(user.id, subjectSlug)
  const completedDates = new Set(
    (existing.plan?.days ?? [])
      .filter((d) => d.completed)
      .map((d) => d.dateIso)
  )
  const plan: CramPlan = {
    ...generated,
    days: generated.days.map((d) =>
      completedDates.has(d.dateIso) ? { ...d, completed: true } : d
    ),
  }

  const { error: profErr } = await supabase
    .from('profiles')
    .upsert({ id: user.id, email: user.email ?? null }, { onConflict: 'id', ignoreDuplicates: true })
  if (profErr) {
    return Response.json({ error: 'Could not verify profile' }, { status: 500 })
  }

  const { data, error } = await supabase
    .from('cram_plans')
    .upsert(
      {
        user_id: user.id,
        subject_slug: subjectSlug,
        unit_id: unit.id,
        unit_title: unit.title,
        test_date: plan.testDate,
        plan_json: plan,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,subject_slug' }
    )
    .select('id')
    .single()

  if (error) {
    if (isMissingTableError(error)) {
      return Response.json({
        plan,
        storage: 'local_fallback',
      })
    }
    return Response.json({ error: 'Could not save cram plan' }, { status: 500 })
  }

  revalidatePath('/dashboard')
  revalidatePath(`/subjects/${subjectSlug}`)

  return Response.json({
    plan: { ...plan, id: data.id },
    storage: 'supabase',
  })
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const subjectSlug = request.nextUrl.searchParams.get('subjectSlug') ?? ''
  if (!subjectSlug) {
    return Response.json({ error: 'subjectSlug is required' }, { status: 400 })
  }

  const { error } = await supabase
    .from('cram_plans')
    .delete()
    .eq('user_id', user.id)
    .eq('subject_slug', subjectSlug)

  if (error) {
    if (isMissingTableError(error)) {
      return Response.json({ ok: true, storage: 'local_fallback' })
    }
    return Response.json({ error: 'Could not delete cram plan' }, { status: 500 })
  }

  revalidatePath('/dashboard')
  revalidatePath(`/subjects/${subjectSlug}`)

  return Response.json({ ok: true, storage: 'supabase' })
}
