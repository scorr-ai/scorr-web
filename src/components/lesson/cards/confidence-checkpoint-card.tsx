'use client'

import { useState } from 'react'
import { CheckCircle2, AlertCircle, XCircle } from 'lucide-react'
import type { CheckpointQuestionPrompt } from '@/lib/lesson/checkpoint-prompts'
import { LessonDiagram } from '../lesson-diagrams'

export interface SkillStatus {
  label: string
  mastered: boolean
}

interface ConfidenceCheckpointCardProps {
  lessonId: string
  skills: SkillStatus[]
  checksCorrect: number
  checksTotal: number
  checkpointQuestions: CheckpointQuestionPrompt[]
  onMistakeFound?: (diagnosis: string) => void
  onContinue: () => void
}

interface CheckItemState {
  selectedIndex?: number | null
  magInput?: string
  dirInput?: string
  checked: boolean
  correct: boolean | null
  correctIndex: number | null
  expectedValue: number | null
  expectedDirection: string | null
  explanation: string | null
  checking: boolean
  errorMsg?: string | null
}

export function ConfidenceCheckpointCard({
  lessonId,
  skills,
  checksCorrect,
  checksTotal,
  checkpointQuestions,
  onMistakeFound,
  onContinue,
}: ConfidenceCheckpointCardProps) {
  const [itemStates, setItemStates] = useState<Record<string, CheckItemState>>({})
  const [skipping, setSkipping] = useState(false)

  async function submitMcqCheckpoint(q: CheckpointQuestionPrompt, idx: number) {
    setItemStates((prev) => ({
      ...prev,
      [q.id]: {
        ...prev[q.id],
        selectedIndex: idx,
        checked: false,
        correct: null,
        correctIndex: null,
        expectedValue: null,
        expectedDirection: null,
        explanation: null,
        checking: true,
        errorMsg: null,
      },
    }))
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkpointId: q.id, lessonId, selectedIndex: idx }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data) {
        setItemStates((prev) => ({
          ...prev,
          [q.id]: {
            ...prev[q.id],
            selectedIndex: idx,
            checked: false,
            correct: null,
            correctIndex: null,
            expectedValue: null,
            expectedDirection: null,
            explanation: null,
            checking: false,
            errorMsg: data?.error ?? 'Could not verify right now.',
          },
        }))
        return
      }
      if (!data.correct && data.mistakeType) {
        onMistakeFound?.(data.mistakeType)
      }
      setItemStates((prev) => ({
        ...prev,
        [q.id]: {
          ...prev[q.id],
          selectedIndex: idx,
          checked: true,
          correct: Boolean(data.correct),
          correctIndex: typeof data.correctIndex === 'number' ? data.correctIndex : null,
          expectedValue: null,
          expectedDirection: null,
          explanation: data.explanation ?? null,
          checking: false,
          errorMsg: null,
        },
      }))
    } catch {
      setItemStates((prev) => ({
        ...prev,
        [q.id]: {
          ...prev[q.id],
          selectedIndex: idx,
          checked: false,
          correct: null,
          correctIndex: null,
          expectedValue: null,
          expectedDirection: null,
          explanation: null,
          checking: false,
          errorMsg: 'Network error — please try again.',
        },
      }))
    }
  }

  async function submitNumericCheckpoint(q: CheckpointQuestionPrompt) {
    const st = itemStates[q.id]
    const numVal = Number(st?.magInput ?? '')
    if (!Number.isFinite(numVal)) {
      setItemStates((prev) => ({
        ...prev,
        [q.id]: {
          ...prev[q.id],
          checked: false,
          correct: null,
          correctIndex: null,
          expectedValue: null,
          expectedDirection: null,
          explanation: null,
          checking: false,
          errorMsg: 'Enter a number first.',
        },
      }))
      return
    }
    if (q.directionOptions && !st?.dirInput) {
      setItemStates((prev) => ({
        ...prev,
        [q.id]: {
          ...prev[q.id],
          checked: false,
          correct: null,
          correctIndex: null,
          expectedValue: null,
          expectedDirection: null,
          explanation: null,
          checking: false,
          errorMsg: 'Select a direction.',
        },
      }))
      return
    }

    setItemStates((prev) => ({
      ...prev,
      [q.id]: {
        ...prev[q.id],
        checked: false,
        correct: null,
        correctIndex: null,
        expectedValue: null,
        expectedDirection: null,
        explanation: null,
        checking: true,
        errorMsg: null,
      },
    }))
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkpointId: q.id,
          lessonId,
          value: numVal,
          direction: st?.dirInput || undefined,
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data) {
        setItemStates((prev) => ({
          ...prev,
          [q.id]: {
            ...prev[q.id],
            checked: false,
            correct: null,
            correctIndex: null,
            expectedValue: null,
            expectedDirection: null,
            explanation: null,
            checking: false,
            errorMsg: data?.error ?? 'Could not verify right now.',
          },
        }))
        return
      }
      if (!data.correct && data.mistakeType) {
        onMistakeFound?.(data.mistakeType)
      }
      setItemStates((prev) => ({
        ...prev,
        [q.id]: {
          ...prev[q.id],
          checked: true,
          correct: Boolean(data.correct),
          correctIndex: null,
          expectedValue: typeof data.expectedValue === 'number' ? data.expectedValue : null,
          expectedDirection: data.expectedDirection ?? null,
          explanation: data.explanation ?? null,
          checking: false,
          errorMsg: null,
        },
      }))
    } catch {
      setItemStates((prev) => ({
        ...prev,
        [q.id]: {
          ...prev[q.id],
          checked: false,
          correct: null,
          correctIndex: null,
          expectedValue: null,
          expectedDirection: null,
          explanation: null,
          checking: false,
          errorMsg: 'Network error — please try again.',
        },
      }))
    }
  }

  async function handleSkipCheckpoint() {
    setSkipping(true)
    const unattempted = checkpointQuestions.filter((q) => !itemStates[q.id]?.checked)
    for (const q of unattempted) {
      try {
        const res = await fetch('/api/check-answer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ checkpointId: q.id, lessonId, skip: true }),
        })
        const data = await res.json().catch(() => null)
        if (data?.mistakeType) {
          onMistakeFound?.(data.mistakeType)
        }
      } catch {
        // continue
      }
    }
    setSkipping(false)
    onContinue()
  }

  const allAnswered =
    checkpointQuestions.length === 0 ||
    checkpointQuestions.every((q) => itemStates[q.id]?.checked)

  const checkpointSkills: SkillStatus[] = checkpointQuestions
    .filter((q) => itemStates[q.id]?.checked)
    .map((q) => ({
      label: q.skillLabel,
      mastered: Boolean(itemStates[q.id]?.correct),
    }))

  const combinedSkills = [...skills, ...checkpointSkills]
  const mastered = combinedSkills.filter((s) => s.mastered)
  const shaky = combinedSkills.filter((s) => !s.mastered)

  return (
    <div className="scorr-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
        >
          Confidence checkpoint
        </span>
        {checksTotal > 0 && (
          <span className="scorr-mono text-xs font-bold" style={{ color: 'var(--muted)' }}>
            {checksCorrect}/{checksTotal} first-try checks
          </span>
        )}
      </div>

      <div>
        <h2 className="text-xl font-extrabold">Mixed confidence check</h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
          Answer these mixed checks (numeric, trap, and visual) or skip to flag them for review.
        </p>
      </div>

      {checkpointQuestions.length > 0 && (
        <div className="space-y-4">
          {checkpointQuestions.map((q, qIdx) => {
            const st = itemStates[q.id]
            return (
              <div
                key={q.id}
                className="space-y-3 rounded-[16px] p-4"
                style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
              >
                <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--teal)' }}>
                  Check {qIdx + 1} · {q.kind === 'numeric' ? 'Numeric' : q.kind === 'trap' ? 'Concept trap' : 'Graph / Diagram'}
                </p>

                {q.diagram && (
                  <div className="overflow-x-auto rounded-xl p-2" style={{ background: 'var(--card)', border: '1px solid var(--line)' }}>
                    <LessonDiagram id={q.diagram} />
                  </div>
                )}

                <p className="max-w-[68ch] text-sm font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                  {q.question}
                </p>

                {q.kind === 'numeric' ? (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        inputMode="decimal"
                        disabled={Boolean(st?.checked)}
                        value={st?.magInput ?? ''}
                        onChange={(e) =>
                          setItemStates((prev) => ({
                            ...prev,
                            [q.id]: {
                              ...prev[q.id],
                              checked: false,
                              correct: null,
                              correctIndex: null,
                              expectedValue: null,
                              expectedDirection: null,
                              explanation: null,
                              checking: false,
                              magInput: e.target.value,
                              errorMsg: null,
                            },
                          }))
                        }
                        placeholder="Value"
                        aria-label={`Numeric answer for check ${qIdx + 1}`}
                        className="scorr-mono min-h-[44px] w-32 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none"
                        style={{
                          background: 'var(--card)',
                          border: '1.5px solid var(--line)',
                          color: 'var(--ink)',
                        }}
                      />
                      {q.unit && (
                        <span className="scorr-mono text-xs font-extrabold" style={{ color: 'var(--muted)' }}>
                          {q.unit}
                        </span>
                      )}
                      {q.directionOptions?.map((dir) => {
                        const active = st?.dirInput === dir
                        return (
                          <button
                            key={dir}
                            type="button"
                            disabled={Boolean(st?.checked)}
                            onClick={() =>
                              setItemStates((prev) => ({
                                ...prev,
                                [q.id]: {
                                  ...prev[q.id],
                                  checked: false,
                                  correct: null,
                                  correctIndex: null,
                                  expectedValue: null,
                                  expectedDirection: null,
                                  explanation: null,
                                  checking: false,
                                  dirInput: dir,
                                  errorMsg: null,
                                },
                              }))
                            }
                            className="min-h-[44px] rounded-full px-3 text-xs font-extrabold"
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
                      {!st?.checked && (
                        <button
                          type="button"
                          disabled={Boolean(st?.checking)}
                          onClick={() => void submitNumericCheckpoint(q)}
                          className="scorr-btn min-h-[44px] px-4 py-2 text-xs"
                        >
                          {st?.checking ? 'Checking…' : 'Check'}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    {(q.options ?? []).map((opt, oIdx) => {
                      const isSel = st?.selectedIndex === oIdx
                      const isCorr = st?.checked && st.correctIndex === oIdx
                      const isWrong = st?.checked && isSel && !st.correct
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={Boolean(st?.checked || st?.checking)}
                          onClick={() => void submitMcqCheckpoint(q, oIdx)}
                          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-left text-xs font-bold transition-colors"
                          style={{
                            background: isCorr
                              ? 'var(--green-soft)'
                              : isWrong
                              ? 'var(--coral-soft)'
                              : isSel
                              ? 'var(--mint)'
                              : 'var(--card)',
                            border: `1.5px solid ${
                              isCorr
                                ? 'var(--green)'
                                : isWrong
                                ? 'var(--coral)'
                                : isSel
                                ? 'var(--teal)'
                                : 'var(--line)'
                            }`,
                            color: 'var(--ink)',
                          }}
                        >
                          <span className="scorr-mono font-extrabold">{String.fromCharCode(65 + oIdx)}</span>
                          <span className="flex-1">{opt}</span>
                          {isCorr && <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--green)' }} />}
                          {isWrong && <XCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--coral)' }} />}
                        </button>
                      )
                    })}
                  </div>
                )}

                {st?.errorMsg && (
                  <p className="text-xs font-bold" style={{ color: 'var(--coral)' }} role="alert">
                    {st.errorMsg}
                  </p>
                )}

                {st?.checked && (
                  <div
                    className="rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                    style={{
                      background: st.correct ? 'var(--green-soft)' : 'var(--amber-soft)',
                      color: 'var(--ink)',
                    }}
                  >
                    <p className="font-extrabold">
                      {st.correct
                        ? '✓ Correct'
                        : st.expectedValue !== null
                        ? `Answer: ${st.expectedValue}${q.unit ? ` ${q.unit}` : ''}${st.expectedDirection ? ` ${st.expectedDirection}` : ''}`
                        : 'Not quite'}
                    </p>
                    {st.explanation && <p className="mt-1 max-w-[68ch]">{st.explanation}</p>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {mastered.length > 0 && (
        <div
          className="rounded-[16px] p-4 space-y-2"
          style={{ background: 'var(--green-soft)' }}
        >
          <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--green)' }}>
            You can now
          </p>
          <ul className="space-y-1.5 text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            {mastered.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--green)' }} aria-hidden="true" />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {shaky.length > 0 && (
        <div
          className="rounded-[16px] p-4 space-y-2"
          style={{ background: 'var(--amber-soft)' }}
        >
          <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--amber)' }}>
            Still shaky (added to Mistake Notebook)
          </p>
          <ul className="space-y-1.5 text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            {shaky.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--amber)' }} aria-hidden="true" />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!allAnswered}
          onClick={onContinue}
          className="scorr-btn flex-1 disabled:opacity-50"
        >
          {allAnswered ? 'Continue to finish →' : 'Answer all checks to continue'}
        </button>
        {!allAnswered && (
          <button
            type="button"
            disabled={skipping}
            onClick={() => void handleSkipCheckpoint()}
            className="scorr-btn scorr-btn-ghost"
          >
            {skipping ? 'Saving…' : 'Skip checkpoint'}
          </button>
        )}
      </div>
    </div>
  )
}
