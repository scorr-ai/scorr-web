'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { PastExamQuestion, Problem } from '@/lib/queries/lessons'
import type { CramPlan } from '@/lib/cram/cram-plan'
import { Breadcrumbs } from '@/components/nav/breadcrumbs'
import { TimezoneSync } from '@/components/nav/timezone-sync'
import { QuickChecksCard } from '@/components/lesson/cards/quick-checks-card'
import { BossFrqCard } from '@/components/lesson/cards/boss-frq-card'

interface CramSessionRunnerProps {
  subjectSlug: string
  subjectTitle: string
  unitId: string
  unitTitle: string
  dayIndex: number
  problems: Problem[]
  frq: PastExamQuestion | null
  weakConcepts: string[]
  initialPlan: CramPlan | null
  cramTableAvailable: boolean
}

const LOCAL_STORAGE_PREFIX = 'scorr_cram_plan_v1:'

export function CramSessionRunner({
  subjectSlug,
  subjectTitle,
  unitId,
  unitTitle,
  dayIndex,
  problems,
  frq,
  weakConcepts,
  initialPlan,
  cramTableAvailable,
}: CramSessionRunnerProps) {
  const isEmptySession = problems.length === 0 && !frq
  const [stage, setStage] = useState<'empty' | 'checks' | 'frq' | 'done'>(
    isEmptySession ? 'empty' : problems.length > 0 ? 'checks' : 'frq'
  )
  const [checksResult, setChecksResult] = useState({ correct: 0, total: problems.length })
  const [answeredProblems, setAnsweredProblems] = useState<
    Record<string, { problemId: string; selectedIndex: number | null; revealed: boolean }>
  >({})
  const [frqAnswerText, setFrqAnswerText] = useState('')
  const [persistedXp, setPersistedXp] = useState<number | null>(null)
  const [notebookSaved, setNotebookSaved] = useState(false)
  const [mistakesAdded, setMistakesAdded] = useState<string[]>([])
  const [syncError, setSyncError] = useState<string | null>(null)
  const [syncNote, setSyncNote] = useState<string | null>(null)

  const subjectHref = `/subjects/${subjectSlug}`

  async function markDayComplete() {
    if (!cramTableAvailable && typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${subjectSlug}`)
        if (raw) {
          const parsed = JSON.parse(raw) as CramPlan
          const updated: CramPlan = {
            ...parsed,
            days: parsed.days.map((d) =>
              d.dayIndex === dayIndex ? { ...d, completed: true } : d
            ),
          }
          window.localStorage.setItem(
            `${LOCAL_STORAGE_PREFIX}${subjectSlug}`,
            JSON.stringify(updated)
          )
        }
      } catch {
        // ignore
      }
      setSyncNote('Day completion saved on this device (DB table not migrated — no server XP awarded).')
      return
    }

    try {
      const res = await fetch('/api/cram/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectSlug,
          unitId,
          dayIndex,
          answeredProblems: Object.values(answeredProblems),
          frqQuestionId: frq?.id ?? null,
          frqAnswerText,
          weakConcepts: mistakesAdded,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        setSyncError(json.error ?? 'Could not save cram day completion.')
        return
      }
      setPersistedXp(typeof json.xpPersisted === 'number' ? json.xpPersisted : 0)
      setNotebookSaved(Boolean(json.notebookSaved))
    } catch {
      setSyncError('Network error — could not save cram day completion.')
    }
  }

  return (
    <div className="min-h-screen">
      <TimezoneSync />
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          background: 'color-mix(in srgb, var(--bg) 82%, transparent)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={subjectHref}
              className="inline-flex min-h-[44px] items-center rounded-[12px] px-3.5 py-2 text-[0.9rem] font-extrabold"
              style={{
                background: 'var(--card)',
                border: '1.5px solid var(--line)',
                color: 'var(--ink)',
              }}
            >
              ← Subject
            </Link>
            <Breadcrumbs
              items={[
                { label: 'Dashboard', href: '/dashboard' },
                { label: subjectTitle, href: subjectHref },
                { label: unitTitle },
                { label: `Cram Day ${dayIndex}` },
              ]}
            />
          </div>

          <span
            className="rounded-full px-3 py-1.5 text-xs font-extrabold"
            style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
          >
            {isEmptySession
              ? 'No questions yet'
              : persistedXp !== null
              ? `+${persistedXp} XP saved`
              : cramTableAvailable
              ? 'Retrieval mode · +15 XP on finish'
              : 'Retrieval mode · device only'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[960px] space-y-5 px-4 pb-16 pt-6 sm:px-6">
        {stage === 'empty' && (
          <div className="scorr-card space-y-4">
            <h1 className="text-xl font-extrabold">No retrieval questions available yet</h1>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              This unit does not have practice questions or FRQs yet, so this cram session cannot be completed.
            </p>
            <Link href={subjectHref} className="scorr-btn">
              Back to {subjectTitle} →
            </Link>
          </div>
        )}

        {weakConcepts.length > 0 && stage !== 'done' && stage !== 'empty' && (
          <div
            className="rounded-[18px] p-4"
            style={{
              background: 'var(--coral-soft)',
              border: '1px solid color-mix(in srgb, var(--coral) 35%, transparent)',
            }}
          >
            <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--coral)' }}>
              Mistake notebook retrieval — weak concepts prioritized first
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {weakConcepts.map((c) => (
                <span
                  key={c}
                  className="rounded-full px-3 py-1 text-xs font-bold"
                  style={{ background: 'var(--card)', color: 'var(--coral)' }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {stage === 'checks' && (
          <div className="space-y-3">
            <p className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
              Retrieval rule: hints unlock only after your first attempt on a question.
            </p>
            <QuickChecksCard
              problems={problems}
              retrievalMode
              onXpEarned={() => {}}
              onProblemAnswered={(entry) => {
                setAnsweredProblems((prev) =>
                  prev[entry.problemId]
                    ? prev
                    : {
                        ...prev,
                        [entry.problemId]: {
                          problemId: entry.problemId,
                          selectedIndex: entry.selectedIndex,
                          revealed: entry.revealed,
                        },
                      }
                )
              }}
              onMistakeFound={(diag) =>
                setMistakesAdded((prev) => (prev.includes(diag) ? prev : [...prev, diag]))
              }
              onCompleteChecks={(correct, total) => {
                setChecksResult({ correct, total })
                if (frq) {
                  setStage('frq')
                } else {
                  setStage('done')
                  void markDayComplete()
                }
              }}
            />
          </div>
        )}

        {stage === 'frq' && frq && (
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
              Cram FRQ
            </p>
            <BossFrqCard
              question={frq}
              onXpEarned={() => {}}
              onGraded={(_qId, text) => {
                if (text) setFrqAnswerText(text)
              }}
              onContinue={() => {
                setStage('done')
                void markDayComplete()
              }}
            />
          </div>
        )}

        {stage === 'done' && (
          <div className="scorr-card space-y-4">
            <span
              className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider"
              style={{ background: syncError ? 'var(--amber-soft)' : 'var(--green-soft)', color: syncError ? 'var(--amber)' : 'var(--green)' }}
            >
              {syncError ? 'Session finished (save failed)' : `Cram Day ${dayIndex} complete`}
            </span>
            <h1 className="text-2xl font-extrabold">{unitTitle}: retrieval complete</h1>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              Mixed checks: {checksResult.correct}/{checksResult.total} first-try correct
              {persistedXp !== null && persistedXp > 0 ? ` · +${persistedXp} XP saved` : ''}
            </p>
            {notebookSaved && mistakesAdded.length > 0 && (
              <p className="text-xs font-semibold" style={{ color: 'var(--coral)' }}>
                Added to Mistake Notebook: {mistakesAdded.join(', ')}
              </p>
            )}
            {syncError && (
              <p className="text-xs font-bold" style={{ color: 'var(--coral)' }} role="alert">
                {syncError}
              </p>
            )}
            {syncNote && (
              <p className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                {syncNote}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href={subjectHref} className="scorr-btn">
                Back to {subjectTitle} →
              </Link>
              <Link href={`/learn/${subjectSlug}/${unitId}/test`} className="scorr-btn scorr-btn-ghost">
                Take Unit Test →
              </Link>
            </div>
          </div>
        )}

        {initialPlan === null && cramTableAvailable && stage !== 'empty' && (
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Using saved device plan.
          </p>
        )}
      </main>
    </div>
  )
}
