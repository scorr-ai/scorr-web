'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Clock, Flag, Maximize2, Minimize2, XCircle } from 'lucide-react'
import type { UnitTestPayload } from '@/lib/queries/unit-test'
import { Breadcrumbs } from '@/components/nav/breadcrumbs'
import { TimezoneSync } from '@/components/nav/timezone-sync'

interface SubmitResult {
  scorePct: number
  bestAttemptPct: number
  totalCorrect: number
  totalQuestions: number
  frqResult: {
    questionId: string
    totalScore: number
    maxScore: number
    points: { criterion: string; earned: boolean; feedback: string }[]
    overallFeedback: string
    skipped: boolean
  } | null
  passed: boolean
  testOutEligible: boolean
  minQuestionsForTestOut: number
  thresholdPct: number
  xpAwarded: number
  questionResults: {
    problemId: string
    lessonId: string
    selectedIndex: number | null
    correctIndex: number
    correct: boolean
    explanation: string
    mistakeType: string | null
  }[]
  lessonBreakdown: {
    lessonId: string
    title: string
    apTopic: string | null
    correct: number
    total: number
    pct: number
    status: 'strong' | 'shaky' | 'weak' | 'untested'
  }[]
  weakestLesson: {
    lessonId: string
    title: string
    href: string
  } | null
  scoreBefore: { band: number | null; rawScore: number | null }
  scoreAfter: { band: number | null; rawScore: number | null }
  missedConcepts: string[]
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function UnitTestRunner({ data }: { data: UnitTestPayload }) {
  const router = useRouter()
  const [phase, setPhase] = useState<'intro' | 'active' | 'results'>('intro')
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number | null>>({})
  const [frqAnswerText, setFrqAnswerText] = useState('')
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [overlayFullscreen, setOverlayFullscreen] = useState(false)
  const testContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement)
      setIsFullscreen(active)
      if (!active) setOverlayFullscreen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && overlayFullscreen) {
        setOverlayFullscreen(false)
        setIsFullscreen(false)
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [overlayFullscreen])

  async function toggleFullscreen() {
    if (isFullscreen || overlayFullscreen) {
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {})
      }
      setOverlayFullscreen(false)
      setIsFullscreen(false)
      return
    }
    const el = testContainerRef.current
    if (el && el.requestFullscreen) {
      try {
        await el.requestFullscreen()
        setIsFullscreen(true)
        return
      } catch {
        // Fallback to overlay
      }
    }
    setOverlayFullscreen(true)
    setIsFullscreen(true)
  }

  useEffect(() => {
    if (phase !== 'active') return
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [phase])

  const questions = data.questions
  const hasFrq = Boolean(data.frq)
  const totalSections = questions.length + (hasFrq ? 1 : 0)
  const onFrqStep = hasFrq && idx === questions.length
  const currentQ = !onFrqStep ? questions[idx] : undefined
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== null).length
  const skippedCount = questions.length - answeredCount

  function toggleFlag(problemId: string) {
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(problemId)) next.delete(problemId)
      else next.add(problemId)
      return next
    })
  }

  async function handleSubmit() {
    if (submitting || questions.length === 0) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const payload = {
        sessionId: data.sessionId,
        subjectSlug: data.subjectSlug,
        unitId: data.unitId,
        elapsedSeconds,
        answers: questions.map((q) => ({
          problemId: q.id,
          selectedIndex: answers[q.id] ?? null,
        })),
        frqSubmission: data.frq
          ? { questionId: data.frq.id, answerText: frqAnswerText }
          : undefined,
      }
      const res = await fetch('/api/unit-test/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) {
        setSubmitError(json.error ?? 'Could not submit unit test. Please try again.')
        return
      }
      setResult(json as SubmitResult)
      setPhase('results')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setSubmitError('Network error — please try submitting again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleRetake() {
    setAnswers({})
    setFrqAnswerText('')
    setFlagged(new Set())
    setElapsedSeconds(0)
    setResult(null)
    setIdx(0)
    setPhase('intro')
    router.refresh()
  }

  const subjectHref = `/subjects/${data.subjectSlug}`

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
        <div className="mx-auto flex max-w-[var(--test-max)] flex-wrap items-center justify-between gap-3 px-4 py-2.5 min-[900px]:px-6">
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
                { label: data.subjectTitle, href: subjectHref },
                { label: data.unitTitle },
                { label: 'Unit Test' },
              ]}
            />
          </div>

          {phase === 'active' && (
            <div className="flex items-center gap-2">
              <div
                className="scorr-mono inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold"
                style={{ background: 'var(--card2)', border: '1px solid var(--line)', color: 'var(--ink)' }}
                aria-label={`Elapsed time ${formatTimer(elapsedSeconds)}`}
              >
                <Clock className="h-3.5 w-3.5" style={{ color: 'var(--teal)' }} aria-hidden="true" />
                <span>{formatTimer(elapsedSeconds)}</span>
              </div>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen focus mode'}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold"
                style={{ background: 'var(--card)', border: '1.5px solid var(--line)', color: 'var(--ink)' }}
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Exit focus</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Focus</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[var(--test-max)] px-4 pb-16 pt-6 min-[900px]:px-6">
        {questions.length === 0 ? (
          <div className="scorr-card space-y-4 text-center">
            <h1 className="text-xl font-extrabold">{data.unitTitle}: Unit Test</h1>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              No practice questions are available in this unit yet.
            </p>
            <Link href={subjectHref} className="scorr-btn">
              Back to {data.subjectTitle} →
            </Link>
          </div>
        ) : phase === 'intro' ? (
          <div className="scorr-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
                style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
              >
                {data.testOutEligible ? 'Unit Test · Test-out eligible' : 'Unit Practice Test'}
              </span>
              {data.bestAttemptPct !== null && (
                <span className="scorr-mono text-xs font-bold" style={{ color: 'var(--teal)' }}>
                  Best score: {data.bestAttemptPct}%
                </span>
              )}
            </div>

            <div>
              <h1 className="text-[1.6rem] font-extrabold leading-tight sm:text-[1.9rem]">
                {data.unitTitle}
              </h1>
              <p className="mt-2 max-w-[65ch] text-[0.98rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                Mixed questions across all lessons in this unit
                {data.frq ? ' plus a final FRQ section that counts toward your score' : ''}. No hints and
                no show-me until you submit.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-[16px] p-4" style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}>
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                  Sections
                </p>
                <p className="scorr-mono mt-1 text-xl font-extrabold">
                  {questions.length} MCQ{data.frq ? ` + 1 FRQ (${data.frq.points} pts)` : ''}
                </p>
              </div>
              <div className="rounded-[16px] p-4" style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}>
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                  Time
                </p>
                <p className="scorr-mono mt-1 text-xl font-extrabold">~10 min</p>
                <p className="text-[0.75rem]" style={{ color: 'var(--muted)' }}>Soft timer, no auto-fail</p>
              </div>
              <div className="rounded-[16px] p-4" style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}>
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                  Test-out bar
                </p>
                <p className="scorr-mono mt-1 text-xl font-extrabold" style={{ color: 'var(--teal)' }}>
                  {data.testOutEligible ? '≥ 80%' : 'Not enough Qs'}
                </p>
                <p className="text-[0.75rem]" style={{ color: 'var(--muted)' }}>Updates score estimate</p>
              </div>
            </div>

            {!data.testOutEligible ? (
              <p
                className="rounded-[14px] px-4 py-3 text-xs font-semibold"
                style={{ background: 'var(--amber-soft)', color: 'var(--ink)' }}
              >
                Honest note: This unit currently has {questions.length} multiple-choice questions (minimum{' '}
                {data.minQuestionsForTestOut} required for unit test-out). You can still take this assessment
                for diagnosis, but test-out completion is disabled until more questions are added.
              </p>
            ) : questions.length < data.lessons.length * 2 ? (
              <p
                className="rounded-[14px] px-4 py-3 text-xs font-semibold"
                style={{ background: 'var(--amber-soft)', color: 'var(--ink)' }}
              >
                Note: This unit currently has {questions.length} available multiple-choice questions across{' '}
                {data.lessons.length} lessons — using all available questions.
              </p>
            ) : null}

            <ul className="space-y-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              <li>• You can flag or skip questions and return before submitting.</li>
              <li>• Skipped questions (and skipped FRQ) count as 0 points at submit.</li>
              {data.testOutEligible && (
                <li>• Scoring ≥80% marks incomplete lessons in this unit complete (never lowers higher existing scores).</li>
              )}
            </ul>

            <button
              type="button"
              onClick={() => setPhase('active')}
              className="scorr-btn w-full sm:w-auto"
            >
              Start unit test →
            </button>
          </div>
        ) : phase === 'active' ? (
          <div
            ref={testContainerRef}
            className={
              overlayFullscreen
                ? 'fixed inset-0 z-50 overflow-y-auto px-4 py-6 sm:px-6'
                : isFullscreen
                ? 'min-h-screen overflow-y-auto p-6'
                : ''
            }
            style={
              overlayFullscreen || isFullscreen
                ? { background: 'var(--bg)' }
                : undefined
            }
          >
            {(overlayFullscreen || isFullscreen) && (
              <div className="mx-auto mb-4 flex max-w-[var(--test-max)] items-center justify-between gap-3">
                <div className="scorr-mono inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold" style={{ background: 'var(--card)', border: '1px solid var(--line)' }}>
                  <Clock className="h-3.5 w-3.5" style={{ color: 'var(--teal)' }} aria-hidden="true" />
                  <span>{formatTimer(elapsedSeconds)}</span>
                </div>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold"
                  style={{ background: 'var(--card)', border: '1.5px solid var(--line)', color: 'var(--ink)' }}
                >
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Exit full screen (Esc)</span>
                </button>
              </div>
            )}

            <div className="mx-auto grid max-w-[var(--test-max)] grid-cols-1 items-start gap-6 min-[900px]:grid-cols-[minmax(0,820px)_1fr]">
              <aside
                className="scorr-card order-1 space-y-4 min-[900px]:order-2 min-[900px]:sticky min-[900px]:top-[84px]"
                aria-label="Test progress and question navigator"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold" style={{ color: 'var(--muted)' }}>
                  <span>
                    {onFrqStep
                      ? `Final section · FRQ`
                      : `Question ${idx + 1} of ${questions.length}`}
                  </span>
                  <span className="scorr-mono" style={{ color: 'var(--ink)' }}>
                    {answeredCount}/{questions.length} answered
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5" role="navigation" aria-label="Question navigator">
                  {questions.map((q, i) => {
                    const isAnswered = answers[q.id] !== undefined && answers[q.id] !== null
                    const isFlagged = flagged.has(q.id)
                    const isCurrent = i === idx
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setIdx(i)}
                        aria-label={`Question ${i + 1}${isFlagged ? ' (flagged)' : ''}${isAnswered ? ' (answered)' : ''}`}
                        aria-current={isCurrent ? 'step' : undefined}
                        className="scorr-mono grid h-9 min-w-[36px] place-items-center rounded-xl px-2 text-xs font-extrabold transition-colors"
                        style={{
                          background: isCurrent
                            ? 'var(--teal)'
                            : isFlagged
                            ? 'var(--amber-soft)'
                            : isAnswered
                            ? 'var(--mint)'
                            : 'var(--card2)',
                          color: isCurrent
                            ? '#fff'
                            : isFlagged
                            ? 'var(--amber)'
                            : isAnswered
                            ? 'var(--teal)'
                            : 'var(--muted)',
                          border: isCurrent ? '2px solid var(--teal-bright)' : '1px solid var(--line)',
                        }}
                      >
                        {i + 1}
                      </button>
                    )
                  })}
                  {hasFrq && (
                    <button
                      type="button"
                      onClick={() => setIdx(questions.length)}
                      aria-current={onFrqStep ? 'step' : undefined}
                      className="scorr-mono grid h-9 place-items-center rounded-xl px-3 text-xs font-extrabold transition-colors"
                      style={{
                        background: onFrqStep
                          ? 'var(--violet)'
                          : frqAnswerText.trim()
                          ? 'var(--violet-soft)'
                          : 'var(--card2)',
                        color: onFrqStep ? '#fff' : frqAnswerText.trim() ? 'var(--violet)' : 'var(--muted)',
                        border: onFrqStep ? '2px solid var(--violet)' : '1px solid var(--line)',
                      }}
                    >
                      FRQ
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 border-t pt-3 text-xs font-semibold" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
                  <div className="flex justify-between">
                    <span>Flagged</span>
                    <span className="scorr-mono font-bold" style={{ color: 'var(--amber)' }}>{flagged.size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Elapsed</span>
                    <span className="scorr-mono font-bold" style={{ color: 'var(--ink)' }}>{formatTimer(elapsedSeconds)}</span>
                  </div>
                  <p className="pt-1 text-[0.72rem]">Skipped questions count as 0 pts at submit.</p>
                </div>
              </aside>

              <div className="order-2 min-[900px]:order-1">

            {onFrqStep && data.frq ? (
              <div className="scorr-card space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
                    style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}
                  >
                    Final section · {data.frq.year} {data.frq.exam_type} FRQ
                  </span>
                  <span className="scorr-mono text-xs font-bold" style={{ color: 'var(--muted)' }}>
                    {data.frq.points} pts · counts toward score
                  </span>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                    {data.frq.question_ref} · {data.frq.lessonTitle}
                  </p>
                  <p className="mt-2 max-w-[68ch] whitespace-pre-wrap text-sm leading-relaxed">
                    {data.frq.question_text}
                  </p>
                </div>

                <div>
                  <label htmlFor="unit-test-frq" className="mb-2 block text-xs font-bold" style={{ color: 'var(--muted)' }}>
                    Your written response (leave blank to skip for 0 FRQ pts)
                  </label>
                  <textarea
                    id="unit-test-frq"
                    rows={6}
                    value={frqAnswerText}
                    onChange={(e) => setFrqAnswerText(e.target.value)}
                    placeholder="Show equations, reasoning, units, and direction..."
                    className="w-full rounded-[16px] p-4 text-sm leading-relaxed focus:outline-none"
                    style={{
                      background: 'var(--card2)',
                      border: '1.5px solid var(--line)',
                      color: 'var(--ink)',
                    }}
                  />
                </div>

                {submitError && (
                  <div
                    className="rounded-[14px] px-4 py-3 text-xs font-bold"
                    style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}
                    role="alert"
                  >
                    {submitError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIdx(questions.length - 1)}
                    className="scorr-btn scorr-btn-ghost"
                  >
                    ← Back to MCQs
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="scorr-btn scorr-btn-violet"
                  >
                    {submitting
                      ? 'Grading test & FRQ…'
                      : skippedCount > 0
                      ? `Submit unit test (${skippedCount} MCQ skipped)`
                      : 'Submit unit test'}
                  </button>
                </div>
              </div>
            ) : currentQ ? (
              <div className="scorr-card space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="scorr-chip">
                    {currentQ.apTopic ? `Topic ${currentQ.apTopic} · ` : ''}
                    {currentQ.lessonTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFlag(currentQ.id)}
                    aria-pressed={flagged.has(currentQ.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      background: flagged.has(currentQ.id) ? 'var(--amber-soft)' : 'var(--card2)',
                      color: flagged.has(currentQ.id) ? 'var(--amber)' : 'var(--muted)',
                      border: '1px solid var(--line)',
                    }}
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{flagged.has(currentQ.id) ? 'Flagged' : 'Flag'}</span>
                  </button>
                </div>

                <p className="max-w-[68ch] text-base font-extrabold leading-snug" style={{ color: 'var(--ink)' }}>
                  {currentQ.question.replace(/^\[FRQ\]\s*/, '')}
                </p>

                <div className="grid gap-2.5" role="radiogroup" aria-label="Answer choices">
                  {currentQ.options.map((opt, i) => {
                    const isSel = answers[currentQ.id] === i
                    return (
                      <button
                        key={i}
                        type="button"
                        role="radio"
                        aria-checked={isSel}
                        onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: i }))}
                        className="flex min-h-[48px] w-full items-start gap-3 rounded-[14px] px-4 py-3.5 text-left text-[0.98rem] font-semibold leading-[1.4] transition-colors"
                        style={{
                          background: isSel ? 'var(--mint)' : 'var(--card2)',
                          border: `1.5px solid ${isSel ? 'var(--teal-bright)' : 'var(--line)'}`,
                          color: 'var(--ink)',
                        }}
                      >
                        <span
                          className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[8px] text-[0.82rem] font-extrabold"
                          style={{
                            background: isSel ? 'var(--teal)' : 'var(--card)',
                            color: isSel ? '#fff' : 'var(--ink)',
                            border: `1.5px solid ${isSel ? 'var(--teal)' : 'var(--line)'}`,
                          }}
                        >
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    )
                  })}
                </div>

                {submitError && (
                  <div
                    className="rounded-[14px] px-4 py-3 text-xs font-bold"
                    style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}
                    role="alert"
                  >
                    {submitError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setIdx((i) => Math.max(0, i - 1))}
                    className="scorr-btn scorr-btn-ghost"
                  >
                    ← Previous
                  </button>

                  {idx + 1 < totalSections ? (
                    <button
                      type="button"
                      onClick={() => setIdx((i) => Math.min(totalSections - 1, i + 1))}
                      className="scorr-btn"
                    >
                      {hasFrq && idx === questions.length - 1
                        ? 'Next: Final FRQ →'
                        : answers[currentQ.id] !== undefined && answers[currentQ.id] !== null
                        ? 'Next →'
                        : 'Skip for now →'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmit}
                      className="scorr-btn scorr-btn-violet"
                    >
                      {submitting
                        ? 'Grading…'
                        : skippedCount > 0
                        ? `Submit test (${skippedCount} skipped)`
                        : 'Submit unit test'}
                    </button>
                  )}
                </div>
              </div>
            ) : null}
            </div>
            </div>
          </div>
        ) : result ? (
          <div className="space-y-6">
            {/* Score Summary */}
            <div className="scorr-score-card space-y-4">
              <div className="relative z-[1] flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider"
                    style={{
                      background: result.passed ? 'rgba(74, 222, 128, 0.2)' : 'rgba(255, 178, 36, 0.2)',
                      color: result.passed ? '#4ade80' : '#ffb224',
                    }}
                  >
                    {result.passed
                      ? `Tested out (≥${result.thresholdPct}%)`
                      : result.testOutEligible
                      ? `Below ${result.thresholdPct}% — keep training`
                      : 'Practice assessment complete'}
                  </span>
                  <h1 className="mt-2.5 text-[2.8rem] font-extrabold leading-none">
                    {result.scorePct}%
                  </h1>
                  <p className="mt-1 text-sm" style={{ color: 'var(--on-navy-muted)' }}>
                    {result.totalCorrect}/{result.totalQuestions} MCQ
                    {result.frqResult
                      ? ` · FRQ ${result.frqResult.totalScore}/${result.frqResult.maxScore}`
                      : ''}{' '}
                    · Best: {result.bestAttemptPct}% · {formatTimer(elapsedSeconds)}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  {result.xpAwarded > 0 && (
                    <span
                      className="rounded-full px-3.5 py-1.5 text-sm font-extrabold"
                      style={{ background: 'rgba(167, 155, 255, 0.22)', color: '#c4b5fd' }}
                    >
                      +{result.xpAwarded} XP earned
                    </span>
                  )}
                  {result.scoreAfter.band !== null && (
                    <span className="text-xs font-bold" style={{ color: '#5eead4' }}>
                      Predicted AP score:{' '}
                      {result.scoreBefore.band !== null
                        ? `${result.scoreBefore.band} → ${result.scoreAfter.band}`
                        : `${result.scoreAfter.band}`}
                    </span>
                  )}
                </div>
              </div>

              <p className="relative z-[1] text-sm" style={{ color: 'var(--on-navy-muted)' }}>
                {result.passed
                  ? 'All lessons in this unit are now marked complete with your test score (higher existing scores preserved).'
                  : 'Lessons stay incomplete so you can drill the weak spots below. Missed concepts were added to your Mistake Notebook.'}
              </p>
            </div>

            {/* Per-lesson Breakdown */}
            <section className="scorr-card space-y-3" aria-labelledby="breakdown-heading">
              <h2 id="breakdown-heading" className="text-lg font-extrabold">
                Lesson breakdown
              </h2>
              <div className="space-y-2">
                {result.lessonBreakdown.map((b) => {
                  const badgeStyle =
                    b.status === 'strong'
                      ? { bg: 'var(--green-soft)', fg: 'var(--green)', label: 'Strong' }
                      : b.status === 'shaky'
                      ? { bg: 'var(--amber-soft)', fg: 'var(--amber)', label: 'Shaky' }
                      : b.status === 'weak'
                      ? { bg: 'var(--coral-soft)', fg: 'var(--coral)', label: 'Weak' }
                      : { bg: 'var(--card2)', fg: 'var(--muted)', label: 'Untested' }

                  return (
                    <div
                      key={b.lessonId}
                      className="flex items-center justify-between gap-3 rounded-[14px] px-4 py-3"
                      style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{b.title}</p>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>
                          {b.total > 0 ? `${b.correct}/${b.total} (${b.pct}%)` : 'No questions in sample'}
                        </p>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-3 py-1 text-xs font-extrabold uppercase"
                        style={{ background: badgeStyle.bg, color: badgeStyle.fg }}
                      >
                        {badgeStyle.label}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                {!result.passed && result.weakestLesson && (
                  <Link href={result.weakestLesson.href} className="scorr-btn flex-1">
                    Train weakest: {result.weakestLesson.title} →
                  </Link>
                )}
                <button type="button" onClick={handleRetake} className="scorr-btn scorr-btn-ghost">
                  Retake unit test
                </button>
                <Link href={subjectHref} className="scorr-btn scorr-btn-ghost">
                  Back to {data.subjectTitle}
                </Link>
              </div>
            </section>

            {/* FRQ Results */}
            {result.frqResult && (
              <section className="scorr-card space-y-3" aria-labelledby="unit-frq-heading">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="unit-frq-heading" className="text-lg font-extrabold">
                    FRQ section: {result.frqResult.totalScore} / {result.frqResult.maxScore} pts
                  </h2>
                </div>
                <p className="text-sm" style={{ color: 'var(--muted)' }}>
                  {result.frqResult.overallFeedback}
                </p>
                <ul className="space-y-2">
                  {result.frqResult.points.map((pt, i) => (
                    <li
                      key={i}
                      className="rounded-[14px] p-3 text-xs"
                      style={{
                        background: pt.earned ? 'var(--green-soft)' : 'var(--coral-soft)',
                        border: `1.5px solid ${pt.earned ? 'var(--green)' : 'var(--coral)'}`,
                      }}
                    >
                      <p className="font-bold">{pt.criterion}</p>
                      <p className="mt-1">{pt.feedback}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Question-by-question Review (answers revealed ONLY here) */}
            <section className="scorr-card space-y-4" aria-labelledby="review-heading">
              <h2 id="review-heading" className="text-lg font-extrabold">
                Question review
              </h2>
              <div className="space-y-3">
                {questions.map((q, i) => {
                  const qr = result.questionResults.find((r) => r.problemId === q.id)
                  const isCorrect = qr?.correct ?? false
                  return (
                    <div
                      key={q.id}
                      className="rounded-[16px] p-4 space-y-2"
                      style={{
                        background: 'var(--card2)',
                        border: `1.5px solid ${isCorrect ? 'var(--green)' : 'var(--coral)'}`,
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold">
                          Q{i + 1}. {q.question.replace(/^\[FRQ\]\s*/, '')}
                        </p>
                        {isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--green)' }} aria-label="Correct" />
                        ) : (
                          <XCircle className="h-5 w-5 shrink-0" style={{ color: 'var(--coral)' }} aria-label="Incorrect" />
                        )}
                      </div>

                      {qr && (
                        <div className="space-y-1 text-xs">
                          <p>
                            <b>Your answer:</b>{' '}
                            {qr.selectedIndex !== null ? q.options[qr.selectedIndex] : 'Skipped'}
                          </p>
                          {!isCorrect && qr.correctIndex >= 0 && (
                            <p style={{ color: 'var(--green)' }}>
                              <b>Correct answer:</b> {q.options[qr.correctIndex]}
                            </p>
                          )}
                          {qr.mistakeType && (
                            <p style={{ color: 'var(--coral)' }}>
                              <b>Added to Mistake Notebook:</b> {qr.mistakeType}
                            </p>
                          )}
                          {qr.explanation && (
                            <p className="pt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
                              {qr.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        ) : null}
      </main>
    </div>
  )
}
