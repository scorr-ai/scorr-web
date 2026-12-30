'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Flame } from 'lucide-react'
import type { LessonWithProblems, Problem } from '@/lib/queries/lessons'
import type { CourseStructure } from '@/lib/queries/course'
import { ObjectivesCard } from './cards/objectives-card'
import { PredictCard, type PredictPrompt } from './cards/predict-card'
import { ConceptBiteCard } from './cards/concept-bite-card'
import { SimulationChallengeCard } from './cards/simulation-challenge-card'
import { QuickChecksCard } from './cards/quick-checks-card'
import { BossFrqCard } from './cards/boss-frq-card'
import { FinishCard } from './cards/finish-card'

interface LessonFlowProps {
  lesson: LessonWithProblems
  initialWeakConcepts?: string[]
  streakDays?: number
  nextLessonHref: string
  nextLessonTitle: string | null
  courseStructure: CourseStructure
  subjectSlug: string
  userInitials: string
}

function extractObjectives(conceptNote: string): string[] {
  const lines = conceptNote.split('\n')
  const bullets: string[] = []
  let inObjectives = false
  for (const line of lines) {
    const trimmed = line.trim()
    if (/by the end of this lesson/i.test(trimmed)) {
      inObjectives = true
      continue
    }
    if (inObjectives) {
      if (trimmed.startsWith('---') || trimmed.startsWith('## ')) break
      if (trimmed.startsWith('- ')) {
        bullets.push(trimmed.slice(2).trim())
      }
    }
  }
  if (bullets.length > 0) return bullets.slice(0, 4)
  return [
    'Define position, distance, and displacement correctly',
    'Calculate displacement: Δx = x_f − x_i',
    'Explain why distance and displacement differ',
    'Spot which quantity an AP question is asking for',
  ]
}

function splitConceptBites(conceptNote: string): string[] {
  const rawSections = conceptNote
    .split(/\n---\n/)
    .map((s) => s.trim())
    .filter(Boolean)

  const bodySections = rawSections.filter((sec, i) => {
    if (i === 0 && sec.startsWith('# ')) return false
    if (/^##\s*self-check/i.test(sec)) return false
    if (/^that's it for this lesson/i.test(sec)) return false
    return true
  })

  // Further split long sections on ### headings so each bite stays short (1 idea per screen)
  const bites: string[] = []
  for (const sec of bodySections) {
    const subParts = sec.split(/\n(?=###\s)/).map((s) => s.trim()).filter(Boolean)
    if (subParts.length > 1) {
      for (const part of subParts) {
        bites.push(part)
      }
    } else {
      bites.push(sec)
    }
  }

  return bites.length > 0 ? bites : [conceptNote]
}

function buildPredictPrompt(lesson: LessonWithProblems): PredictPrompt {
  if (lesson.ap_topic === '1.A' || /position/i.test(lesson.title)) {
    return {
      question:
        'You walk 8 m east from your front door, then turn around and walk 8 m back west. What is your displacement, and what is your distance?',
      options: [
        'Displacement = 0 m, Distance = 16 m',
        'Displacement = 16 m, Distance = 16 m',
        'Displacement = 0 m, Distance = 0 m',
      ],
      correctIndex: 0,
      takeaway:
        'Distance adds every step (8 + 8 = 16 m). Displacement only compares your finish to your start — since you ended where you began, Δx = 0 m!',
    }
  }

  return {
    question: `Before we dive into ${lesson.title}, what is the most common mistake students make on AP Physics 1 questions about this topic?`,
    options: [
      'Mixing up direction/signs or forgetting which quantity stays constant',
      'Always using the same equation regardless of what is constant',
      'All of the above — checking setup first prevents every one',
    ],
    correctIndex: 2,
    takeaway:
      'Top scorers pause to check their coordinate system, signs, and what the question is actually asking before plugging in numbers.',
  }
}

export function LessonFlow({
  lesson,
  initialWeakConcepts = [],
  streakDays = 0,
  nextLessonHref,
  nextLessonTitle,
  courseStructure,
  subjectSlug,
}: LessonFlowProps) {
  const objectives = useMemo(() => extractObjectives(lesson.concept_note), [lesson.concept_note])
  const conceptBites = useMemo(() => splitConceptBites(lesson.concept_note), [lesson.concept_note])
  const predictPrompt = useMemo(() => buildPredictPrompt(lesson), [lesson])

  const quickCheckProblems = useMemo(() => lesson.problems.slice(0, 5), [lesson.problems])
  const inlineCheckPool: Problem[] = useMemo(() => lesson.problems.slice(5), [lesson.problems])
  const bossFrq = lesson.pastExamQuestions[0] ?? null

  const totalSteps = 6 + conceptBites.length
  const [step, setStep] = useState(0)
  const [sessionXp, setSessionXp] = useState(0)
  const [weakConcepts, setWeakConcepts] = useState<string[]>(initialWeakConcepts)
  const [checksResult, setChecksResult] = useState({ correct: 0, total: quickCheckProblems.length })

  const currentUnit = courseStructure.units.find((u) =>
    u.lessons.some((l) => l.id === lesson.id)
  )
  const progressPct = Math.round(((step + 1) / totalSteps) * 100)

  function handleXpEarned(delta: number) {
    setSessionXp((prev) => prev + delta)
  }

  function handleMistakeFound(diag: string) {
    setWeakConcepts((prev) => (prev.includes(diag) ? prev : [...prev, diag]))
  }

  function goNext() {
    setStep((s) => Math.min(totalSteps - 1, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const simStep = 2 + conceptBites.length
  const checksStep = simStep + 1
  const frqStep = simStep + 2
  const finishStep = simStep + 3

  return (
    <div className="min-h-screen">
      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          background: 'color-mix(in srgb, var(--bg) 82%, transparent)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-3 px-4 py-2.5 min-[901px]:px-6">
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center rounded-[12px] px-3.5 py-2 text-[0.92rem] font-extrabold"
            style={{
              background: 'var(--card)',
              border: '1.5px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            ← Home
          </Link>

          <div className="min-w-0">
            <p className="truncate text-[1rem] font-extrabold leading-tight">
              {courseStructure.subjectTitle}
            </p>
            <span className="block truncate text-[0.82rem] font-semibold" style={{ color: 'var(--muted)' }}>
              {currentUnit?.title ?? 'Unit'}
              {lesson.ap_topic ? ` · Topic ${lesson.ap_topic}` : ''}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.9rem] font-extrabold"
              style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}
              aria-label={`${streakDays} day streak`}
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>{streakDays}</span>
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.9rem] font-extrabold"
              style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
            >
              <span aria-hidden="true">◆</span>
              <span>+{lesson.xp_reward + sessionXp} XP</span>
            </span>
          </div>
        </div>
      </header>

      {/* 2-Column Prototype Shell (.l2-shell + .l2-grid) */}
      <div className="mx-auto max-w-[1240px] px-4 pb-14 pt-[26px] min-[901px]:px-6">
        <div className="grid grid-cols-1 items-start gap-7 min-[901px]:grid-cols-[310px_minmax(0,1fr)]">
          {/* Unit Context Sidebar (sticky on desktop, below card on mobile) */}
          {currentUnit && (
            <aside
              aria-label={`${currentUnit.title} lessons`}
              className="scorr-card order-2 min-[901px]:order-1 min-[901px]:sticky min-[901px]:top-[84px]"
            >
              <p className="scorr-eyebrow">{currentUnit.title}</p>
              <h3 className="mt-1 text-[1.08rem] font-extrabold">
                {currentUnit.lessons.length} lessons in this unit
              </h3>
              <p className="mt-1.5 mb-2.5 text-[0.9rem] leading-[1.5]" style={{ color: 'var(--muted)' }}>
                Tap any lesson to jump — all units are unlocked.
              </p>

              <div>
                {currentUnit.lessons.map((l) => {
                  const isCurrent = l.id === lesson.id
                  return (
                    <Link
                      key={l.id}
                      href={`/learn/${subjectSlug}/${currentUnit.id}/${l.id}`}
                      aria-current={isCurrent ? 'page' : undefined}
                      className="flex min-h-[44px] w-full items-center gap-[11px] rounded-[12px] px-2.5 py-3 text-left transition-colors"
                      style={
                        isCurrent
                          ? {
                              background: 'var(--mint)',
                              border: '1.5px solid var(--teal-bright)',
                              color: 'var(--ink)',
                            }
                          : {
                              borderTop: '1px solid var(--line)',
                              color: 'var(--ink)',
                            }
                      }
                    >
                      <span
                        className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full text-[0.85rem] font-extrabold"
                        style={
                          isCurrent
                            ? { background: 'var(--teal)', color: '#fff' }
                            : {
                                background: 'var(--card2)',
                                border: '1.5px solid var(--line)',
                                color: 'var(--muted)',
                              }
                        }
                      >
                        {l.order_num}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.94rem] font-bold leading-[1.3]">
                          {l.title}
                        </span>
                        <span
                          className="mt-0.5 block text-[0.8rem] font-semibold"
                          style={{ color: 'var(--muted)' }}
                        >
                          {l.ap_topic ? `Topic ${l.ap_topic} · ` : ''}
                          {l.isCompleted ? 'complete ✓' : '~7 min'}
                        </span>
                      </span>
                      {isCurrent && (
                        <span
                          className="ml-auto shrink-0 rounded-full px-2.5 py-1 text-[0.72rem] font-extrabold uppercase"
                          style={{ background: 'var(--card)', color: 'var(--teal)' }}
                        >
                          Now
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>
            </aside>
          )}

          {/* Main Card Flow Column */}
          <main className="order-1 min-w-0 min-[901px]:order-2">
            {/* Progress Bar + Step Counter */}
            <div
              className="h-3 overflow-hidden rounded-full"
              style={{ background: 'var(--line)' }}
              role="progressbar"
              aria-label="Lesson progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
            >
              <div
                className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
                style={{
                  width: `${progressPct}%`,
                  background: 'linear-gradient(90deg, var(--teal-bright), #2dd4bf)',
                }}
              />
            </div>
            <p className="mt-2 text-[0.85rem] font-bold" style={{ color: 'var(--muted)' }}>
              Step {step + 1} of {totalSteps} · about 7 minutes total
            </p>

            <div className="mt-[18px]">
              {step === 0 && (
                <ObjectivesCard
                  lessonTitle={lesson.title}
                  apTopic={lesson.ap_topic}
                  objectives={objectives}
                  estimatedMinutes={lesson.estimated_minutes}
                  xpReward={lesson.xp_reward}
                  podcastUrl={lesson.podcast_url}
                  onStart={goNext}
                />
              )}

              {step === 1 && <PredictCard prompt={predictPrompt} onContinue={goNext} />}

              {step >= 2 && step < simStep && (
                <ConceptBiteCard
                  key={step}
                  markdownChunk={conceptBites[step - 2]}
                  biteIndex={step - 2}
                  totalBites={conceptBites.length}
                  checkProblem={
                    (step - 2) % 2 === 1
                      ? inlineCheckPool[Math.floor((step - 2) / 2)]
                      : undefined
                  }
                  onContinue={goNext}
                />
              )}

              {step === simStep && (
                <SimulationChallengeCard
                  simType={lesson.sim_type}
                  lessonTitle={lesson.title}
                  apTopic={lesson.ap_topic}
                  onContinue={goNext}
                />
              )}

              {step === checksStep && (
                <QuickChecksCard
                  problems={quickCheckProblems}
                  onXpEarned={handleXpEarned}
                  onMistakeFound={handleMistakeFound}
                  onCompleteChecks={(correct, total) => {
                    setChecksResult({ correct, total })
                    goNext()
                  }}
                />
              )}

              {step === frqStep && (
                <BossFrqCard
                  question={bossFrq}
                  onXpEarned={handleXpEarned}
                  onContinue={goNext}
                />
              )}

              {step === finishStep && (
                <FinishCard
                  lessonId={lesson.id}
                  lessonTitle={lesson.title}
                  xpReward={lesson.xp_reward}
                  sessionXp={sessionXp}
                  checksCorrect={checksResult.correct}
                  checksTotal={checksResult.total}
                  streakDays={streakDays}
                  weakConcepts={weakConcepts}
                  podcastUrl={lesson.podcast_url}
                  nextLessonHref={nextLessonHref}
                  nextLessonTitle={nextLessonTitle}
                />
              )}
            </div>

            {step > 0 && step < finishStep && (
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  className="scorr-btn scorr-btn-ghost"
                >
                  ← Back
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
