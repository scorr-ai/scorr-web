import { createClient } from '@/lib/supabase/server'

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

function toUtcDateString(date: Date): string {
  return date.toISOString().slice(0, 10)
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

  const today = new Date()
  const todayStr = toUtcDateString(today)
  const yesterday = new Date(today)
  yesterday.setUTCDate(yesterday.getUTCDate() - 1)
  const yesterdayStr = toUtcDateString(yesterday)

  const byDate = new Map(
    data.map((row) => [row.activity_date, row])
  )

  const todayRow = byDate.get(todayStr)
  const missionsToday = todayRow?.missions_completed ?? 0
  const xpToday = todayRow?.xp_earned ?? 0

  // Compute consecutive active days ending today or yesterday
  let streakDays = 0
  let cursor = byDate.has(todayStr)
    ? new Date(today)
    : byDate.has(yesterdayStr)
    ? yesterday
    : null

  while (cursor) {
    const key = toUtcDateString(cursor)
    const row = byDate.get(key)
    if (!row || (row.missions_completed <= 0 && row.xp_earned <= 0)) {
      break
    }
    streakDays += 1
    const prev = new Date(cursor)
    prev.setUTCDate(prev.getUTCDate() - 1)
    cursor = prev
  }

  return { streakDays, missionsToday, xpToday }
}
