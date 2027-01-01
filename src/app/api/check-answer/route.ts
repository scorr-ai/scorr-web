import { createClient } from '@/lib/supabase/server'
import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  // Authenticate
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: { problemId?: unknown; selectedIndex?: unknown; reveal?: unknown }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { problemId, selectedIndex, reveal } = body
  const isReveal = reveal === true

  if (typeof problemId !== 'string' || (!isReveal && typeof selectedIndex !== 'number')) {
    return Response.json(
      { error: 'problemId and either selectedIndex or reveal=true are required' },
      { status: 400 }
    )
  }

  // Fetch the correct answer server-side — never exposed in page payloads
  let { data: problem, error } = await supabase
    .from('problems')
    .select('correct_index, explanation, concept, mistake_type, lesson_id')
    .eq('id', problemId)
    .single()

  if (error) {
    const fallback = await supabase
      .from('problems')
      .select('correct_index, explanation, concept, lesson_id')
      .eq('id', problemId)
      .single()
    problem = fallback.data ? { ...fallback.data, mistake_type: null } : null
    error = fallback.error
  }

  if (error || !problem) {
    return Response.json({ error: 'Problem not found' }, { status: 404 })
  }

  const correct = !isReveal && selectedIndex === problem.correct_index
  const diagnosis = problem.mistake_type?.trim() || problem.concept?.trim() || null

  // Update progress: track mistake diagnosis / weak concepts when wrong or revealed
  if (!correct) {
    const { data: existing } = await supabase
      .from('progress')
      .select('weak_concepts, attempts')
      .eq('user_id', user.id)
      .eq('lesson_id', problem.lesson_id)
      .single()

    const weakConcepts: string[] = [...(existing?.weak_concepts ?? [])]
    if (diagnosis && !weakConcepts.includes(diagnosis)) {
      weakConcepts.push(diagnosis)
    }

    await supabase
      .from('progress')
      .upsert(
        {
          user_id: user.id,
          lesson_id: problem.lesson_id,
          attempts: (existing?.attempts ?? 0) + 1,
          weak_concepts: weakConcepts,
          last_seen: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      )
  }

  return Response.json({
    correct,
    revealed: isReveal,
    correctIndex: problem.correct_index,
    explanation: problem.explanation,
    mistakeType: correct ? null : diagnosis,
  })
}
