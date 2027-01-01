'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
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

function cleanMarkdownText(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim()
}

function extractObjectives(lesson: LessonWithProblems): string[] {
  const lines = lesson.concept_note.split('\n')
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
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        bullets.push(cleanMarkdownText(trimmed.slice(2)))
      }
    }
  }
  if (bullets.length > 0) return bullets.slice(0, 4)

  if (lesson.ap_topic === '1.A' || /position/i.test(lesson.title)) {
    return [
      'Define position, distance, and displacement correctly',
      'Calculate displacement: Δx = x_f − x_i',
      'Explain why distance and displacement differ',
      'Spot which quantity an AP question is asking for',
    ]
  }

  // Honest generic fallback — never show another lesson's objectives.
  return [
    `Explain the core idea of ${lesson.title} in your own words`,
    'Set up AP-style questions with the right quantities, signs, and units',
    'Spot the common trap in this topic before you calculate',
    'Answer a past-exam style question and check it against the rubric',
  ]
}

/** Split one markdown section into short bites: max ~5 bullet lines or
 *  ~750 characters of prose per screen, keeping headings/code/tables intact. */
function chunkSection(section: string): string[] {
  const blocks = section.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
  if (blocks.length <= 1) return [section]

  const chunks: string[] = []
  let current: string[] = []
  let currentChars = 0
  let currentBullets = 0

  const flush = () => {
    if (current.length > 0) chunks.push(current.join('\n\n'))
    current = []
    currentChars = 0
    currentBullets = 0
  }

  for (const block of blocks) {
    const bulletCount = block.split('\n').filter((l) => /^\s*[-*]\s/.test(l)).length
    const isHeading = /^#{2,3}\s/.test(block)
    const wouldOverflow =
      current.length > 0 &&
      !isHeading &&
      (currentChars + block.length > 750 || currentBullets + bulletCount > 5)
    if (wouldOverflow) flush()
    current.push(block)
    currentChars += block.length
    currentBullets += bulletCount
    // A long bullet list on its own is already a full bite.
    if (currentBullets >= 5) flush()
  }
  flush()
  return chunks.length > 0 ? chunks : [section]
}

function splitConceptBites(conceptNote: string): string[] {
  const rawSections = conceptNote
    .split(/\n---\n/)
    .map((s) => s.trim())
    .filter(Boolean)

  const bodySections = rawSections.filter((sec, i) => {
    // Title/objectives intro is covered by the objectives card.
    if (i === 0 && (sec.startsWith('# ') || /by the end of this lesson/i.test(sec))) return false
    if (/by the end of this lesson/i.test(sec) && sec.length < 900) return false
    if (/^##\s*self-check/i.test(sec)) return false
    if (/^that'?s it for this lesson/i.test(sec)) return false
    return true
  })

  const bites: string[] = []
  for (const sec of bodySections) {
    // Split on ## and ### headings so each bite is one idea.
    const subParts = sec.split(/\n(?=#{2,3}\s)/).map((s) => s.trim()).filter(Boolean)
    for (const part of subParts) {
      bites.push(...chunkSection(part))
    }
  }

  const cleaned = bites.map((b) => b.trim()).filter((b) => b.length > 0)
  return cleaned.length > 0 ? cleaned : [conceptNote]
}

const UNIT1_PREDICT: Record<string, PredictPrompt> = {
  '1.A': {
    question:
      'You walk 8 m east from your front door, then turn around and walk 8 m back west. What is your displacement, and what is your distance?',
    options: [
      'Displacement = 0 m, Distance = 16 m',
      'Displacement = 16 m, Distance = 16 m',
      'Displacement = 0 m, Distance = 0 m',
    ],
    correctIndex: 0,
    takeaway:
      'Distance adds every step (8 + 8 = 16 m). Displacement only compares your finish to your start — since you ended where you began, Δx = 0 m.',
  },
  '1.B': {
    question:
      'A runner covers 100 m in 20 s, then walks back 100 m in 50 s. Her average velocity for the whole trip is…',
    options: ['About 2.9 m/s', 'Zero — she ends where she started', '5 m/s, her fastest speed'],
    correctIndex: 1,
    takeaway:
      'Average velocity is displacement over time. Displacement is zero, so average velocity is zero — even though her average speed was not.',
  },
  '1.C': {
    question:
      'A ball thrown straight up reaches its highest point. At that exact instant, its acceleration is…',
    options: ['Zero — it has stopped', 'Still 9.8 m/s² downward', '9.8 m/s² upward'],
    correctIndex: 1,
    takeaway:
      'Velocity is zero at the top, but gravity never switches off. Acceleration stays 9.8 m/s² downward the whole flight — a classic AP trap.',
  },
  '1.D': {
    question:
      'A car accelerates from rest at 3 m/s² for 4 s. Which equation gets its displacement directly, with no final velocity needed?',
    options: ['v = v₀ + at', 'Δx = v₀t + ½at²', 'v² = v₀² + 2aΔx'],
    correctIndex: 1,
    takeaway:
      'Pick the kinematic equation that contains what you know and what you want — and leaves out what you do not have. Here that is Δx = v₀t + ½at².',
  },
  '1.E': {
    question:
      'Two balls roll off the same table at the same time — one dropped straight down, one launched horizontally. Which hits the floor first?',
    options: ['The dropped ball', 'The launched ball', 'They land at the same time'],
    correctIndex: 2,
    takeaway:
      'Horizontal and vertical motion are independent. Both balls have the same vertical fall, so they land together — horizontal speed only changes how far they travel.',
  },
}

function buildPredictPrompt(lesson: LessonWithProblems): PredictPrompt {
  if (lesson.ap_topic && UNIT1_PREDICT[lesson.ap_topic]) {
    return UNIT1_PREDICT[lesson.ap_topic]
  }
  if (/position/i.test(lesson.title)) return UNIT1_PREDICT['1.A']

  return {
    question: `Before the definitions: on AP Physics 1 questions about ${lesson.title}, what should you check first?`,
    options: [
      'Which formula has the most variables I recognize',
      'The system, direction/signs, and exactly what quantity is being asked for',
      'Whether the numbers look like a past-exam question I have seen',
    ],
    correctIndex: 1,
    takeaway:
      'Top scorers set up first: define the system and positive direction, then name the target quantity. The equation choice gets easy after that.',
  }
}

type StepKind = 'objectives' | 'predict' | 'bite' | 'sim' | 'checks' | 'frq' | 'finish'

export function LessonFlow({
  lesson,
  initialWeakConcepts = [],
  streakDays = 0,
  nextLessonHref,
  nextLessonTitle,
  courseStructure,
  subjectSlug,
}: LessonFlowProps) {
  const objectives = useMemo(() => extractObjectives(lesson), [lesson])
  const conceptBites = useMemo(() => splitConceptBites(lesson.concept_note), [lesson.concept_note])
  const predictPrompt = useMemo(() => buildPredictPrompt(lesson), [lesson])

  const quickCheckProblems = useMemo(() => lesson.problems.slice(0, 5), [lesson.problems])
  const inlineCheckPool: Problem[] = useMemo(() => lesson.problems.slice(5), [lesson.problems])
  const bossFrq = lesson.pastExamQuestions[0] ?? null

  // Only include stages this lesson actually has — no empty
  // "coming soon" screens inflating the step count.
  const steps = useMemo<StepKind[]>(
    () => [
      'objectives',
      'predict',
      ...conceptBites.map((): StepKind => 'bite'),
      ...(lesson.sim_type ? (['sim'] as StepKind[]) : []),
      ...(quickCheckProblems.length > 0 ? (['checks'] as StepKind[]) : []),
      ...(bossFrq ? (['frq'] as StepKind[]) : []),
      'finish',
    ],
    [conceptBites, lesson.sim_type, quickCheckProblems.length, bossFrq]
  )
  const totalSteps = steps.length
  const [step, setStep] = useState(0)
  const [sessionXp, setSessionXp] = useState(0)
  const xpSourcesRef = useRef<Set<string>>(new Set())
  const [newWeakConcepts, setNewWeakConcepts] = useState<string[]>([])
  const [checksResult, setChecksResult] = useState({ correct: 0, total: quickCheckProblems.length })
  const mainRef = useRef<HTMLElement>(null)
  const firstRenderRef = useRef(true)

  // Move focus to the new step so keyboard/screen-reader users land on it.
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [step])

  const currentUnit = courseStructure.units.find((u) =>
    u.lessons.some((l) => l.id === lesson.id)
  )
  const progressPct = Math.round(((step + 1) / totalSteps) * 100)

  /** XP is credited once per source, even if the student goes Back and
   *  replays a stage (cards remount, so dedupe lives here). */
  function handleXpEarned(delta: number, source: string) {
    if (delta <= 0 || xpSourcesRef.current.has(source)) return
    xpSourcesRef.current.add(source)
    setSessionXp((prev) => prev + delta)
  }

  function handleMistakeFound(diag: string) {
    setNewWeakConcepts((prev) =>
      prev.includes(diag) || initialWeakConcepts.includes(diag) ? prev : [...prev, diag]
    )
  }

  function goNext() {
    setStep((s) => Math.min(totalSteps - 1, s + 1))
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1))
  }

  const currentKind = steps[Math.min(step, totalSteps - 1)]
  const biteIndex = step - 2
  const isFinish = currentKind === 'finish'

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
              <span>{sessionXp > 0 ? `+${sessionXp} XP earned` : `Up to +${lesson.xp_reward} XP`}</span>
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
                {currentUnit.lessons.map((l, lessonIdx) => {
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
                        {lessonIdx + 1}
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
          <main ref={mainRef} tabIndex={-1} className="order-1 min-w-0 outline-none min-[901px]:order-2">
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
            <p
              className="mt-2 text-[0.85rem] font-bold"
              style={{ color: 'var(--muted)' }}
              aria-live="polite"
            >
              Step {step + 1} of {totalSteps} · about 7 minutes total
            </p>

            <div className="mt-[18px]">
              {currentKind === 'objectives' && (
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

              {currentKind === 'predict' && <PredictCard prompt={predictPrompt} onContinue={goNext} />}

              {currentKind === 'bite' && (
                <ConceptBiteCard
                  key={step}
                  markdownChunk={conceptBites[biteIndex]}
                  biteIndex={biteIndex}
                  totalBites={conceptBites.length}
                  checkProblem={
                    biteIndex % 2 === 1
                      ? inlineCheckPool[Math.floor(biteIndex / 2)]
                      : undefined
                  }
                  onContinue={goNext}
                />
              )}

              {currentKind === 'sim' && (
                <SimulationChallengeCard
                  simType={lesson.sim_type}
                  lessonTitle={lesson.title}
                  apTopic={lesson.ap_topic}
                  onContinue={goNext}
                />
              )}

              {currentKind === 'checks' && (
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

              {currentKind === 'frq' && (
                <BossFrqCard
                  question={bossFrq}
                  onXpEarned={handleXpEarned}
                  onContinue={goNext}
                />
              )}

              {isFinish && (
                <FinishCard
                  lessonId={lesson.id}
                  lessonTitle={lesson.title}
                  xpReward={lesson.xp_reward}
                  sessionXp={sessionXp}
                  checksCorrect={checksResult.correct}
                  checksTotal={checksResult.total}
                  streakDays={streakDays}
                  weakConcepts={newWeakConcepts}
                  podcastUrl={lesson.podcast_url}
                  nextLessonHref={nextLessonHref}
                  nextLessonTitle={nextLessonTitle}
                />
              )}
            </div>

            {step > 0 && !isFinish && (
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
