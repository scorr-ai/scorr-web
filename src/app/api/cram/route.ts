import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient, isServiceKeyConfigured } from '@/lib/supabase/service'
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

  const plan: CramPlan = generateCramPlan({
    subjectSlug,
    unitId: unit.id,
    unitTitle: unit.title,
    testDate,
    lessons: cramLessons,
    todayIso: studentTodayIso,
  })

  if (!isServiceKeyConfigured()) {
    return Response.json(
      { error: 'Server configuration error: SUPABASE_SERVICE_ROLE_KEY is not configured.' },
      { status: 503 }
    )
  }
  const service = createServiceClient()

  // Save via atomic SECURITY DEFINER RPC (preserves completed-date ledger across delete+recreate)
  const { data: rpcData, error: rpcErr } = await service.rpc('scorr_upsert_cram_plan', {
    p_user_id: user.id,
    p_subject_slug: subjectSlug,
    p_unit_id: unit.id,
    p_unit_title: unit.title,
    p_test_date: plan.testDate,
    p_plan_json: plan,
  })

  if (rpcErr) {
    if (isMissingTableError(rpcErr)) {
      return Response.json({
        plan,
        storage: 'local_fallback',
      })
    }
    return Response.json({ error: 'Could not save cram plan' }, { status: 500 })
  }

  revalidatePath('/dashboard')
  revalidatePath(`/subjects/${subjectSlug}`)

  const outPlan = (rpcData as { id?: string; plan?: CramPlan } | null)?.plan ?? plan
  const outId = (rpcData as { id?: string } | null)?.id

  return Response.json({
    plan: { ...outPlan, id: outId },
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

  if (!isServiceKeyConfigured()) {
    return Response.json(
      { error: 'Server configuration error: SUPABASE_SERVICE_ROLE_KEY is not configured.' },
      { status: 503 }
    )
  }
  const service = createServiceClient()
  const { error } = await service.rpc('scorr_delete_cram_plan', {
    p_user_id: user.id,
    p_subject_slug: subjectSlug,
  })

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
