'use client'

import { useState } from 'react'
import type { Problem } from '@/lib/queries/lessons'

interface QuickChecksCardProps {
  problems: Problem[]
  onXpEarned: (xp: number, source: string) => void
  onMistakeFound: (diagnosis: string) => void
  onProblemAnswered?: (entry: {
    problemId: string
    selectedIndex: number | null
    revealed: boolean
    correct: boolean
  }) => void
  onCompleteChecks: (correctCount: number, totalCount: number) => void
  /** In cram retrieval mode, hints are locked until after the first attempt. */
  retrievalMode?: boolean
}

type AnswerState = 'idle' | 'correct' | 'wrong' | 'revealed'

export function QuickChecksCard({
  problems,
  onXpEarned,
  onMistakeFound,
  onProblemAnswered,
  onCompleteChecks,
  retrievalMode = false,
}: QuickChecksCardProps) {
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answerState, setAnswerState] = useState<AnswerState>('idle')
  const [explanation, setExplanation] = useState('')
  const [correctIndex, setCorrectIndex] = useState<number | null>(null)
  const [mistakeType, setMistakeType] = useState<string | null>(null)
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0)
  const [fetchedHints, setFetchedHints] = useState<Record<string, string[]>>({})
  const [hintLoading, setHintLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [correctIds, setCorrectIds] = useState<Set<string>>(new Set())
  const [attemptedIds, setAttemptedIds] = useState<Set<string>>(new Set())
  const [earnedXpIds, setEarnedXpIds] = useState<Set<string>>(new Set())

  if (problems.length === 0) {
    return (
      <div className="scorr-card space-y-4 text-center">
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          No quick check questions for this lesson yet.
        </p>
        <button
          type="button"
          onClick={() => onCompleteChecks(0, 0)}
          className="scorr-btn w-full"
        >
          Continue →
        </button>
      </div>
    )
  }

  const problem = problems[idx]
  const hints = fetchedHints[problem.id] ?? (Array.isArray(problem.hints) ? problem.hints : [])

  async function requestHint(nextLevel: 1 | 2) {
    const hintIdx = nextLevel - 1
    setHintLevel(nextLevel)
    if (hints[hintIdx]) return
    setHintLoading(true)
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: problem.id, hintIndex: hintIdx }),
      })
      const data = await res.json().catch(() => null)
      if (res.ok && data?.hint) {
        setFetchedHints((prev) => {
          const cur = [...(prev[problem.id] ?? [])]
          cur[hintIdx] = data.hint
          return { ...prev, [problem.id]: cur }
        })
      }
    } catch {
      // Fallback text in UI handles network hiccup
    } finally {
      setHintLoading(false)
    }
  }
  const options = problem.options ?? []

  async function handleSubmit(reveal = false) {
    if ((!reveal && selected === null) || loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          reveal
            ? { problemId: problem.id, reveal: true }
            : { problemId: problem.id, selectedIndex: selected }
        ),
      })
      const data = await res.json()
      if (!res.ok) {
        setAnswerState('wrong')
        setMistakeType(null)
        setExplanation(data.error ?? 'Could not check answer right now. Please try again.')
        return
      }
      setExplanation(data.explanation ?? problem.explanation ?? '')
      if (typeof data.correctIndex === 'number') setCorrectIndex(data.correctIndex)

      const firstAttempt = !attemptedIds.has(problem.id)
      if (firstAttempt) {
        setAttemptedIds((prev) => new Set(prev).add(problem.id))
      }
      onProblemAnswered?.({
        problemId: problem.id,
        selectedIndex: reveal ? null : selected,
        revealed: reveal,
        correct: Boolean(data.correct),
      })
      if (data.correct) {
        setAnswerState('correct')
        // Mastery + XP count first attempts only, so retrying until
        // correct cannot inflate the score estimate.
        if (firstAttempt && !correctIds.has(problem.id)) {
          setCorrectIds((prev) => new Set(prev).add(problem.id))
          setEarnedXpIds((prev) => new Set(prev).add(problem.id))
          onXpEarned(5, `quick-check:${problem.id}`)
        }
      } else {
        setAnswerState(reveal ? 'revealed' : 'wrong')
        const diag: string | null =
          data.mistakeType ?? problem.mistake_type ?? problem.concept ?? null
        setMistakeType(diag)
        if (diag) onMistakeFound(diag)
      }
    } catch {
      setAnswerState('wrong')
      setExplanation('Could not check answer right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleNext() {
    const finalCorrect = correctIds.size
    if (idx + 1 >= problems.length) {
      onCompleteChecks(finalCorrect, problems.length)
      return
    }
    setIdx((i) => i + 1)
    setSelected(null)
    setCorrectIndex(null)
    setAnswerState('idle')
    setExplanation('')
    setMistakeType(null)
    setHintLevel(0)
  }

  return (
    <div className="scorr-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}
        >
          Quick check {idx + 1} of {problems.length}
        </span>
        <span className="scorr-mono text-xs font-bold" style={{ color: 'var(--muted)' }}>
          {correctIds.size} first-try correct
        </span>
      </div>

      <p className="max-w-[68ch] text-base font-extrabold leading-snug" style={{ color: 'var(--ink)' }}>
        {problem.question.replace(/^\[FRQ\]\s*/, '')}
      </p>

      {/* Pre-written Hint Ladder (in retrieval mode, unlocked only after first attempt) */}
      {answerState === 'idle' && (!retrievalMode || attemptedIds.has(problem.id)) && (
        <div className="space-y-2">
          {hintLevel < 2 && (
            <button
              type="button"
              disabled={hintLoading}
              onClick={() => void requestHint(hintLevel === 0 ? 1 : 2)}
              className="min-h-[44px] px-1 text-sm font-extrabold"
              style={{ color: 'var(--violet)' }}
            >
              {hintLoading ? 'Loading hint…' : hintLevel === 0 ? 'Need a hint?' : 'Another hint?'}
            </button>
          )}

          {hintLevel >= 1 && (
            <div
              className="max-w-[68ch] space-y-1.5 rounded-[14px] px-4 py-3 text-xs leading-relaxed"
              style={{ background: 'var(--violet-soft)', color: 'var(--ink)' }}
            >
              <p>
                <b>Hint 1 — </b>
                {hints[0] ?? 'Identify what the question is asking for and list your known values.'}
              </p>
              {hintLevel >= 2 && (
                <p>
                  <b>Hint 2 — </b>
                  {hints[1] ?? (problem.concept ? `Focus on: ${problem.concept}.` : 'Write down the key equation first.')}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Choices */}
      <div className="grid gap-2.5" role="radiogroup" aria-label="Answer choices">
        {options.map((opt, i) => {
          const isSelected = selected === i
          let bg = 'var(--card2)'
          let border = 'var(--line)'
          let keyBg = 'var(--card)'
          let keyFg = 'var(--ink)'

          if (isSelected && answerState === 'idle') {
            bg = 'var(--mint)'
            border = 'var(--teal-bright)'
          } else if (
            (answerState === 'correct' && isSelected) ||
            (answerState === 'revealed' && correctIndex === i)
          ) {
            bg = 'var(--green-soft)'
            border = 'var(--green)'
            keyBg = 'var(--green)'
            keyFg = '#fff'
          } else if (answerState === 'wrong' && isSelected) {
            bg = 'var(--coral-soft)'
            border = 'var(--coral)'
            keyBg = 'var(--coral)'
            keyFg = '#fff'
          }

          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={answerState !== 'idle'}
              onClick={() => setSelected(i)}
              className="flex min-h-[48px] w-full items-start gap-3 rounded-[14px] px-4 py-3.5 text-left text-[0.99rem] font-semibold leading-[1.4] transition-colors"
              style={{
                background: bg,
                border: `1.5px solid ${border}`,
                color: 'var(--ink)',
              }}
            >
              <span
                className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[8px] text-[0.82rem] font-extrabold"
                style={{
                  background: keyBg,
                  color: keyFg,
                  border: `1.5px solid ${border}`,
                }}
              >
                {String.fromCharCode(65 + i)}
              </span>
              <span>{opt}</span>
            </button>
          )
        })}
      </div>

      {/* Feedback & Mistake Diagnosis */}
      {answerState === 'correct' && (
        <div
          className="max-w-[68ch] rounded-[14px] px-4 py-3.5 text-sm leading-relaxed"
          style={{ background: 'var(--green-soft)', color: 'var(--ink)' }}
          role="status"
        >
          <b className="mb-1 block">✓ Correct!{earnedXpIds.has(problem.id) ? ' +5 XP' : ''}</b>
          <p>{explanation}</p>
        </div>
      )}

      {(answerState === 'wrong' || answerState === 'revealed') && (
        <div
          className="max-w-[68ch] space-y-2 rounded-[14px] px-4 py-3.5 text-sm leading-relaxed"
          style={{ background: 'var(--amber-soft)', color: 'var(--ink)' }}
          role="status"
        >
          <b className="block">
            {answerState === 'revealed'
              ? mistakeType
                ? 'Shown — saved to your mistake notebook'
                : 'Shown'
              : mistakeType
              ? 'Not quite — saved to your mistake notebook'
              : 'Could not verify answer'}
          </b>
          {mistakeType && (
            <p
              className="rounded-xl px-3 py-2 text-xs font-bold"
              style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}
            >
              Diagnosis: {mistakeType}
            </p>
          )}
          <p>{explanation}</p>
        </div>
      )}

      {/* Primary Action */}
      {answerState === 'idle' ? (
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={selected === null || loading}
            onClick={() => handleSubmit(false)}
            className="scorr-btn flex-1"
          >
            {loading ? 'Checking…' : 'Check Answer'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSubmit(true)}
            className="scorr-btn scorr-btn-ghost"
          >
            I don&apos;t know yet — show me
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {answerState === 'wrong' && (
            <button
              type="button"
              onClick={() => {
                setSelected(null)
                setAnswerState('idle')
                setExplanation('')
                setMistakeType(null)
              }}
              className="scorr-btn scorr-btn-ghost"
            >
              Try Again
            </button>
          )}
          <button type="button" onClick={handleNext} className="scorr-btn flex-1">
            {idx + 1 < problems.length ? 'Next question →' : 'Continue →'}
          </button>
        </div>
      )}
    </div>
  )
}
