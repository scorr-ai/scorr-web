import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getActiveCramPlan, isValidCramPlanShape } from '@/lib/queries/cram'
import type { CramPlan } from '@/lib/cram/cram-plan'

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

  let body: { plan?: unknown }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!isValidCramPlanShape(body.plan)) {
    return Response.json({ error: 'Invalid cram plan payload' }, { status: 400 })
  }
  const plan: CramPlan = body.plan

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
    if (isMissingTableError(error)) {
      return Response.json({
        plan,
        storage: 'local_fallback',
      })
    }
    return Response.json({ error: 'Could not save cram plan' }, { status: 500 })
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
