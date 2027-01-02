import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'
import {
  getDecoderProblemServer,
  type FrqRubricCriterionServer,
} from '@/lib/decoder/unit3-archetypes.server'
import type {
  FrqCheckResponse,
  FrqRubricItemResult,
  GuidedStepCheckResponse,
  McqCheckResponse,
} from '@/lib/decoder/types'

interface CheckRequestBody {
  kind?: unknown
  problemId?: unknown
  selectedIndex?: unknown
  stepId?: unknown
  reveal?: unknown
  parts?: unknown
}

function buildFrqPrompt(
  promptText: string,
  partsSpec: { id: string; label: string; prompt: string }[],
  rubric: FrqRubricCriterionServer[],
  studentParts: Record<string, string>
): string {
  const partsBlock = partsSpec
    .map(
      (p) =>
        `${p.label}: ${p.prompt}\nStudent response for (${p.id}):\n${
          studentParts[p.id]?.trim() || '(no response)'
        }`
    )
    .join('\n\n')

  const rubricBlock = rubric
    .map((r, i) => `Point ${i + 1} [Part (${r.part}), ${r.points} pt]: ${r.criterion}`)
    .join('\n')

  return [
    `PROBLEM STEM:\n${promptText}`,
    ``,
    `PARTS & STUDENT RESPONSES:\n${partsBlock}`,
    ``,
    `SCORING RUBRIC (${rubric.reduce((s, r) => s + r.points, 0)} pts total):\n${rubricBlock}`,
  ].join('\n')
}

export async function POST(request: Request) {
  let body: CheckRequestBody
  try {
    body = (await request.json()) as CheckRequestBody
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const kind = body.kind
  const problemId = typeof body.problemId === 'string' ? body.problemId.trim() : ''
  const reveal = body.reveal === true

  if (!problemId) {
    return Response.json({ error: 'problemId is required' }, { status: 400 })
  }

  const problem = getDecoderProblemServer(problemId)
  if (!problem) {
    return Response.json({ error: 'Problem not found' }, { status: 404 })
  }

  // ── 1. Guided Setup Step Check ────────────────────────────────────────────
  if (kind === 'guided-step') {
    const stepId = typeof body.stepId === 'string' ? body.stepId.trim() : ''
    const step = problem.guidedSteps.find((s) => s.id === stepId)
    if (!step) {
      return Response.json({ error: 'Guided step not found' }, { status: 404 })
    }

    if (reveal) {
      const res: GuidedStepCheckResponse = {
        problemId: problem.id,
        stepId: step.id,
        correct: false,
        revealed: true,
        correctIndex: step.correctIndex,
        explanation: step.explanation,
      }
      return Response.json(res)
    }

    const idx = body.selectedIndex
    if (
      typeof idx !== 'number' ||
      !Number.isInteger(idx) ||
      idx < 0 ||
      idx >= step.options.length
    ) {
      return Response.json({ error: 'Valid selectedIndex is required' }, { status: 400 })
    }

    const res: GuidedStepCheckResponse = {
      problemId: problem.id,
      stepId: step.id,
      correct: idx === step.correctIndex,
      revealed: false,
      correctIndex: step.correctIndex,
      explanation: step.explanation,
    }
    return Response.json(res)
  }

  // ── 2. MCQ Check / Reveal ────────────────────────────────────────────────
  if (kind === 'mcq') {
    if (
      problem.kind !== 'mcq' ||
      typeof problem.correctIndex !== 'number' ||
      !problem.options ||
      !problem.distractors
    ) {
      return Response.json({ error: 'Problem is not an MCQ' }, { status: 400 })
    }

    if (reveal) {
      const res: McqCheckResponse = {
        problemId: problem.id,
        correct: false,
        revealed: true,
        correctIndex: problem.correctIndex,
        coreTakeaway: problem.coreTakeaway ?? '',
        distractors: problem.distractors,
      }
      return Response.json(res)
    }

    const idx = body.selectedIndex
    if (
      typeof idx !== 'number' ||
      !Number.isInteger(idx) ||
      idx < 0 ||
      idx >= problem.options.length
    ) {
      return Response.json({ error: 'Valid selectedIndex is required' }, { status: 400 })
    }

    const res: McqCheckResponse = {
      problemId: problem.id,
      correct: idx === problem.correctIndex,
      revealed: false,
      correctIndex: problem.correctIndex,
      coreTakeaway: problem.coreTakeaway ?? '',
      distractors: problem.distractors,
    }
    return Response.json(res)
  }

  // ── 3. Split-Screen FRQ Check / Rubric Reveal ────────────────────────────
  if (kind === 'frq') {
    if (
      problem.kind !== 'frq' ||
      !problem.frqRubric ||
      !problem.frqParts ||
      !problem.frqModelSolutions
    ) {
      return Response.json({ error: 'Problem is not an FRQ' }, { status: 400 })
    }

    const maxScore = problem.frqRubric.reduce((sum, r) => sum + r.points, 0)

    const fallbackRubricItems: FrqRubricItemResult[] = problem.frqRubric.map((r) => ({
      part: r.part,
      points: r.points,
      criterion: r.criterion,
      earned: null,
      feedback: 'Compare your written work against this scoring point.',
    }))

    if (reveal) {
      const res: FrqCheckResponse = {
        problemId: problem.id,
        mode: 'rubric-revealed',
        totalScore: null,
        maxScore,
        points: fallbackRubricItems,
        overallFeedback:
          'Review each scoring point and the model solution below, then try the Hand-Checked Twin solo.',
        modelSolutions: problem.frqModelSolutions,
      }
      return Response.json(res)
    }

    // Validate submitted part responses
    const rawParts =
      body.parts && typeof body.parts === 'object' && !Array.isArray(body.parts)
        ? (body.parts as Record<string, unknown>)
        : {}

    const studentParts: Record<string, string> = {}
    let totalChars = 0
    for (const part of problem.frqParts) {
      const val = typeof rawParts[part.id] === 'string' ? (rawParts[part.id] as string).slice(0, 2500) : ''
      studentParts[part.id] = val
      totalChars += val.trim().length
    }

    if (totalChars < 10) {
      return Response.json(
        { error: 'Write at least a brief response in one or more parts before grading, or reveal the rubric.' },
        { status: 400 }
      )
    }

    // Only invoke Anthropic API when signed in and API key exists (protects billing)
    let isAuthenticated = false
    try {
      const supabase = await createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      isAuthenticated = Boolean(user)
    } catch {
      isAuthenticated = false
    }

    if (!isAuthenticated || !process.env.ANTHROPIC_API_KEY) {
      const res: FrqCheckResponse = {
        problemId: problem.id,
        mode: 'self-check-fallback',
        totalScore: null,
        maxScore,
        points: fallbackRubricItems,
        overallFeedback: isAuthenticated
          ? 'Live AI grading is temporarily unavailable in this environment. Use the point-by-point rubric and model solution below to check your work.'
          : 'Sign in to enable live AI point-by-point FRQ grading. Meanwhile, check your written answers against the scoring rubric and model solution below.',
        modelSolutions: problem.frqModelSolutions,
      }
      return Response.json(res)
    }

    try {
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
      const promptText = problem.promptSegments.map((s) => s.text).join('')

      const response = await anthropic.messages.create({
        model: 'claude-opus-4-5',
        max_tokens: 1800,
        system: `You are an AP Physics 1 exam reader grading a student's free-response answer against a point-by-point rubric.
Rules:
- Evaluate EVERY rubric criterion strictly and fairly (no partial credit per 1-pt item).
- Award a point only when the student's written physics reasoning or derivation satisfies that criterion.
- Give 1-2 crisp, specific sentences of feedback per point referencing what the student wrote or missed.
- Return ONLY valid JSON with no markdown fences:
{
  "points": [
    { "part": "a", "points": 1, "criterion": "<criterion>", "earned": true, "feedback": "<specific feedback>" }
  ],
  "overallFeedback": "<2-3 sentences highlighting what worked and the biggest exam fix>"
}`,
        messages: [
          {
            role: 'user',
            content: buildFrqPrompt(promptText, problem.frqParts, problem.frqRubric, studentParts),
          },
        ],
      })

      const textBlock = response.content.find(
        (b): b is Anthropic.TextBlock => b.type === 'text'
      )
      if (!textBlock) throw new Error('Empty response')

      const cleaned = textBlock.text
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim()

      const parsed = JSON.parse(cleaned) as {
        points?: { part?: string; points?: number; criterion?: string; earned?: boolean; feedback?: string }[]
        overallFeedback?: string
      }

      const gradedPoints: FrqRubricItemResult[] = problem.frqRubric.map((r, i) => {
        const aiItem = parsed.points?.[i]
        return {
          part: r.part,
          points: r.points,
          criterion: r.criterion,
          earned: typeof aiItem?.earned === 'boolean' ? aiItem.earned : false,
          feedback:
            typeof aiItem?.feedback === 'string' && aiItem.feedback.trim()
              ? aiItem.feedback.trim()
              : 'Evaluated against rubric criterion.',
        }
      })

      const totalScore = gradedPoints.reduce(
        (sum, p) => sum + (p.earned ? p.points : 0),
        0
      )

      const res: FrqCheckResponse = {
        problemId: problem.id,
        mode: 'ai-graded',
        totalScore,
        maxScore,
        points: gradedPoints,
        overallFeedback:
          typeof parsed.overallFeedback === 'string' && parsed.overallFeedback.trim()
            ? parsed.overallFeedback.trim()
            : 'Review any missed rubric points against the model solution below.',
        modelSolutions: problem.frqModelSolutions,
      }
      return Response.json(res)
    } catch (err) {
      console.error('[decode-preview/check] FRQ grading fallback:', err)
      const res: FrqCheckResponse = {
        problemId: problem.id,
        mode: 'self-check-fallback',
        totalScore: null,
        maxScore,
        points: fallbackRubricItems,
        overallFeedback:
          'Live AI grading hit a temporary error. Compare your answers directly against each rubric criterion and the model solution below.',
        modelSolutions: problem.frqModelSolutions,
      }
      return Response.json(res)
    }
  }

  return Response.json({ error: 'Unsupported check kind' }, { status: 400 })
}
