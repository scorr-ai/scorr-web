'use client'

import { useState } from 'react'
import type { Problem } from '@/lib/queries/lessons'
import { ConceptNoteRenderer } from '../concept-note-renderer'

interface ConceptBiteCardProps {
  markdownChunk: string
  biteIndex: number
  totalBites: number
  checkProblem?: Problem
  onMistakeFound?: (diagnosis: string) => void
  onContinue: () => void
}

export function ConceptBiteCard({
  markdownChunk,
  checkProblem,
  onMistakeFound,
  onContinue,
}: ConceptBiteCardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<{
    correct: boolean
    correctIndex?: number
    explanation: string
  } | null>(null)

  const checkAnswered = !checkProblem || result !== null

  async function submitOrReveal(idx: number | null, reveal = false) {
    if (!checkProblem || checking || result) return
    if (idx !== null) setSelected(idx)
    setChecking(true)
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          reveal
            ? { problemId: checkProblem.id, reveal: true }
            : { problemId: checkProblem.id, selectedIndex: idx }
        ),
      })
      const data = await res.json()
      const correct = Boolean(data.correct)
      if (!correct) {
        const diag: string | null =
          data.mistakeType ?? checkProblem.mistake_type ?? checkProblem.concept ?? null
        if (diag) onMistakeFound?.(diag)
      }
      setResult({
        correct,
        correctIndex: typeof data.correctIndex === 'number' ? data.correctIndex : undefined,
        explanation: data.explanation ?? checkProblem.explanation ?? '',
      })
    } catch {
      setResult({
        correct: false,
        explanation: checkProblem.explanation ?? 'Review the concept note above.',
      })
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="scorr-card space-y-5">
      <div className="max-w-[68ch] overflow-x-hidden">
        <ConceptNoteRenderer conceptNote={markdownChunk} variant="bite" />
      </div>

      {checkProblem && Array.isArray(checkProblem.options) && checkProblem.options.length >= 2 && (
        <div
          className="rounded-[16px] p-4 space-y-3"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <p className="scorr-eyebrow">Quick pulse check</p>
          <p className="max-w-[68ch] text-sm font-bold" style={{ color: 'var(--ink)' }}>
            {checkProblem.question.replace(/^\[FRQ\]\s*/, '')}
          </p>
          <div className="space-y-2" role="radiogroup" aria-label="Pulse check options">
            {checkProblem.options.map((opt, idx) => {
              const isSelected = selected === idx
              const isCorrectOption = result?.correctIndex === idx
              let bg = 'var(--card)'
              let border = 'var(--line)'
              if (result) {
                if (isCorrectOption || (isSelected && result.correct)) {
                  bg = 'var(--green-soft)'
                  border = 'var(--green)'
                } else if (isSelected && !result.correct) {
                  bg = 'var(--coral-soft)'
                  border = 'var(--coral)'
                }
              } else if (isSelected) {
                bg = 'var(--mint)'
                border = 'var(--teal-bright)'
              }

              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={checking || result !== null}
                  onClick={() => submitOrReveal(idx, false)}
                  className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-left text-sm font-semibold transition-colors"
                  style={{
                    background: bg,
                    border: `1.5px solid ${border}`,
                    color: 'var(--ink)',
                  }}
                >
                  <span className="scorr-mono text-xs" style={{ color: 'var(--muted)' }}>
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{opt}</span>
                </button>
              )
            })}
          </div>

          {!result && (
            <button
              type="button"
              disabled={checking}
              onClick={() => submitOrReveal(null, true)}
              className="min-h-[40px] text-left text-xs font-extrabold"
              style={{ color: 'var(--violet)' }}
            >
              I don&apos;t know yet — show me
            </button>
          )}

          {result && (
            <p
              role="status"
              className="max-w-[68ch] text-xs leading-relaxed"
              style={{ color: 'var(--ink)' }}
            >
              <span className="font-bold">
                {result.correct ? '✓ Nice! ' : 'Heads up: '}
              </span>
              {result.explanation}
            </p>
          )}
        </div>
      )}

      <div className="sticky bottom-3 z-10 pt-1">
        <button
          type="button"
          disabled={!checkAnswered}
          onClick={onContinue}
          className="scorr-btn w-full"
        >
          {checkAnswered ? 'Got it — next →' : 'Pick an option or tap "show me" above'}
        </button>
      </div>
    </div>
  )
}
