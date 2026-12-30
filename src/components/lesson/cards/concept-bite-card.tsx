'use client'

import { useState } from 'react'
import { ArrowRight, BookOpen } from 'lucide-react'
import type { Problem } from '@/lib/queries/lessons'
import { ConceptNoteRenderer } from '../concept-note-renderer'

interface ConceptBiteCardProps {
  markdownChunk: string
  biteIndex: number
  totalBites: number
  checkProblem?: Problem
  onContinue: () => void
}

export function ConceptBiteCard({
  markdownChunk,
  biteIndex,
  totalBites,
  checkProblem,
  onContinue,
}: ConceptBiteCardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<{ correct: boolean; explanation: string } | null>(null)

  const checkAnswered = !checkProblem || result !== null

  async function handleCheckSelect(idx: number) {
    if (!checkProblem || checking || result) return
    setSelected(idx)
    setChecking(true)
    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: checkProblem.id, selectedIndex: idx }),
      })
      const data = await res.json()
      setResult({
        correct: Boolean(data.correct),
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
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
          <BookOpen className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
          Concept {biteIndex + 1} of {totalBites}
        </span>
        <span className="text-xs font-medium text-slate-400">~1 min</span>
      </div>

      <div className="overflow-x-hidden">
        <ConceptNoteRenderer conceptNote={markdownChunk} />
      </div>

      {checkProblem && Array.isArray(checkProblem.options) && checkProblem.options.length >= 2 && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-teal-800">
            Quick pulse check
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {checkProblem.question.replace(/^\[FRQ\]\s*/, '')}
          </p>
          <div className="space-y-2">
            {checkProblem.options.map((opt, idx) => {
              const isSelected = selected === idx
              let style = 'border-slate-200 bg-white text-slate-800 hover:border-teal-400'
              if (result && isSelected) {
                style = result.correct
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                  : 'border-rose-400 bg-rose-50 text-rose-950'
              } else if (isSelected) {
                style = 'border-teal-500 bg-teal-50 text-teal-950'
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={checking || result !== null}
                  onClick={() => handleCheckSelect(idx)}
                  className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border-2 px-3.5 py-2 text-left text-sm font-medium transition-colors ${style}`}
                >
                  <span className="font-mono text-xs text-slate-400">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{opt}</span>
                </button>
              )
            })}
          </div>
          {result && (
            <p className="text-xs leading-relaxed text-slate-700">
              <span className="font-bold">
                {result.correct ? '✓ Nice! ' : 'Heads up: '}
              </span>
              {result.explanation}
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        disabled={!checkAnswered}
        onClick={onContinue}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 motion-reduce:transition-none"
      >
        <span>{checkAnswered ? 'Next' : 'Answer the check to continue'}</span>
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
