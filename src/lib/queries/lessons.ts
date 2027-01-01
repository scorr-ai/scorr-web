import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

export type Lesson = {
  id: string
  title: string
  ap_topic: string
  concept_note: string
  sim_type: string | null
  estimated_minutes: number
  xp_reward: number
  order_num: number
  unit_id: string
  podcast_url: string | null
  podcast_duration: string | null
  podcast_transcript: string | null
}

export type Problem = {
  id: string
  lesson_id: string
  question: string
  options: string[]
  explanation: string
  difficulty: number
  concept: string
  hints?: string[]
  mistake_type?: string | null
}

export type UserProgress = {
  id: string
  user_id: string
  lesson_id: string
  completed: boolean
  score: number
  attempts: number
  xp_earned: number
  weak_concepts: string[]
}

export type RubricCriterion = {
  criterion: string
  points: number
}

export type PastExamQuestion = {
  id: string
  lesson_id: string
  year: number
  exam_type: string
  question_ref: string
  points: number
  difficulty: 'easy' | 'medium' | 'hard'
  question_text: string
  diagram_url: string | null
  rubric: RubricCriterion[]
  created_at: string
}

export type LessonWithProblems = Lesson & {
  problems: Problem[]
  pastExamQuestions: PastExamQuestion[]
}

export async function getLessonWithProblems(
  lessonId: string
): Promise<LessonWithProblems | null> {
  const supabase = await createClient()
  const service = createServiceClient()

  const { data: lesson, error: lessonError } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .single()

  if (lessonError || !lesson) {
    console.error('[getLessonWithProblems] lessonError:', lessonId, lessonError)
    return null
  }

  // Fetch problems WITHOUT correct_index or explanation — never send answers/explanations to client
  let { data: problems, error: probError } = await service
    .from('problems')
    .select('id, lesson_id, question, options, difficulty, concept, hints, mistake_type')
    .eq('lesson_id', lessonId)
    .order('difficulty', { ascending: true })

  // Graceful fallback if 006_problem_hints_and_mistakes.sql has not been run yet
  if (probError) {
    const fallback = await service
      .from('problems')
      .select('id, lesson_id, question, options, difficulty, concept')
      .eq('lesson_id', lessonId)
      .order('difficulty', { ascending: true })
    problems = (fallback.data ?? []).map((p) => ({ ...p, hints: [], mistake_type: null }))
    probError = fallback.error
  }

  if (probError) {
    console.error('[getLessonWithProblems] probError:', lessonId, probError)
    return null
  }

  // Fetch past exam questions WITHOUT rubric (rubric stays server-side only)
  const { data: pastExamQuestions } = await service
    .from('past_exam_questions')
    .select('id, lesson_id, year, exam_type, question_ref, points, difficulty, question_text, diagram_url, created_at')
    .eq('lesson_id', lessonId)
    .order('year', { ascending: false })

  return {
    ...lesson,
    problems: (problems ?? []).map((p) => ({ ...p, explanation: '' })),
    pastExamQuestions: (pastExamQuestions ?? []).map((q) => ({
      ...q,
      rubric: [],
    })) as PastExamQuestion[],
  }
}

export async function getUserProgress(
  userId: string,
  lessonId: string
): Promise<UserProgress | null> {
  const supabase = await createClient()
  const service = createServiceClient()

  const { data } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .single()

  return data ?? null
}
