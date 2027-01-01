import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { CramPlan } from '@/lib/cram/cram-plan'

export async function getActiveCramPlan(
  userId: string,
  subjectSlug: string
): Promise<{ plan: CramPlan | null; tableAvailable: boolean }> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('cram_plans')
    .select('id, subject_slug, unit_id, unit_title, test_date, created_at, plan_json')
    .eq('user_id', userId)
    .eq('subject_slug', subjectSlug)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    return { plan: null, tableAvailable: false }
  }
  if (!data) {
    return { plan: null, tableAvailable: true }
  }

  const parsed = data.plan_json as CramPlan
  return {
    plan: {
      ...parsed,
      id: data.id,
      subjectSlug: data.subject_slug,
      unitId: data.unit_id,
      unitTitle: data.unit_title,
      testDate: data.test_date,
    },
    tableAvailable: true,
  }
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

  let body: { plan?: CramPlan }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const plan = body.plan
  if (!plan || !plan.subjectSlug || !plan.unitId || !plan.testDate) {
    return Response.json({ error: 'Valid plan is required' }, { status: 400 })
  }

  await supabase
    .from('profiles')
    .upsert({ id: user.id, email: user.email ?? null }, { onConflict: 'id', ignoreDuplicates: true })

  const { data, error } = await supabase
    .from('cram_plans')
    .upsert(
      {
        user_id: user.id,
        subject_slug: plan.subjectSlug,
        unit_id: plan.unitId,
        unit_title: plan.unitTitle,
        test_date: plan.testDate,
        plan_json: plan,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,subject_slug' }
    )
    .select('id')
    .single()

  if (error) {
    // Table not migrated yet — instruct client to use labeled localStorage fallback
    return Response.json({
      plan,
      storage: 'local_fallback',
    })
  }

  revalidatePath('/dashboard')
  revalidatePath(`/subjects/${plan.subjectSlug}`)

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

  if (!error) {
    revalidatePath('/dashboard')
    revalidatePath(`/subjects/${subjectSlug}`)
  }

  return Response.json({
    ok: true,
    storage: error ? 'local_fallback' : 'supabase',
  })
}
