'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Headphones } from 'lucide-react'
import { completeLessonAction, type LessonCheckSubmission } from '@/app/learn/actions'

interface FinishCardProps {
  lessonId: string
  lessonTitle: string
  xpReward: number
  sessionXp: number
  checksCorrect: number
  checksTotal: number
  submittedChecks: LessonCheckSubmission[]
  gradedFrqQuestionId: string | null
  streakDays: number
  weakConcepts: string[]
  podcastUrl: string | null
  nextLessonHref: string
  nextLessonTitle: string | null
  /** Subject page for this lesson — the "home" of a subject */
  subjectHref: string
  subjectTitle: string
  onOpenDeepDive?: () => void
}

export function FinishCard({
  lessonId,
  lessonTitle,
  xpReward,
  sessionXp,
  checksCorrect,
  checksTotal,
  submittedChecks,
  gradedFrqQuestionId,
  streakDays,
  weakConcepts,
  podcastUrl,
  nextLessonHref,
  nextLessonTitle,
  subjectHref,
  subjectTitle,
  onOpenDeepDive,
}: FinishCardProps) {
  const savedRef = useRef(false)
  const [xpDelta, setXpDelta] = useState<number | null>(null)
  const [alreadyDone, setAlreadyDone] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [streakUpdated, setStreakUpdated] = useState(false)
  const [saveState, setSaveState] = useState<'saving' | 'saved' | 'error'>('saving')

  const hasChecks = checksTotal > 0
  const masteryPct = hasChecks
    ? Math.round((checksCorrect / checksTotal) * 100)
    : 0
  void xpReward
  void sessionXp

  useEffect(() => {
    if (savedRef.current) return
    savedRef.current = true
    completeLessonAction(lessonId, submittedChecks, gradedFrqQuestionId, weakConcepts)
      .then((res) => {
        if (res && 'ok' in res && res.ok) {
          setXpDelta(res.xpAdded ?? 0)
          setAlreadyDone(Boolean(res.alreadyCompleted))
          setStreakUpdated(Boolean(res.streakUpdated))
          setSaveState('saved')
        } else {
          setSaveError(res && 'error' in res ? (res.error ?? 'Could not save progress') : 'Could not save progress')
          setSaveState('error')
        }
      })
      .catch(() => {
        setSaveError('Could not save progress')
        setSaveState('error')
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId])

  const hasNextLesson = Boolean(nextLessonTitle) && nextLessonHref !== subjectHref

  return (
    <div className="scorr-card space-y-5">
      <div className="text-center">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--green-soft)', color: 'var(--green)' }}
        >
          Lesson complete
        </span>
        <h2 className="mt-3.5 text-[clamp(1.5rem,4.5vw,2rem)] font-extrabold">
          {lessonTitle}: handled
        </h2>
        <div
          className="mt-2 text-[3.8rem] font-extrabold leading-none"
          style={{ color: 'var(--teal)' }}
        >
          {hasChecks ? `${masteryPct}%` : 'Done'}
        </div>
        <p className="mx-auto mt-2.5 max-w-[44ch] text-[0.95rem] leading-[1.55]" style={{ color: 'var(--muted)' }} role="status">
          {saveState === 'saving'
            ? 'Saving your progress…'
            : saveState === 'error'
            ? saveError ?? 'We could not save this session — your XP and mastery may not appear on Home yet.'
            : hasChecks
            ? `First-try mastery saved. Your estimated ${subjectTitle} score updates on your subject page.`
            : 'Lesson complete. Your progress is saved on Home.'}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div
          className="rounded-[16px] px-2.5 py-4"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <b className="block whitespace-nowrap text-[1.32rem]">
            {saveState === 'saving'
              ? '…'
              : saveState === 'error'
              ? '—'
              : alreadyDone && xpDelta === 0
              ? 'Banked'
              : `+${xpDelta ?? 0}`}
          </b>
          <span className="text-[0.8rem] font-bold" style={{ color: 'var(--muted)' }}>
            {alreadyDone && xpDelta === 0 ? 'XP already earned' : 'new XP'}
          </span>
        </div>
        <div
          className="rounded-[16px] px-2.5 py-4"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <b className="block whitespace-nowrap text-[1.32rem]">
            {saveState === 'saved' && streakUpdated ? Math.max(1, streakDays) : streakDays}{' '}
            {(saveState === 'saved' && streakUpdated ? Math.max(1, streakDays) : streakDays) === 1
              ? 'day'
              : 'days'}
          </b>
          <span className="text-[0.8rem] font-bold" style={{ color: 'var(--muted)' }}>
            streak
          </span>
        </div>
        <div
          className="rounded-[16px] px-2.5 py-4"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <b className="block whitespace-nowrap text-[1.32rem]">
            {checksCorrect}/{checksTotal}
          </b>
          <span className="text-[0.8rem] font-bold" style={{ color: 'var(--muted)' }}>
            first-try checks
          </span>
        </div>
      </div>

      {saveState === 'saved' && weakConcepts.length > 0 && (
        <div
          className="rounded-[16px] p-4 text-xs"
          style={{ background: 'var(--amber-soft)', color: 'var(--ink)' }}
        >
          <p className="font-extrabold uppercase tracking-wide" style={{ color: 'var(--amber)' }}>
            Added to Mistake Notebook
          </p>
          <ul className="mt-1.5 space-y-1">
            {weakConcepts.slice(0, 3).map((c, i) => (
              <li key={i}>• {c}</li>
            ))}
          </ul>
        </div>
      )}

      {podcastUrl && (
        <div
          className="rounded-[16px] p-3.5 space-y-2"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <p className="inline-flex items-center gap-1.5 text-xs font-bold">
            <Headphones className="h-4 w-4" style={{ color: 'var(--teal)' }} aria-hidden="true" />
            Listen to audio recap
          </p>
          <audio controls src={podcastUrl} className="w-full">
            Your browser does not support audio playback.
          </audio>
        </div>
      )}

      {onOpenDeepDive && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] p-4"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <div>
            <p className="text-xs font-extrabold" style={{ color: 'var(--ink)' }}>
              Still not confident?
            </p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Read the full deep-dive article with extra worked examples (optional).
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDeepDive}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold"
            style={{ background: 'var(--mint)', color: 'var(--teal)' }}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Read the deep dive</span>
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href={hasNextLesson ? nextLessonHref : subjectHref} className="scorr-btn flex-1">
          {hasNextLesson ? `Next: ${nextLessonTitle} →` : 'Back to subject →'}
        </Link>
        {hasNextLesson && (
          <Link href={subjectHref} className="scorr-btn scorr-btn-ghost">
            Back to subject
          </Link>
        )}
      </div>
    </div>
  )
}
