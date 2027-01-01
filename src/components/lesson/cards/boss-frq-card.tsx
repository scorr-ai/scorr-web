'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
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
  onXpEarned: (xp: number, source: string) => void
  onGraded?: (questionId: string, answerText?: string) => void
  onContinue: () => void
}

export function BossFrqCard({ question, onXpEarned, onGraded, onContinue }: BossFrqCardProps) {
  const [answerText, setAnswerText] = useState('')
  const [grading, setGrading] = useState(false)
  const [result, setResult] = useState<GradeResponse | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [showRubric, setShowRubric] = useState(false)

  if (!question) {
    return (
      <div className="scorr-card space-y-4 text-center">
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          No past-exam FRQ added for this lesson yet.
        </p>
        <button type="button" onClick={onContinue} className="scorr-btn w-full">
          Finish Lesson →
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
      onGraded?.(question.id, answerText.trim())
      onXpEarned((data.totalScore ?? 0) * 5, `boss-frq:${question.id}`)
    } catch {
      setErrorMsg('Connection issue — check the official rubric below to self-score.')
      setShowRubric(true)
    } finally {
      setGrading(false)
    }
  }

  return (
    <div className="scorr-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}
        >
          {question.exam_type.toLowerCase().includes('scorr practice')
            ? `Boss FRQ · ${question.exam_type}`
            : `Boss FRQ · ${question.year} ${question.exam_type}`}
        </span>
        <span className="scorr-mono text-xs font-bold" style={{ color: 'var(--muted)' }}>
          {question.points} pts
        </span>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
          {question.question_ref}
        </p>
        <p
          className="mt-2 max-w-[68ch] whitespace-pre-wrap text-sm leading-relaxed"
          style={{ color: 'var(--ink)' }}
        >
          {question.question_text}
        </p>
      </div>

      {!result && (
        <div className="space-y-3">
          <label
            htmlFor="boss-frq-answer"
            className="block text-xs font-bold"
            style={{ color: 'var(--muted)' }}
          >
            Your answer
          </label>
          <textarea
            id="boss-frq-answer"
            rows={5}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder="Show your equations, reasoning, units, and direction..."
            className="w-full rounded-[16px] p-4 text-sm leading-relaxed focus:outline-none"
            style={{
              background: 'var(--card2)',
              border: '1.5px solid var(--line)',
              color: 'var(--ink)',
            }}
          />

          {errorMsg && (
            <div
              className="rounded-[14px] px-4 py-3 text-xs font-semibold"
              style={{ background: 'var(--amber-soft)', color: 'var(--ink)' }}
            >
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleGrade}
              disabled={!answerText.trim() || grading}
              className="scorr-btn scorr-btn-violet flex-1"
            >
              {grading ? 'Grading against rubric…' : 'Grade against the rubric'}
            </button>
            {question.rubric.length > 0 && (
              <button
                type="button"
                aria-expanded={showRubric}
                onClick={() => setShowRubric((s) => !s)}
                className="scorr-btn scorr-btn-ghost"
              >
                {showRubric ? 'Hide Rubric' : 'Self-Score Rubric'}
              </button>
            )}
          </div>
        </div>
      )}

      {showRubric && !result && (
        <div
          className="space-y-2 rounded-[14px] p-4"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
            {question.exam_type.toLowerCase().includes('scorr practice')
              ? 'Scorr practice FRQ · rubric'
              : 'Official Scoring Rubric'}
          </p>
          <ul className="space-y-1.5 text-xs" style={{ color: 'var(--ink)' }}>
            {question.rubric.map((r, i) => (
              <li key={i} className="flex justify-between gap-2">
                <span>• {r.criterion}</span>
                <span className="scorr-mono shrink-0 font-bold" style={{ color: 'var(--muted)' }}>
                  {r.points} pt{r.points > 1 ? 's' : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result && (
        <div className="space-y-3" role="status">
          <div className="rounded-[14px] p-4" style={{ background: 'var(--mint)' }}>
            <p className="text-lg font-extrabold" style={{ color: 'var(--teal)' }}>
              Rubric score: {result.totalScore} / {result.maxScore}
            </p>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink)' }}>
              {result.overallFeedback}
            </p>
          </div>

          <ul className="space-y-2">
            {result.points.map((pt, i) => (
              <li
                key={i}
                className="rounded-[14px] p-3.5 text-xs"
                style={{
                  background: pt.earned ? 'var(--green-soft)' : 'var(--coral-soft)',
                  border: `1.5px solid ${pt.earned ? 'var(--green)' : 'var(--coral)'}`,
                  color: 'var(--ink)',
                }}
              >
                <p className="flex items-start gap-2 font-bold">
                  {pt.earned ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--green)' }} aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--coral)' }} aria-hidden="true" />
                  )}
                  <span>{pt.criterion}</span>
                </p>
                <p className="mt-1 pl-6">{pt.feedback}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="scorr-sticky-cta">
        <button type="button" onClick={onContinue} className="scorr-btn w-full">
          {result ? 'Finish lesson →' : 'Skip to finish →'}
        </button>
      </div>
    </div>
  )
}
