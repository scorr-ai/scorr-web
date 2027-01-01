'use client'

import { useState } from 'react'
import { CheckCircle2, AlertCircle, XCircle } from 'lucide-react'
import type { Problem } from '@/lib/queries/lessons'

export interface SkillStatus {
  label: string
  mastered: boolean
}

interface ConfidenceCheckpointCardProps {
  skills: SkillStatus[]
  checksCorrect: number
  checksTotal: number
  checkpointProblems?: Problem[]
  onMistakeFound?: (diagnosis: string) => void
  onContinue: () => void
}

interface CheckItemState {
  selectedIndex: number | null
  checked: boolean
  correct: boolean | null
  correctIndex: number | null
  explanation: string | null
  checking: boolean
}

export function ConfidenceCheckpointCard({
  skills,
  checksCorrect,
  checksTotal,
  checkpointProblems = [],
  onMistakeFound,
  onContinue,
}: ConfidenceCheckpointCardProps) {
  const [itemStates, setItemStates] = useState<Record<string, CheckItemState>>({})

  async function submitCheckpointQuestion(problem: Problem, idx: number) {
    setItemStates((prev) => ({
      ...prev,
      [problem.id]: {
        selectedIndex: idx,
        checked: false,
        correct: null,
        correctIndex: null,
        explanation: null,
        checking: true,
      },
    }))
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: problem.id, selectedIndex: idx }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data) {
        setItemStates((prev) => ({
          ...prev,
          [problem.id]: {
            selectedIndex: idx,
            checked: true,
            correct: false,
            correctIndex: null,
            explanation: data?.error ?? 'Could not verify right now.',
            checking: false,
          },
        }))
        return
      }
      if (!data.correct && data.mistakeType) {
        onMistakeFound?.(data.mistakeType)
      }
      setItemStates((prev) => ({
        ...prev,
        [problem.id]: {
          selectedIndex: idx,
          checked: true,
          correct: Boolean(data.correct),
          correctIndex: typeof data.correctIndex === 'number' ? data.correctIndex : null,
          explanation: data.explanation ?? null,
          checking: false,
        },
      }))
    } catch {
      setItemStates((prev) => ({
        ...prev,
        [problem.id]: {
          selectedIndex: idx,
          checked: true,
          correct: false,
          correctIndex: null,
          explanation: 'Network error — please try again.',
          checking: false,
        },
      }))
    }
  }

  const checkpointSkills: SkillStatus[] = checkpointProblems
    .filter((p) => itemStates[p.id]?.checked)
    .map((p) => ({
      label: p.concept ? `Apply ${p.concept}` : p.question.slice(0, 56),
      mastered: Boolean(itemStates[p.id]?.correct),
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
        <h2 className="text-xl font-extrabold">Where you stand right now</h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
          Based on your numeric Try-Its, quick checks{checkpointProblems.length > 0 ? ', and mixed synthesis below' : ''}.
        </p>
      </div>

      {checkpointProblems.length > 0 && (
        <div className="space-y-4">
          {checkpointProblems.map((prob, qIdx) => {
            const st = itemStates[prob.id]
            return (
              <div
                key={prob.id}
                className="space-y-3 rounded-[16px] p-4"
                style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
              >
                <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--teal)' }}>
                  Synthesis check {qIdx + 1} · {prob.concept || 'Mixed'}
                </p>
                <p className="max-w-[68ch] text-sm font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                  {prob.question}
                </p>
                <div className="grid gap-2">
                  {prob.options.map((opt, oIdx) => {
                    const isSel = st?.selectedIndex === oIdx
                    const isCorr = st?.checked && st.correctIndex === oIdx
                    const isWrong = st?.checked && isSel && !st.correct
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={Boolean(st?.checked || st?.checking)}
                        onClick={() => void submitCheckpointQuestion(prob, oIdx)}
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
                {st?.checked && st.explanation && (
                  <p className="max-w-[68ch] text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                    {st.explanation}
                  </p>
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

      {combinedSkills.length === 0 && (
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          You finished {checksCorrect} of {checksTotal} quick checks on your first try.
        </p>
      )}

      <button type="button" onClick={onContinue} className="scorr-btn w-full">
        Continue to finish →
      </button>
    </div>
  )
}
