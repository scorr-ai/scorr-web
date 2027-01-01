'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'

export async function completeLessonAction(
  lessonId: string,
  xpEarned: number,
  score: number,
  newWeakConcepts: string[] = []
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Ensure a profiles row exists (progress.user_id and daily_activity.user_id FK to profiles.id)
  await supabase
    .from('profiles')
    .upsert(
      { id: user.id, email: user.email ?? null },
      { onConflict: 'id', ignoreDuplicates: true }
    )

  const { data: existing } = await supabase
    .from('progress')
    .select('completed, xp_earned, score, weak_concepts')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .single()

  // Prevent double-counting XP or lowering best score on revisit
  const bestXp = Math.max(existing?.xp_earned ?? 0, xpEarned)
  const bestScore = Math.max(existing?.score ?? 0, score)
  const deltaXp = Math.max(0, bestXp - (existing?.xp_earned ?? 0))
  const isFirstCompletion = !existing?.completed

  const mergedWeakConcepts = Array.from(
    new Set([
      ...((existing?.weak_concepts as string[] | null) ?? []),
      ...newWeakConcepts.map((c) => c.trim()).filter(Boolean),
    ])
  ).slice(0, 20)

  const { error: progressError } = await supabase.from('progress').upsert(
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

  // Best-effort update to daily_activity for streak & daily mission tracking (even for 0-XP completions)
  if (isFirstCompletion || deltaXp > 0) {
    const cookieStore = await cookies()
    const today = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)
    const { data: dayRow, error: dayErr } = await supabase
      .from('daily_activity')
      .select('missions_completed, xp_earned')
      .eq('user_id', user.id)
      .eq('activity_date', today)
      .single()

    // Ignore PGRST/table-missing errors if 005_daily_activity.sql hasn't been run
    if (!dayErr || dayErr.code === 'PGRST116') {
      await supabase.from('daily_activity').upsert(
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
    }
  }

  revalidatePath('/dashboard')
  revalidatePath('/subjects', 'layout')
  revalidatePath('/learn', 'layout')
  return { ok: true, xpAdded: deltaXp, alreadyCompleted: Boolean(existing?.completed) }
}
