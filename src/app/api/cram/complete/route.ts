import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getActiveCramPlan } from '@/lib/queries/cram'
import type { CramPlan } from '@/lib/cram/cram-plan'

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
    xpEarned?: unknown
    localDate?: unknown
  }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const subjectSlug = typeof body.subjectSlug === 'string' ? body.subjectSlug : ''
  const unitId = typeof body.unitId === 'string' ? body.unitId : ''
  const dayIndex = typeof body.dayIndex === 'number' ? Math.floor(body.dayIndex) : 0
  const rawXp = typeof body.xpEarned === 'number' ? Math.max(0, Math.min(60, Math.round(body.xpEarned))) : 0
  const localDate =
    typeof body.localDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.localDate)
      ? body.localDate
      : new Date().toISOString().slice(0, 10)

  if (!subjectSlug || !unitId || dayIndex < 1) {
    return Response.json({ error: 'subjectSlug, unitId, and dayIndex are required' }, { status: 400 })
  }

  const { plan, tableAvailable } = await getActiveCramPlan(user.id, subjectSlug)
  let updatedPlan: CramPlan | null = null
  let alreadyCompletedDay = false

  if (plan && plan.unitId === unitId) {
    const targetDay = plan.days.find((d) => d.dayIndex === dayIndex)
    alreadyCompletedDay = Boolean(targetDay?.completed)
    updatedPlan = {
      ...plan,
      days: plan.days.map((d) =>
        d.dayIndex === dayIndex ? { ...d, completed: true } : d
      ),
    }

    const { error: upErr } = await supabase
      .from('cram_plans')
      .update({
        plan_json: updatedPlan,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
      .eq('subject_slug', subjectSlug)

    if (upErr) {
      return Response.json({ error: 'Could not update cram plan' }, { status: 500 })
    }
  }

  // Persist earned XP once per day (deduped if day was already completed)
  const xpToPersist = alreadyCompletedDay ? 0 : rawXp
  if (xpToPersist > 0) {
    await supabase
      .from('profiles')
      .upsert({ id: user.id, email: user.email ?? null }, { onConflict: 'id', ignoreDuplicates: true })

    // Anchor XP to the first lesson in the unit so header totalXp (sumProgressXp) updates
    const { data: firstLesson } = await supabase
      .from('lessons')
      .select('id')
      .eq('unit_id', unitId)
      .order('order_num', { ascending: true })
      .limit(1)
      .maybeSingle()

    if (firstLesson) {
      const { data: existing } = await supabase
        .from('progress')
        .select('xp_earned, completed, score, attempts, weak_concepts')
        .eq('user_id', user.id)
        .eq('lesson_id', firstLesson.id)
        .maybeSingle()

      await supabase.from('progress').upsert(
        {
          user_id: user.id,
          lesson_id: firstLesson.id,
          completed: existing?.completed ?? false,
          score: existing?.score ?? 0,
          attempts: existing?.attempts ?? 0,
          xp_earned: (existing?.xp_earned ?? 0) + xpToPersist,
          weak_concepts: (existing?.weak_concepts as string[] | null) ?? [],
          last_seen: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      )
    }

    const { data: dayRow, error: dayErr } = await supabase
      .from('daily_activity')
      .select('missions_completed, xp_earned')
      .eq('user_id', user.id)
      .eq('activity_date', localDate)
      .single()

    if (!dayErr || dayErr.code === 'PGRST116') {
      await supabase.from('daily_activity').upsert(
        {
          user_id: user.id,
          activity_date: localDate,
          missions_completed: (dayRow?.missions_completed ?? 0) + 1,
          xp_earned: (dayRow?.xp_earned ?? 0) + xpToPersist,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,activity_date' }
      )
    }
  }

  revalidatePath('/dashboard')
  revalidatePath(`/subjects/${subjectSlug}`)

  return Response.json({
    ok: true,
    xpPersisted: xpToPersist,
    storage: tableAvailable ? 'supabase' : 'local_fallback',
    plan: updatedPlan,
  })
}
