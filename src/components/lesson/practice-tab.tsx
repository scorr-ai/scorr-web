'use client'

import { useState } from 'react'
import type { Problem } from '@/lib/queries/lessons'

interface PracticeTabProps {
  problems: Problem[]
  lessonTitle: string
  onXpEarned: (xp: number) => void
  onWeakConceptFound: (concept: string) => void
  onComplete: (finalXp: number, score: number) => Promise<void>
  nextLessonHref: string
}

type AnswerState = 'idle' | 'correct' | 'wrong' | 'revealed'

interface QuestionProgress {
  selected: number | null
  answerState: AnswerState
  explanation: string
  loading: boolean
  everCorrect: boolean
}

const DEFAULT_Q_STATE: QuestionProgress = {
  selected: null,
  answerState: 'idle',
  explanation: '',
  loading: false,
  everCorrect: false,
}

export function PracticeTab({
  problems,
  onXpEarned,
  onWeakConceptFound,
  onComplete,
  nextLessonHref,
}: PracticeTabProps) {
  const [states, setStates] = useState<Record<string, QuestionProgress>>({})
  const [earnedXp, setEarnedXp] = useState(0)
  const [saving, setSaving] = useState(false)

  const totalProblems = problems.length
  const completedCount = problems.filter((p) => states[p.id]?.everCorrect).length
  const answeredCount = problems.filter((p) => {
    const st = states[p.id]?.answerState
    return st && st !== 'idle'
  }).length

  function getState(id: string): QuestionProgress {
    return states[id] ?? DEFAULT_Q_STATE
  }

  function updateState(id: string, patch: Partial<QuestionProgress>) {
    setStates((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? DEFAULT_Q_STATE), ...patch },
    }))
  }

  const handleSubmit = async (problem: Problem) => {
    const current = getState(problem.id)
    if (current.selected === null || current.loading) return
    updateState(problem.id, { loading: true })

    try {
      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: problem.id, selectedIndex: current.selected }),
      })
      const data = await res.json()

      if (data.correct) {
        const gained = current.everCorrect ? 0 : 5
        if (gained > 0) {
          setEarnedXp((prev) => prev + gained)
          onXpEarned(gained)
        }
        updateState(problem.id, {
          loading: false,
          answerState: 'correct',
          explanation: data.explanation ?? '',
          everCorrect: true,
        })
      } else {
        if (problem.concept) onWeakConceptFound(problem.concept)
        updateState(problem.id, {
          loading: false,
          answerState: 'wrong',
          explanation: data.explanation ?? '',
        })
      }
    } catch {
      updateState(problem.id, {
        loading: false,
        answerState: 'wrong',
        explanation: 'Could not check answer. Please try again.',
      })
    }
  }

  const handleFinish = async () => {
    setSaving(true)
    await onComplete(earnedXp, completedCount)
    setSaving(false)
    window.location.href = nextLessonHref
  }

  const handleResetAll = () => {
    setStates({})
    setEarnedXp(0)
  }

  if (totalProblems === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center text-sm text-slate-400">
        No practice questions added for this lesson yet.
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Sticky Progress Header */}
      <div className="px-6 py-3 border-b border-slate-100 bg-slate-50 shrink-0">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-slate-500">
            All {totalProblems} Practice Questions ({answeredCount} answered)
          </span>
          <span className="text-xs font-semibold text-teal-600">
            {completedCount}/{totalProblems} correct{earnedXp > 0 ? ` · +${earnedXp} XP` : ''}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-1.5">
          <div
            className="bg-teal-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${(completedCount / totalProblems) * 100}%` }}
          />
        </div>
      </div>

      {/* All Questions Scrollable List */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {problems.map((problem, idx) => {
          const st = getState(problem.id)
          const isFRQ = problem.question.startsWith('[FRQ]')
          const options: string[] = isFRQ ? [] : (problem.options ?? [])

          return (
            <div
              key={problem.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">Q{idx + 1}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      problem.difficulty === 1
                        ? 'bg-green-100 text-green-700'
                        : problem.difficulty === 2
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {problem.difficulty === 1 ? 'Easy' : problem.difficulty === 2 ? 'Medium' : 'Hard'}
                  </span>
                  {isFRQ && (
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700">
                      FRQ
                    </span>
                  )}
                  {problem.concept && (
                    <span className="text-xs text-slate-400">{problem.concept}</span>
                  )}
                </div>
                {st.everCorrect && (
                  <span className="text-xs font-semibold text-teal-600">✓ Solved</span>
                )}
              </div>

              <p className="text-slate-800 font-medium text-sm leading-relaxed">
                {problem.question.replace('[FRQ] ', '')}
              </p>

              {!isFRQ && (
                <div className="space-y-2">
                  {options.map((opt, i) => {
                    let optionStyle =
                      'border-slate-200 bg-white hover:border-teal-400 hover:bg-teal-50 text-[#1F2937]'
                    if (st.selected === i && st.answerState === 'idle') {
                      optionStyle = 'border-teal-500 bg-teal-50 text-teal-800'
                    } else if (st.answerState === 'correct') {
                      if (st.selected === i) {
                        optionStyle = 'border-green-500 bg-green-50 cursor-default text-green-900'
                      } else {
                        optionStyle = 'border-slate-200 bg-white cursor-default text-[#1F2937]'
                      }
                    } else if (st.answerState === 'wrong') {
                      if (st.selected === i) {
                        optionStyle = 'border-red-400 bg-red-50 cursor-default text-red-900'
                      } else {
                        optionStyle = 'border-slate-200 bg-white cursor-default text-[#1F2937]'
                      }
                    }

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          st.answerState === 'idle' && updateState(problem.id, { selected: i })
                        }
                        disabled={st.answerState !== 'idle'}
                        className={`w-full text-left px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${optionStyle}`}
                      >
                        <span className="text-slate-400 font-mono mr-2 text-xs">
                          {String.fromCharCode(65 + i)}.
                        </span>
                        {opt}
                      </button>
                    )
                  })}
                </div>
              )}

              {isFRQ && (
                <div className="rounded-xl bg-purple-50 border border-purple-100 px-4 py-3 text-sm text-purple-700">
                  Write out your full answer on paper, then check it against the explanation below.
                </div>
              )}

              {st.answerState === 'correct' && (
                <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800">
                  <p className="font-bold mb-1">✓ Correct! +5 XP</p>
                  <p>{st.explanation}</p>
                </div>
              )}
              {(st.answerState === 'wrong' || st.answerState === 'revealed') && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
                  <p className="font-bold mb-1">
                    {st.answerState === 'wrong' ? '✗ Not quite.' : '📖 Explanation'}
                  </p>
                  <p>{st.explanation || problem.explanation}</p>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                {st.answerState === 'idle' && !isFRQ && (
                  <button
                    type="button"
                    onClick={() => handleSubmit(problem)}
                    disabled={st.selected === null || st.loading}
                    className="px-4 py-2 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    {st.loading ? 'Checking…' : 'Submit Answer'}
                  </button>
                )}
                {st.answerState === 'idle' && isFRQ && (
                  <button
                    type="button"
                    onClick={() => updateState(problem.id, { answerState: 'revealed' })}
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                  >
                    Show Explanation
                  </button>
                )}
                {st.answerState === 'wrong' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateState(problem.id, {
                        selected: null,
                        answerState: 'idle',
                        explanation: '',
                      })
                    }
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                  >
                    Try Again
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-slate-100 bg-white shrink-0 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleResetAll}
          className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
        >
          Reset Answers
        </button>
        <button
          type="button"
          onClick={handleFinish}
          disabled={saving}
          className="flex-1 max-w-xs py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 transition-all"
        >
          {saving
            ? 'Saving…'
            : nextLessonHref === '/dashboard'
            ? 'Complete & Back to Dashboard'
            : 'Complete & Next Lesson →'}
        </button>
      </div>
    </div>
  )
}
