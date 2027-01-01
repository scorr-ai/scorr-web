import { createClient } from '@/lib/supabase/server'
import { createServiceClient, isServiceKeyConfigured } from '@/lib/supabase/service'
import { NUMERIC_ANSWER_KEYS } from '@/lib/lesson/numeric-checks'
import { CHECKPOINT_KEYS } from '@/lib/lesson/checkpoint-keys'
import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  // Authenticate
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: {
    problemId?: unknown
    selectedIndex?: unknown
    numericId?: unknown
    checkpointId?: unknown
    lessonId?: unknown
    value?: unknown
    direction?: unknown
    reveal?: unknown
    skip?: unknown
    hintIndex?: unknown
  }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!isServiceKeyConfigured()) {
    return Response.json(
      { error: 'Server configuration error: SUPABASE_SERVICE_ROLE_KEY is not configured.' },
      { status: 503 }
    )
  }

  const isReveal = body.reveal === true
  const isSkip = body.skip === true
  const service = createServiceClient()

  // ── Branch 0: On-demand Hint Fetch (never in initial payload) ──────────────
  if (typeof body.problemId === 'string' && typeof body.hintIndex === 'number') {
    const idx = Math.floor(body.hintIndex)
    if (idx < 0 || idx > 5) {
      return Response.json({ error: 'Invalid hintIndex' }, { status: 400 })
    }
    const { data: probRow } = await service
      .from('problems')
      .select('hints, concept')
      .eq('id', body.problemId)
      .maybeSingle()
    if (!probRow) {
      return Response.json({ error: 'Problem not found' }, { status: 404 })
    }
    const hints = Array.isArray(probRow.hints) ? (probRow.hints as string[]) : []
    const fallbackHint =
      idx === 0
        ? 'Identify what the question is asking for and list your known values.'
        : probRow.concept
        ? `Focus on: ${probRow.concept}.`
        : 'Write down the key equation first.'
    return Response.json({
      hint: hints[idx] ?? fallbackHint,
    })
  }

  // ── Branch 0.5: Confidence Checkpoint Check / Skip ────────────────────────
  if (typeof body.checkpointId === 'string' && body.checkpointId.trim()) {
    const key = CHECKPOINT_KEYS[body.checkpointId.trim()]
    if (!key) {
      return Response.json({ error: 'Checkpoint question not found' }, { status: 404 })
    }

    let correct = false
    if (!isReveal && !isSkip) {
      if (key.kind === 'numeric') {
        const numericVal = typeof body.value === 'number' ? body.value : Number(body.value)
        if (!Number.isFinite(numericVal)) {
          return Response.json({ error: 'Please enter a valid number' }, { status: 400 })
        }
        const dirMatch =
          !key.expectedDirection ||
          (typeof body.direction === 'string' &&
            body.direction.trim().toLowerCase() === key.expectedDirection.toLowerCase())
        const magMatch =
          Math.abs(numericVal - (key.expectedValue ?? 0)) <= (key.tolerance ?? 0.05)
        correct = magMatch && dirMatch
      } else {
        if (
          typeof body.selectedIndex !== 'number' ||
          !Number.isInteger(body.selectedIndex) ||
          body.selectedIndex < 0 ||
          body.selectedIndex > 10
        ) {
          return Response.json({ error: 'Valid selectedIndex is required' }, { status: 400 })
        }
        correct = body.selectedIndex === key.correctIndex
      }
    }

    if (!correct && typeof body.lessonId === 'string' && body.lessonId.trim()) {
      const { data: existing } = await service
        .from('progress')
        .select('weak_concepts, attempts')
        .eq('user_id', user.id)
        .eq('lesson_id', body.lessonId)
        .maybeSingle()

      const weakConcepts: string[] = [...(existing?.weak_concepts ?? [])]
      if (!weakConcepts.includes(key.mistakeType)) {
        weakConcepts.push(key.mistakeType)
      }

      await service.from('progress').upsert(
        {
          user_id: user.id,
          lesson_id: body.lessonId,
          attempts: (existing?.attempts ?? 0) + 1,
          weak_concepts: weakConcepts.slice(0, 20),
          last_seen: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      )
    }

    return Response.json({
      correct,
      revealed: isReveal,
      skipped: isSkip,
      correctIndex: key.correctIndex ?? null,
      expectedValue: key.expectedValue ?? null,
      expectedDirection: key.expectedDirection ?? null,
      explanation: key.explanation,
      mistakeType: correct ? null : key.mistakeType,
    })
  }

  // ── Branch 1: Numeric Try-It Check ─────────────────────────────────────────
  if (typeof body.numericId === 'string' && body.numericId.trim()) {
    const key = NUMERIC_ANSWER_KEYS[body.numericId.trim()]
    if (!key) {
      return Response.json({ error: 'Numeric problem not found' }, { status: 404 })
    }

    const numericVal = typeof body.value === 'number' ? body.value : Number(body.value)
    if (!isReveal && !Number.isFinite(numericVal)) {
      return Response.json({ error: 'Please enter a valid number' }, { status: 400 })
    }

    const dirMatch =
      !key.expectedDirection ||
      (typeof body.direction === 'string' &&
        body.direction.trim().toLowerCase() === key.expectedDirection.toLowerCase())

    const magMatch =
      !isReveal && Math.abs(numericVal - key.expectedValue) <= key.tolerance

    const correct = !isReveal && magMatch && dirMatch

    if (!correct && typeof body.lessonId === 'string' && body.lessonId.trim()) {
      const { data: existing } = await service
        .from('progress')
        .select('weak_concepts, attempts')
        .eq('user_id', user.id)
        .eq('lesson_id', body.lessonId)
        .maybeSingle()

      const weakConcepts: string[] = [...(existing?.weak_concepts ?? [])]
      if (!weakConcepts.includes(key.mistakeType)) {
        weakConcepts.push(key.mistakeType)
      }

      await service.from('progress').upsert(
        {
          user_id: user.id,
          lesson_id: body.lessonId,
          attempts: (existing?.attempts ?? 0) + 1,
          weak_concepts: weakConcepts.slice(0, 20),
          last_seen: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      )
    }

    return Response.json({
      correct,
      revealed: isReveal,
      expectedValue: key.expectedValue,
      expectedDirection: key.expectedDirection ?? null,
      explanation: key.explanation,
      mistakeType: correct ? null : key.mistakeType,
    })
  }

  // ── Branch 2: Multiple-Choice Problem Check ────────────────────────────────
  const { problemId, selectedIndex } = body

  if (
    typeof problemId !== 'string' ||
    (!isReveal && (typeof selectedIndex !== 'number' || !Number.isInteger(selectedIndex) || selectedIndex < 0))
  ) {
    return Response.json(
      { error: 'problemId and a valid non-negative integer selectedIndex (or reveal=true) are required' },
      { status: 400 }
    )
  }

  let { data: problem, error } = await service
    .from('problems')
    .select('correct_index, options, explanation, concept, mistake_type, lesson_id')
    .eq('id', problemId)
    .single()

  if (error) {
    const fallback = await service
      .from('problems')
      .select('correct_index, options, explanation, concept, lesson_id')
      .eq('id', problemId)
      .single()
    problem = fallback.data ? { ...fallback.data, mistake_type: null } : null
    error = fallback.error
  }

  if (error || !problem) {
    return Response.json({ error: 'Problem not found' }, { status: 404 })
  }

  if (
    !isReveal &&
    Array.isArray(problem.options) &&
    (selectedIndex as number) >= problem.options.length
  ) {
    return Response.json({ error: 'selectedIndex out of range' }, { status: 400 })
  }

  const correct = !isReveal && selectedIndex === problem.correct_index
  const diagnosis = problem.mistake_type?.trim() || problem.concept?.trim() || null

  if (!correct) {
    const { data: existing } = await service
      .from('progress')
      .select('weak_concepts, attempts')
      .eq('user_id', user.id)
      .eq('lesson_id', problem.lesson_id)
      .single()

    const weakConcepts: string[] = [...(existing?.weak_concepts ?? [])]
    if (diagnosis && !weakConcepts.includes(diagnosis)) {
      weakConcepts.push(diagnosis)
    }

    const { error: upErr } = await service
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
    if (upErr) {
      return Response.json({ error: 'Could not save mistake diagnosis' }, { status: 500 })
    }
  }

  return Response.json({
    correct,
    revealed: isReveal,
    correctIndex: problem.correct_index,
    explanation: problem.explanation,
    mistakeType: correct ? null : diagnosis,
  })
}
