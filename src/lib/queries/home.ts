import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'
import { addDaysIso } from '@/lib/cram/cram-plan'

export interface HomeProgressRow {
  lesson_id: string
  completed: boolean
  score: number | null
  attempts: number | null
  xp_earned: number | null
  weak_concepts: string[] | null
  last_seen: string | null
}

export interface DailyActivitySummary {
  streakDays: number
  missionsToday: number
  xpToday: number
}

export async function getHomeProgress(userId: string): Promise<HomeProgressRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('progress')
    .select('lesson_id, completed, score, attempts, xp_earned, weak_concepts, last_seen')
    .eq('user_id', userId)

  return (data ?? []) as HomeProgressRow[]
}

/** Global XP across all subjects (shared habit loop). */
export function sumProgressXp(rows: HomeProgressRow[]): number {
  return rows.reduce((sum, r) => sum + (r.xp_earned ?? 0), 0)
}

export async function getDailyActivitySummary(userId: string): Promise<DailyActivitySummary> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('daily_activity')
    .select('activity_date, missions_completed, xp_earned')
    .eq('user_id', userId)
    .order('activity_date', { ascending: false })
    .limit(60)

  // Gracefully return zeros if daily_activity migration has not been applied yet
  if (error || !data || data.length === 0) {
    return { streakDays: 0, missionsToday: 0, xpToday: 0 }
  }

  const cookieStore = await cookies()
  const tz = cookieStore.get('scorr_tz')?.value
  const todayStr = getTodayIsoForTimeZone(tz)
  const yesterdayStr = addDaysIso(todayStr, -1)

  const byDate = new Map(
    data.map((row) => [row.activity_date, row])
  )

  const todayRow = byDate.get(todayStr)
  const missionsToday = todayRow?.missions_completed ?? 0
  const xpToday = todayRow?.xp_earned ?? 0

  // Compute consecutive active days ending today or yesterday
  let streakDays = 0
  let cursorStr: string | null = byDate.has(todayStr)
    ? todayStr
    : byDate.has(yesterdayStr)
    ? yesterdayStr
    : null

  while (cursorStr) {
    const row = byDate.get(cursorStr)
    if (!row || (row.missions_completed <= 0 && row.xp_earned <= 0)) {
      break
    }
    streakDays += 1
    cursorStr = addDaysIso(cursorStr, -1)
  }

  return { streakDays, missionsToday, xpToday }
}
