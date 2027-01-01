'use client'

import { useState } from 'react'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import { LessonDiagram } from '../lesson-diagrams'
import type { LearnTryBite } from '@/lib/lesson/learn-and-try'

interface LearnTryBiteCardProps {
  lessonId: string
  bite: LearnTryBite
  biteNumber: number
  totalBites: number
  onMistakeFound: (diagnosis: string) => void
  onTryItResult?: (biteId: string, skillLabel: string, firstTryCorrect: boolean) => void
  onContinue: () => void
}

export function LearnTryBiteCard({
  lessonId,
  bite,
  biteNumber,
  totalBites,
  onMistakeFound,
  onTryItResult,
  onContinue,
}: LearnTryBiteCardProps) {
  const [revealedSteps, setRevealedSteps] = useState(1)
  const [magInput, setMagInput] = useState('')
  const [dirInput, setDirInput] = useState<string | null>(
    bite.tryIt.directionOptions ? null : ''
  )
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0)
  const [checking, setChecking] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [result, setResult] = useState<{
    correct: boolean
    revealed: boolean
    expectedValue: number
    expectedDirection: string | null
    explanation: string
  } | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const totalWorkedSteps = bite.workedExample.steps.length
  const allWorkedRevealed = revealedSteps >= totalWorkedSteps

  async function submitNumeric(reveal = false) {
    if (checking) return
    const numVal = Number(magInput)
    if (!reveal && (!magInput.trim() || !Number.isFinite(numVal))) {
      setErrorMsg('Enter a numeric value first.')
      return
    }
    if (!reveal && bite.tryIt.directionOptions && !dirInput) {
      setErrorMsg('Select a direction as well.')
      return
    }

    setChecking(true)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          reveal
            ? { numericId: bite.tryIt.numericId, lessonId, reveal: true }
            : {
                numericId: bite.tryIt.numericId,
                lessonId,
                value: numVal,
                direction: dirInput || undefined,
              }
        ),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data) {
        setErrorMsg(data?.error ?? `Server error (${res.status}) — please try again.`)
        return
      }
      const isFirstTry = !attempted
      if (!attempted) setAttempted(true)

      setResult({
        correct: Boolean(data.correct),
        revealed: Boolean(data.revealed),
        expectedValue: data.expectedValue,
        expectedDirection: data.expectedDirection ?? null,
        explanation: data.explanation ?? '',
      })

      if (isFirstTry) {
        onTryItResult?.(bite.id, bite.skillLabel, Boolean(data.correct))
      }
      if (!data.correct && data.mistakeType) {
        onMistakeFound(data.mistakeType)
      }
    } catch {
      setErrorMsg('Network error — please try again.')
    } finally {
      setChecking(false)
    }
  }

  const canContinue = result !== null

  return (
    <div className="scorr-card space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--mint)', color: 'var(--teal)' }}
        >
          Learn &amp; Try {biteNumber} of {totalBites}
        </span>
        <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
          Model → Worked Example → Try It
        </span>
      </div>

      {/* 1. Model it visually (Diagram first, text second, <=120 words) */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold">{bite.title}</h2>
        <div
          className="overflow-hidden rounded-[16px] p-2"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <LessonDiagram id={bite.diagram} />
        </div>
        <p className="max-w-[68ch] text-[0.96rem] leading-relaxed" style={{ color: 'var(--ink)' }}>
          {bite.summary}
        </p>
      </div>

      {/* 2. Worked Example (step-by-step reveal on tap) */}
      <div
        className="rounded-[16px] p-4 space-y-3"
        style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="scorr-eyebrow" style={{ color: 'var(--violet)' }}>
            Worked example
          </p>
          <span className="scorr-mono text-xs font-bold" style={{ color: 'var(--muted)' }}>
            {revealedSteps}/{totalWorkedSteps} steps
          </span>
        </div>
        <p className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
          {bite.workedExample.prompt}
        </p>

        <ol className="space-y-2">
          {bite.workedExample.steps.slice(0, revealedSteps).map((s, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 rounded-xl px-3 py-2 text-xs leading-relaxed"
              style={{ background: 'var(--card)', border: '1px solid var(--line)' }}
            >
              <span
                className="shrink-0 rounded-md px-2 py-0.5 font-extrabold uppercase"
                style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
              >
                {s.label}
              </span>
              <span className="scorr-mono font-semibold" style={{ color: 'var(--ink)' }}>
                {s.text}
              </span>
            </li>
          ))}
        </ol>

        {!allWorkedRevealed && (
          <button
            type="button"
            onClick={() => setRevealedSteps((n) => Math.min(totalWorkedSteps, n + 1))}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-extrabold"
            style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
          >
            <span>Predict &amp; reveal next step</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* 3. Try It (Numeric entry + direction/unit + hint ladder + IDK) */}
      <div
        className="rounded-[16px] p-4 space-y-3"
        style={{ background: 'var(--card2)', border: '1.5px solid var(--line)' }}
      >
        <p className="scorr-eyebrow">Try it · Numeric check</p>
        <p className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
          {bite.tryIt.question}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="sr-only" htmlFor={`num-${bite.id}`}>
            Numeric answer in {bite.tryIt.unit}
          </label>
          <input
            id={`num-${bite.id}`}
            type="number"
            step="any"
            inputMode="decimal"
            disabled={result?.correct === true || result?.revealed === true}
            value={magInput}
            onChange={(e) => {
              setMagInput(e.target.value)
              if (result && !result.correct && !result.revealed) setResult(null)
            }}
            placeholder="Magnitude"
            className="scorr-mono min-h-[44px] w-36 rounded-xl px-3.5 py-2 text-sm font-bold focus:outline-none"
            style={{
              background: 'var(--card)',
              border: '1.5px solid var(--line)',
              color: 'var(--ink)',
            }}
          />
          <span className="scorr-mono text-sm font-extrabold" style={{ color: 'var(--muted)' }}>
            {bite.tryIt.unit}
          </span>

          {bite.tryIt.directionOptions && (
            <div className="flex gap-1.5" role="radiogroup" aria-label="Direction">
              {bite.tryIt.directionOptions.map((dir) => {
                const active = dirInput === dir
                return (
                  <button
                    key={dir}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={result?.correct === true || result?.revealed === true}
                    onClick={() => {
                      setDirInput(dir)
                      if (result && !result.correct && !result.revealed) setResult(null)
                    }}
                    className="min-h-[44px] rounded-full px-3.5 py-1.5 text-xs font-extrabold capitalize"
                    style={
                      active
                        ? { background: 'var(--teal)', color: '#fff' }
                        : { background: 'var(--card)', color: 'var(--ink)', border: '1.5px solid var(--line)' }
                    }
                  >
                    {dir}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Hint Ladder */}
        {!result?.correct && !result?.revealed && (
          <div className="space-y-1.5">
            {hintLevel < 2 && (
              <button
                type="button"
                onClick={() => setHintLevel((h) => (h === 0 ? 1 : 2))}
                className="min-h-[36px] text-xs font-extrabold"
                style={{ color: 'var(--violet)' }}
              >
                {hintLevel === 0 ? 'Need a hint?' : 'Another hint?'}
              </button>
            )}
            {hintLevel >= 1 && (
              <div
                className="rounded-xl px-3 py-2 text-xs space-y-1"
                style={{ background: 'var(--violet-soft)', color: 'var(--ink)' }}
              >
                <p><b>Hint 1:</b> {bite.tryIt.hints[0]}</p>
                {hintLevel >= 2 && <p><b>Hint 2:</b> {bite.tryIt.hints[1]}</p>}
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <p className="text-xs font-bold" style={{ color: 'var(--coral)' }} role="alert">
            {errorMsg}
          </p>
        )}

        {result && (
          <div
            role="status"
            className="rounded-xl px-3.5 py-3 text-xs leading-relaxed"
            style={{
              background: result.correct ? 'var(--green-soft)' : 'var(--amber-soft)',
              color: 'var(--ink)',
            }}
          >
            <p className="flex items-center gap-1.5 font-extrabold">
              {result.correct && <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--green)' }} aria-hidden="true" />}
              <span>
                {result.correct
                  ? 'Correct!'
                  : result.revealed
                  ? `Answer: ${result.expectedValue} ${bite.tryIt.unit}${result.expectedDirection ? ` ${result.expectedDirection}` : ''} (saved to mistake notebook)`
                  : 'Not quite — try again or tap "show me" (saved to mistake notebook)'}
              </span>
            </p>
            <p className="mt-1">{result.explanation}</p>
          </div>
        )}

        {!result?.correct && !result?.revealed && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={checking}
              onClick={() => submitNumeric(false)}
              className="scorr-btn flex-1"
            >
              {checking ? 'Checking…' : 'Check answer'}
            </button>
            <button
              type="button"
              disabled={checking}
              onClick={() => submitNumeric(true)}
              className="scorr-btn scorr-btn-ghost"
            >
              I don&apos;t know yet — show me
            </button>
          </div>
        )}
      </div>

      <div className="scorr-sticky-cta">
        <button
          type="button"
          disabled={!canContinue}
          onClick={onContinue}
          className="scorr-btn w-full"
        >
          {canContinue ? 'Got it — next →' : 'Check or tap "show me" to continue'}
        </button>
      </div>
    </div>
  )
}
