'use client'

import { useState } from 'react'
import { AlertTriangle, ArrowRight, CheckCircle2, HelpCircle, Trophy } from 'lucide-react'
import type { Problem } from '@/lib/queries/lessons'

interface QuickChecksCardProps {
  problems: Problem[]
  onXpEarned: (xp: number) => void
  onMistakeFound: (diagnosis: string) => void
  onCompleteChecks: (correctCount: number, totalCount: number) => void
}

type AnswerState = 'idle' | 'correct' | 'wrong'

export function QuickChecksCard({
  problems,
  onXpEarned,
  onMistakeFound,
  onCompleteChecks,
}: QuickChecksCardProps) {
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answerState, setAnswerState] = useState<AnswerState>('idle')
  const [explanation, setExplanation] = useState('')
  const [mistakeType, setMistakeType] = useState<string | null>(null)
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0)
  const [loading, setLoading] = useState(false)
  const [correctIds, setCorrectIds] = useState<Set<string>>(new Set())

  if (problems.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-center">
        <p className="text-sm text-slate-600">No quick check questions for this lesson yet.</p>
        <button
          type="button"
          onClick={() => onCompleteChecks(0, 0)}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-base font-bold text-white"
        >
          <span>Continue</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    )
  }

  const problem = problems[idx]
  const hints = Array.isArray(problem.hints) ? problem.hints : []
  const options = problem.options ?? []

  async function handleSubmit() {
    if (selected === null || loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: problem.id, selectedIndex: selected }),
      })
      const data = await res.json()
      setExplanation(data.explanation ?? problem.explanation ?? '')

      if (data.correct) {
        setAnswerState('correct')
        if (!correctIds.has(problem.id)) {
          setCorrectIds((prev) => new Set(prev).add(problem.id))
          onXpEarned(5)
        }
      } else {
        setAnswerState('wrong')
        const diag: string | null = data.mistakeType ?? problem.mistake_type ?? problem.concept ?? null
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
    setAnswerState('idle')
    setExplanation('')
    setMistakeType(null)
    setHintLevel(0)
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 ring-1 ring-teal-200">
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          Check {idx + 1} of {problems.length}
        </span>
        <span className="text-xs font-semibold text-slate-500">
          {correctIds.size} correct
        </span>
      </div>

      <p className="text-base font-bold leading-snug text-slate-900">
        {problem.question.replace(/^\[FRQ\]\s*/, '')}
      </p>

      {/* Pre-written Hint Ladder */}
      {answerState === 'idle' && (
        <div className="space-y-2">
          {hintLevel < 2 && (
            <button
              type="button"
              onClick={() => setHintLevel((h) => (h === 0 ? 1 : 2))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <HelpCircle className="h-4 w-4 text-teal-600" aria-hidden="true" />
              {hintLevel === 0 ? 'Need a nudge? (Hint 1)' : 'Show setup (Hint 2)'}
            </button>
          )}

          {hintLevel >= 1 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950 space-y-1.5">
              <p>
                <span className="font-bold">Hint 1 (Nudge): </span>
                {hints[0] ?? 'Identify what the question is asking for and list your known values.'}
              </p>
              {hintLevel >= 2 && (
                <p>
                  <span className="font-bold">Hint 2 (Setup): </span>
                  {hints[1] ?? (problem.concept ? `Focus on: ${problem.concept}.` : 'Write down the key equation first.')}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Choices */}
      <div className="space-y-2.5" role="radiogroup" aria-label="Answer choices">
        {options.map((opt, i) => {
          const isSelected = selected === i
          let style =
            'border-slate-200 bg-white text-slate-800 hover:border-teal-400 hover:bg-teal-50/50'
          if (isSelected && answerState === 'idle') {
            style = 'border-teal-600 bg-teal-50 text-teal-950'
          } else if (answerState === 'correct' && isSelected) {
            style = 'border-emerald-500 bg-emerald-50 text-emerald-950'
          } else if (answerState === 'wrong' && isSelected) {
            style = 'border-rose-400 bg-rose-50 text-rose-950'
          }

          return (
            <button
              key={i}
              type="button"
              disabled={answerState !== 'idle'}
              onClick={() => setSelected(i)}
              className={`flex min-h-[48px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 motion-reduce:transition-none ${style}`}
            >
              <span className="font-mono text-xs text-slate-400">
                {String.fromCharCode(65 + i)}.
              </span>
              <span>{opt}</span>
            </button>
          )
        })}
      </div>

      {/* Feedback & Mistake Diagnosis */}
      {answerState === 'correct' && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <p className="inline-flex items-center gap-1.5 font-bold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Correct! +5 XP
          </p>
          <p className="mt-1">{explanation}</p>
        </div>
      )}

      {answerState === 'wrong' && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950 space-y-2">
          <p className="inline-flex items-center gap-1.5 font-bold">
            <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
            Not quite — saved to your mistake notebook
          </p>
          {mistakeType && (
            <p className="rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-rose-900">
              Diagnosis: {mistakeType}
            </p>
          )}
          <p className="text-rose-900">{explanation}</p>
        </div>
      )}

      {/* Primary Action */}
      {answerState === 'idle' ? (
        <button
          type="button"
          disabled={selected === null || loading}
          onClick={handleSubmit}
          className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-teal-600 px-6 py-3.5 text-base font-bold text-white shadow-sm hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          {loading ? 'Checking…' : 'Check Answer'}
        </button>
      ) : (
        <div className="flex gap-2">
          {answerState === 'wrong' && (
            <button
              type="button"
              onClick={() => {
                setSelected(null)
                setAnswerState('idle')
                setExplanation('')
                setMistakeType(null)
              }}
              className="min-h-[52px] rounded-2xl border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Try Again
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-base font-bold text-white shadow-sm hover:bg-teal-700"
          >
            <span>{idx + 1 < problems.length ? 'Next Question' : 'Continue to Boss FRQ'}</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
