'use client'

import { useState } from 'react'
import { ArrowRight, CheckCircle2, GraduationCap, XCircle } from 'lucide-react'
import type { PastExamQuestion } from '@/lib/queries/lessons'

interface GradePointResult {
  criterion: string
  earned: boolean
  feedback: string
}

interface GradeResponse {
  totalScore: number
  maxScore: number
  points: GradePointResult[]
  overallFeedback: string
}

interface BossFrqCardProps {
  question: PastExamQuestion | null
  onXpEarned: (xp: number) => void
  onContinue: () => void
}

export function BossFrqCard({ question, onXpEarned, onContinue }: BossFrqCardProps) {
  const [answerText, setAnswerText] = useState('')
  const [grading, setGrading] = useState(false)
  const [result, setResult] = useState<GradeResponse | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [showRubric, setShowRubric] = useState(false)

  if (!question) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-center">
        <p className="text-sm text-slate-600">
          No past-exam FRQ added for this lesson yet.
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-base font-bold text-white"
        >
          <span>Finish Lesson</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    )
  }

  async function handleGrade() {
    if (!question || !answerText.trim() || grading) return
    setGrading(true)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/grade-frq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: question.id,
          answerText: answerText.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(
          data.error ??
            'Could not grade right now. Check the official rubric below to self-score!'
        )
        setShowRubric(true)
        return
      }
      setResult(data as GradeResponse)
      onXpEarned((data.totalScore ?? 0) * 5)
    } catch {
      setErrorMsg('Connection issue — check the official rubric below to self-score.')
      setShowRubric(true)
    } finally {
      setGrading(false)
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 ring-1 ring-indigo-200">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          Boss FRQ · {question.year} {question.exam_type}
        </span>
        <span className="text-xs font-bold text-slate-500">
          {question.points} pts
        </span>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {question.question_ref}
        </p>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
          {question.question_text}
        </p>
      </div>

      {!result && (
        <div className="space-y-3">
          <label htmlFor="boss-frq-answer" className="block text-xs font-bold text-slate-700">
            Your Free-Response Answer
          </label>
          <textarea
            id="boss-frq-answer"
            rows={5}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder="Show your equations, reasoning, units, and direction..."
            className="w-full rounded-2xl border border-slate-200 p-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
          />

          {errorMsg && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handleGrade}
              disabled={!answerText.trim() || grading}
              className="flex min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-teal-600 px-5 text-sm font-bold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {grading ? 'Grading against rubric…' : 'Grade My Answer'}
            </button>
            <button
              type="button"
              onClick={() => setShowRubric((s) => !s)}
              className="min-h-[48px] rounded-2xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {showRubric ? 'Hide Rubric' : 'Self-Score Rubric'}
            </button>
          </div>
        </div>
      )}

      {showRubric && !result && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Official Scoring Rubric
          </p>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {question.rubric.map((r, i) => (
              <li key={i} className="flex justify-between gap-2">
                <span>• {r.criterion}</span>
                <span className="shrink-0 font-bold text-slate-500">
                  {r.points} pt{r.points > 1 ? 's' : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4">
            <p className="text-lg font-extrabold text-teal-950">
              Score: {result.totalScore} / {result.maxScore}
            </p>
            <p className="mt-1 text-sm text-teal-900">{result.overallFeedback}</p>
          </div>

          <ul className="space-y-2">
            {result.points.map((pt, i) => (
              <li
                key={i}
                className={`rounded-2xl border p-3.5 text-xs ${
                  pt.earned
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-rose-200 bg-rose-50 text-rose-950'
                }`}
              >
                <p className="flex items-start gap-2 font-bold">
                  {pt.earned ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                  )}
                  <span>{pt.criterion}</span>
                </p>
                <p className="mt-1 pl-6">{pt.feedback}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={onContinue}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-base font-bold text-white hover:bg-slate-800"
      >
        <span>{result ? 'Finish Lesson' : 'Skip to Finish'}</span>
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
