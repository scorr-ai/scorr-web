import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import type { Problem } from '@/lib/queries/lessons'

export type UnitTestQuestion = Omit<Problem, 'explanation' | 'hints' | 'mistake_type'> & {
  lessonTitle: string
  apTopic: string | null
}

/** Public FRQ metadata sent to client BEFORE submit — never includes rubric. */
export interface UnitTestFrqPublic {
  id: string
  lesson_id: string
  year: number
  exam_type: string
  question_ref: string
  points: number
  difficulty: 'easy' | 'medium' | 'hard'
  question_text: string
  diagram_url: string | null
  lessonTitle: string
}

export interface UnitTestPayload {
  sessionId: string | null
  unitId: string
  unitTitle: string
  subjectTitle: string
  subjectSlug: string
  attemptSeed: number
  questions: UnitTestQuestion[]
  frq: UnitTestFrqPublic | null
  lessons: { id: string; title: string; apTopic: string | null; orderNum: number }[]
  totalAvailableProblems: number
  minQuestionsForTestOut: number
  testOutEligible: boolean
  bestAttemptPct: number | null
}

/** Deterministic PRNG (Mulberry32) so question order is stable within an attempt. */
function hashSeed(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function seededShuffle<T>(arr: T[], seedStr: string): T[] {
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

/**
 * Shared deterministic selector used by both getUnitTestData and /api/unit-test/submit
 * so the server can validate submitted problem IDs against the exact selection.
 */
export function selectUnitTestProblems<
  T extends { id: string; lesson_id: string; difficulty?: number | null }
>(
  lessons: { id: string }[],
  allProblems: T[],
  unitId: string,
  userId: string,
  attemptSeed: number
): T[] {
  const selected: T[] = []
  for (const l of lessons) {
    const pool = allProblems
      .filter((p) => p.lesson_id === l.id)
      .sort((a, b) => (a.difficulty ?? 1) - (b.difficulty ?? 1) || a.id.localeCompare(b.id))
    if (pool.length === 0) continue
    // Rotate through the shuffled pool by attemptSeed so retakes surface different questions
    const shuffled = seededShuffle(pool, `${unitId}:${l.id}:${userId}:base`)
    if (shuffled.length <= 2) {
      selected.push(...shuffled)
    } else {
      const offset = ((attemptSeed - 1) * 2) % shuffled.length
      const first = shuffled[offset]
      const second = shuffled[(offset + 1) % shuffled.length]
      selected.push(first, second)
    }
  }
  return seededShuffle(selected, `mix:${unitId}:${userId}:a${attemptSeed}`)
}

export function selectUnitTestFrq<T extends { id: string }>(
  frqs: T[],
  attemptSeed: number
): T | null {
  if (frqs.length === 0) return null
  return frqs[(attemptSeed - 1) % frqs.length]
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

  // Prior attempts count (defensive if unit_test_attempts table doesn't exist yet)
  let bestAttemptPct: number | null = null
  let attemptCount = 0
  const { data: attempts, error: attErr } = await supabase
    .from('unit_test_attempts')
    .select('score_pct')
    .eq('user_id', userId)
    .eq('unit_id', unitId)
    .order('score_pct', { ascending: false })
  if (!attErr && attempts) {
    attemptCount = attempts.length
    if (attempts.length > 0) bestAttemptPct = attempts[0].score_pct
  }

  // Server-derived seed from recorded attempt count (student cannot enumerate/tamper)
  const attemptSeed = attemptCount + 1

  // Fetch problems WITHOUT correct_index, explanation, or hints during test
  const { data: rawProblems } = await supabase
    .from('problems')
    .select('id, lesson_id, question, options, difficulty, concept')
    .in('lesson_id', lessonIds)
    .order('difficulty', { ascending: true })

  const allProblems = (rawProblems ?? []).filter(
    (p) => Array.isArray(p.options) && p.options.length >= 2
  )

  const mixed = selectUnitTestProblems(lessons, allProblems, unitId, userId, attemptSeed)
  const questions: UnitTestQuestion[] = mixed.map((p) => {
    const l = lessonMap.get(p.lesson_id)
    return {
      id: p.id,
      lesson_id: p.lesson_id,
      question: p.question,
      options: p.options as string[],
      difficulty: p.difficulty ?? 1,
      concept: p.concept ?? '',
      lessonTitle: l?.title ?? unit.title,
      apTopic: l?.ap_topic ?? null,
    }
  })

  // Pick 1 FRQ WITHOUT rubric (rotates by attemptSeed; rubric stays server-side until submit)
  const { data: frqs } = await supabase
    .from('past_exam_questions')
    .select('id, lesson_id, year, exam_type, question_ref, points, difficulty, question_text, diagram_url')
    .in('lesson_id', lessonIds)
    .order('year', { ascending: false })
    .order('id', { ascending: true })
    .limit(10)

  const pickedFrq = selectUnitTestFrq(frqs ?? [], attemptSeed)
  const frqWithLesson: UnitTestFrqPublic | null = pickedFrq
    ? {
        id: pickedFrq.id,
        lesson_id: pickedFrq.lesson_id,
        year: pickedFrq.year,
        exam_type: pickedFrq.exam_type,
        question_ref: pickedFrq.question_ref,
        points: pickedFrq.points,
        difficulty: pickedFrq.difficulty as 'easy' | 'medium' | 'hard',
        question_text: pickedFrq.question_text,
        diagram_url: pickedFrq.diagram_url ?? null,
        lessonTitle: lessonMap.get(pickedFrq.lesson_id)?.title ?? unit.title,
      }
    : null

  const minQuestionsForTestOut = Math.max(4, lessons.length)
  const testOutEligible = questions.length >= minQuestionsForTestOut

  // Record served attempt session via service role (bound to seed, MCQ IDs, FRQ ID, and 2h expiry)
  let sessionId: string | null = null
  if (questions.length > 0) {
    const service = createServiceClient()
    const { data: issuedId } = await service.rpc('scorr_issue_unit_test_session', {
      p_user_id: userId,
      p_unit_id: unit.id,
      p_attempt_seed: attemptSeed,
      p_mcq_ids: questions.map((q) => q.id),
      p_frq_id: frqWithLesson?.id ?? null,
    })
    if (typeof issuedId === 'string') {
      sessionId = issuedId
    }
  }

  return {
    sessionId,
    unitId: unit.id,
    unitTitle: unit.title,
    subjectTitle: subject.title,
    subjectSlug: subject.slug,
    attemptSeed,
    questions,
    frq: frqWithLesson,
    lessons: lessons.map((l) => ({
      id: l.id,
      title: l.title,
      apTopic: l.ap_topic ?? null,
      orderNum: l.order_num,
    })),
    totalAvailableProblems: allProblems.length,
    minQuestionsForTestOut,
    testOutEligible,
    bestAttemptPct,
  }
}
