import { createClient } from '@/lib/supabase/server'
import type { PastExamQuestion, Problem } from '@/lib/queries/lessons'

export type UnitTestQuestion = Omit<Problem, 'explanation'> & {
  lessonTitle: string
  apTopic: string | null
}

export interface UnitTestPayload {
  unitId: string
  unitTitle: string
  subjectTitle: string
  subjectSlug: string
  questions: UnitTestQuestion[]
  frq: (PastExamQuestion & { lessonTitle: string }) | null
  lessons: { id: string; title: string; apTopic: string | null; orderNum: number }[]
  totalAvailableProblems: number
  bestAttemptPct: number | null
}

/** Deterministic PRNG (Mulberry32) so question order is stable per unit/user. */
function hashSeed(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seededShuffle<T>(arr: T[], seedStr: string): T[] {
  const out = [...arr]
  let a = hashSeed(seedStr)
  for (let i = out.length - 1; i > 0; i--) {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296
    const j = Math.floor(r * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export async function getUnitTestData(
  subjectSlug: string,
  unitId: string,
  userId: string
): Promise<UnitTestPayload | null> {
  const supabase = await createClient()

  const { data: subject } = await supabase
    .from('subjects')
    .select('id, title, slug')
    .eq('slug', subjectSlug)
    .single()
  if (!subject) return null

  const { data: unit } = await supabase
    .from('units')
    .select('id, title, subject_id')
    .eq('id', unitId)
    .eq('subject_id', subject.id)
    .single()
  if (!unit) return null

  const { data: lessons } = await supabase
    .from('lessons')
    .select('id, title, ap_topic, order_num')
    .eq('unit_id', unit.id)
    .order('order_num', { ascending: true })
  if (!lessons || lessons.length === 0) return null

  const lessonIds = lessons.map((l) => l.id)
  const lessonMap = new Map(lessons.map((l) => [l.id, l]))

  // Fetch problems WITHOUT correct_index or explanation during test
  const { data: rawProblems } = await supabase
    .from('problems')
    .select('id, lesson_id, question, options, difficulty, concept')
    .in('lesson_id', lessonIds)
    .order('difficulty', { ascending: true })

  const allProblems = (rawProblems ?? []).filter(
    (p) => Array.isArray(p.options) && p.options.length >= 2
  )

  // Balance: pick up to 2 problems per lesson with difficulty spread
  const selected: UnitTestQuestion[] = []
  for (const l of lessons) {
    const pool = allProblems.filter((p) => p.lesson_id === l.id)
    if (pool.length === 0) continue
    // Spread difficulties: take from different difficulty tiers when available
    const shuffled = seededShuffle(pool, `${unitId}:${l.id}:${userId}`)
    const byDiff = [...shuffled].sort((a, b) => (a.difficulty ?? 1) - (b.difficulty ?? 1))
    const picks = byDiff.length <= 2 ? byDiff : [byDiff[0], byDiff[byDiff.length - 1]]
    for (const p of picks) {
      selected.push({
        id: p.id,
        lesson_id: p.lesson_id,
        question: p.question,
        options: p.options as string[],
        difficulty: p.difficulty ?? 1,
        concept: p.concept ?? '',
        lessonTitle: l.title,
        apTopic: l.ap_topic ?? null,
      })
    }
  }

  // Mix question order across lessons deterministically
  const mixedQuestions = seededShuffle(selected, `mix:${unitId}:${userId}`)

  // Pick 1 FRQ from the unit's past_exam_questions if available
  const { data: frqs } = await supabase
    .from('past_exam_questions')
    .select('*')
    .in('lesson_id', lessonIds)
    .order('year', { ascending: false })
    .limit(5)

  const pickedFrq = frqs && frqs.length > 0 ? (frqs[0] as PastExamQuestion) : null
  const frqWithLesson = pickedFrq
    ? {
        ...pickedFrq,
        lessonTitle: lessonMap.get(pickedFrq.lesson_id)?.title ?? unit.title,
      }
    : null

  // Best previous attempt (defensive if unit_test_attempts table doesn't exist yet)
  let bestAttemptPct: number | null = null
  const { data: attempts, error: attErr } = await supabase
    .from('unit_test_attempts')
    .select('score_pct')
    .eq('user_id', userId)
    .eq('unit_id', unitId)
    .order('score_pct', { ascending: false })
    .limit(1)
  if (!attErr && attempts && attempts.length > 0) {
    bestAttemptPct = attempts[0].score_pct
  }

  return {
    unitId: unit.id,
    unitTitle: unit.title,
    subjectTitle: subject.title,
    subjectSlug: subject.slug,
    questions: mixedQuestions,
    frq: frqWithLesson,
    lessons: lessons.map((l) => ({
      id: l.id,
      title: l.title,
      apTopic: l.ap_topic ?? null,
      orderNum: l.order_num,
    })),
    totalAvailableProblems: allProblems.length,
    bestAttemptPct,
  }
}
