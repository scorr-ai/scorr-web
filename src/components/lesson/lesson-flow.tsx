'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  FileText,
  Flame,
  Maximize2,
  Minimize2,
  Play,
  ShieldCheck,
} from 'lucide-react'
import { TimezoneSync } from '@/components/nav/timezone-sync'
import type { LessonCheckSubmission } from '@/app/learn/actions'
import type { LessonWithProblems, Problem } from '@/lib/queries/lessons'
import type { CourseStructure, CourseUnit } from '@/lib/queries/course'
import { getScenariosForLesson, resolveSimType, type SimScenario } from '@/lib/lesson/scenarios'
import {
  getApStandardForTopic,
  getLearnTryBitesForLesson,
  type LearnTryBite,
} from '@/lib/lesson/learn-and-try'
import { getCheckpointQuestionsForLesson } from '@/lib/lesson/checkpoint-prompts'
import { ObjectivesCard } from './cards/objectives-card'
import { PredictCard, type PredictPrompt } from './cards/predict-card'
import { ConceptBiteCard } from './cards/concept-bite-card'
import { LearnTryBiteCard } from './cards/learn-try-bite-card'
import { SimulationChallengeCard } from './cards/simulation-challenge-card'
import { QuickChecksCard } from './cards/quick-checks-card'
import {
  ConfidenceCheckpointCard,
  type SkillStatus,
} from './cards/confidence-checkpoint-card'
import { BossFrqCard } from './cards/boss-frq-card'
import { FinishCard } from './cards/finish-card'
import { DeepDiveModal } from './deep-dive-modal'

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

type FlowStep =
  | { kind: 'objectives'; label: string }
  | { kind: 'predict'; label: string }
  | { kind: 'sim'; label: string; scenario: SimScenario; scenarioNumber: number }
  | { kind: 'sim-soon'; label: string }
  | { kind: 'learn-try'; label: string; bite: LearnTryBite; biteNumber: number }
  | { kind: 'bite'; label: string; markdown: string; biteIndex: number; checkProblem?: Problem }
  | { kind: 'checks'; label: string }
  | { kind: 'checkpoint'; label: string }
  | { kind: 'frq'; label: string }
  | { kind: 'finish'; label: string }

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
  if (bullets.length > 0) return bullets.slice(0, 3)

  if (lesson.ap_topic === '1.A' || /position/i.test(lesson.title)) {
    return [
      'Define position, distance, and displacement',
      'Calculate displacement Δx = x_f − x_i',
      'Spot which quantity an AP question asks for',
    ]
  }

  return [
    `Explain ${lesson.title} in your own words`,
    'Set up problems with the right signs and units',
    'Spot the common AP trap before calculating',
  ]
}

function isHeadingOnlyChunk(chunk: string): boolean {
  const nonEmpty = chunk
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
  return nonEmpty.length > 0 && nonEmpty.every((l) => /^#{1,4}\s+/.test(l))
}

function splitAtSentenceBoundary(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text]
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean)
  const out: string[] = []
  let buf = ''
  for (const s of sentences) {
    if (!buf) {
      buf = s
    } else if (buf.length + s.length + 1 <= maxChars) {
      buf = `${buf} ${s}`
    } else {
      out.push(buf)
      buf = s
    }
  }
  if (buf) out.push(buf)
  return out.length > 0 ? out : [text]
}

function splitLongChunk(chunk: string, maxChars = 750): string[] {
  if (chunk.length <= maxChars) return [chunk]
  const paragraphs = chunk.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)
  const units: string[] = []
  for (const p of paragraphs) {
    if (p.length <= maxChars) {
      units.push(p)
    } else {
      // Split oversized lists or multi-line blocks line-by-line, then at sentence boundaries
      const lines = p.split('\n').map((l) => l.trimEnd()).filter(Boolean)
      let lineBuf = ''
      for (const line of lines) {
        if (line.length > maxChars) {
          if (lineBuf) {
            units.push(lineBuf)
            lineBuf = ''
          }
          units.push(...splitAtSentenceBoundary(line, maxChars))
        } else if (!lineBuf) {
          lineBuf = line
        } else if (lineBuf.length + line.length + 1 <= maxChars) {
          lineBuf = `${lineBuf}\n${line}`
        } else {
          units.push(lineBuf)
          lineBuf = line
        }
      }
      if (lineBuf) units.push(lineBuf)
    }
  }
  const out: string[] = []
  let buf = ''
  for (const u of units) {
    if (!buf) {
      buf = u
    } else if (buf.length + u.length + 2 <= maxChars) {
      buf = `${buf}\n\n${u}`
    } else {
      out.push(buf)
      buf = u
    }
  }
  if (buf) out.push(buf)
  return out
}

function splitConceptBites(conceptNote: string): string[] {
  const MAX_BITE_CHARS = 750
  const rawSections = conceptNote
    .split(/\n---\n/)
    .map((s) => s.trim())
    .filter(Boolean)

  const rawChunks: string[] = []
  for (const sec of rawSections) {
    const subParts = sec.split(/\n(?=###\s)/).map((s) => s.trim()).filter(Boolean)
    for (const part of subParts) {
      rawChunks.push(...splitLongChunk(part, MAX_BITE_CHARS))
    }
  }

  // Merge heading-only chunks into the following chunk so no step is ever just a heading
  const merged: string[] = []
  let pendingHeading = ''
  for (const chunk of rawChunks) {
    if (isHeadingOnlyChunk(chunk)) {
      pendingHeading = pendingHeading ? `${pendingHeading}\n\n${chunk}` : chunk
      continue
    }
    const combined = pendingHeading ? `${pendingHeading}\n\n${chunk}` : chunk
    pendingHeading = ''
    merged.push(combined)
  }
  if (pendingHeading && merged.length > 0) {
    merged[merged.length - 1] = `${merged[merged.length - 1]}\n\n${pendingHeading}`
  }

  // Merge tiny trailing chunks (< 120 chars) into previous chunk
  const cleaned: string[] = []
  for (const c of merged) {
    if (cleaned.length > 0 && c.length < 120) {
      cleaned[cleaned.length - 1] = `${cleaned[cleaned.length - 1]}\n\n${c}`
    } else {
      cleaned.push(c)
    }
  }

  const list = cleaned.length > 0 ? cleaned : [conceptNote]

  // Group adjacent chunks up to MAX_BITE_CHARS
  const budgeted: string[] = []
  for (const c of list) {
    const lastIdx = budgeted.length - 1
    if (lastIdx >= 0 && budgeted[lastIdx].length + c.length + 2 <= MAX_BITE_CHARS) {
      budgeted[lastIdx] = `${budgeted[lastIdx]}\n\n${c}`
    } else {
      budgeted.push(c)
    }
  }

  // Allow up to 5 bites (keeps 1 hook + 3 scenarios + 5 bites + checks + FRQ + finish <= 12 steps)
  // Merge smallest adjacent pair if > 5 so no content is ever discarded
  while (budgeted.length > 5) {
    let bestIdx = 0
    let bestLen = Infinity
    for (let i = 0; i < budgeted.length - 1; i++) {
      const pairLen = budgeted[i].length + budgeted[i + 1].length
      if (pairLen < bestLen) {
        bestLen = pairLen
        bestIdx = i
      }
    }
    budgeted.splice(bestIdx, 2, `${budgeted[bestIdx]}\n\n${budgeted[bestIdx + 1]}`)
  }

  return budgeted
}

const UNIT1_PREDICT: Record<string, PredictPrompt> = {
  '1.A': {
    question:
      'Suppose you walk 8 m east, then 8 m back west to where you started. What are your distance and displacement?',
    options: [
      'Distance 16 m, displacement 0 m',
      'Distance 0 m, displacement 16 m',
      'Both are 16 m',
    ],
    correctIndex: 0,
    takeaway:
      'Distance counts every step you took (8 + 8 = 16 m). Displacement only compares start to finish (0 − 0 = 0 m).',
  },
  '1.B': {
    question:
      'A car moves at constant speed around a circular track. Is its velocity constant?',
    options: [
      'No — direction changes, so velocity changes',
      'Yes — constant speed means constant velocity',
    ],
    correctIndex: 0,
    takeaway:
      'Velocity is a vector (speed + direction). Changing direction means changing velocity.',
  },
  '1.C': {
    question:
      'A ball is tossed straight up. At its highest point, what is its acceleration?',
    options: [
      'Still 9.8 m/s² downward',
      'Zero because it stops for an instant',
    ],
    correctIndex: 0,
    takeaway:
      'Velocity is zero at the apex, but gravity never turns off — acceleration stays 9.8 m/s² downward.',
  },
  '1.D': {
    question:
      'If a problem gives v₀, a, and Δx — and does NOT give time t — which kinematic equation solves it in one step?',
    options: ['v² = v₀² + 2aΔx', 'Δx = v₀t + ½at²'],
    correctIndex: 0,
    takeaway:
      'Pick the equation missing the unknown you do not have: v² = v₀² + 2aΔx has no t.',
  },
  '1.E': {
    question:
      'At the very top of a projectile arc (angled launch), what is its velocity?',
    options: [
      'v_y = 0, but v_x is still nonzero',
      'Both v_x and v_y are zero',
    ],
    correctIndex: 0,
    takeaway:
      'Horizontal velocity v_x stays constant throughout the flight; only vertical velocity v_y hits zero at the peak.',
  },
}

function buildPredictPrompt(lesson: LessonWithProblems, subjectSlug: string): PredictPrompt {
  if (subjectSlug === 'ap-physics-1' && lesson.ap_topic && UNIT1_PREDICT[lesson.ap_topic]) {
    return UNIT1_PREDICT[lesson.ap_topic]
  }
  return {
    question: `Before we dive into ${lesson.title}, what is the most common mistake students make on exam questions about this topic?`,
    options: [
      'Mixing up signs/units or overlooking which quantity stays constant',
      'Always using the same formula regardless of the given setup',
      'Both — checking setup first prevents every one',
    ],
    correctIndex: 2,
    takeaway:
      'Top scorers pause to check their setup, signs, and what the question is actually asking before plugging in numbers.',
  }
}

function getUnitTargetHref(subjectSlug: string, unit: CourseUnit): string {
  const target = unit.lessons.find((l) => !l.isCompleted) ?? unit.lessons[0]
  return target ? `/learn/${subjectSlug}/${unit.id}/${target.id}` : `/subjects/${subjectSlug}`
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
  const objectives = useMemo(() => extractObjectives(lesson), [lesson])
  const conceptBites = useMemo(() => splitConceptBites(lesson.concept_note), [lesson.concept_note])
  const learnTryBites = useMemo(
    () => getLearnTryBitesForLesson(lesson.ap_topic, subjectSlug),
    [lesson.ap_topic, subjectSlug]
  )
  const predictPrompt = useMemo(
    () => buildPredictPrompt(lesson, subjectSlug),
    [lesson, subjectSlug]
  )

  const resolvedSimType = useMemo(
    () => resolveSimType(lesson.ap_topic, lesson.sim_type, subjectSlug),
    [lesson.ap_topic, lesson.sim_type, subjectSlug]
  )
  const scenarios = useMemo(() => {
    const base = getScenariosForLesson(lesson.ap_topic, lesson.sim_type, subjectSlug)
    if (base.length === 0) return base
    // Wire per-topic predict prompt into scenario 1 so it is always reachable without adding extra steps
    const topicPredict =
      subjectSlug === 'ap-physics-1' && lesson.ap_topic ? UNIT1_PREDICT[lesson.ap_topic] : null
    if (!topicPredict) return base
    return [
      {
        ...base[0],
        predictQuestion: topicPredict.question,
        predictOptions: topicPredict.options,
        predictCorrectIndex: topicPredict.correctIndex,
      },
      ...base.slice(1),
    ]
  }, [lesson.ap_topic, lesson.sim_type, subjectSlug])

  const quickCheckProblems = useMemo(() => lesson.problems.slice(0, 5), [lesson.problems])
  const inlineCheckPool: Problem[] = useMemo(() => lesson.problems.slice(5), [lesson.problems])
  const bossFrq = lesson.pastExamQuestions[0] ?? null

  // Interleaved simulation-first step list (<= 12 steps)
  const steps: FlowStep[] = useMemo(() => {
    const list: FlowStep[] = [{ kind: 'objectives', label: 'mission' }]
    const useLearnTry = learnTryBites.length > 0

    if (scenarios.length > 0) {
      list.push({
        kind: 'sim',
        label: 'scenario 1',
        scenario: scenarios[0],
        scenarioNumber: 1,
      })
      if (useLearnTry) {
        if (learnTryBites[0]) {
          list.push({
            kind: 'learn-try',
            label: 'learn & try 1',
            bite: learnTryBites[0],
            biteNumber: 1,
          })
        }
        if (scenarios[1]) {
          list.push({
            kind: 'sim',
            label: 'scenario 2',
            scenario: scenarios[1],
            scenarioNumber: 2,
          })
        }
        if (learnTryBites[1]) {
          list.push({
            kind: 'learn-try',
            label: 'learn & try 2',
            bite: learnTryBites[1],
            biteNumber: 2,
          })
        }
        if (scenarios[2]) {
          list.push({
            kind: 'sim',
            label: 'scenario 3',
            scenario: scenarios[2],
            scenarioNumber: 3,
          })
        }
        for (let sIdx = 3; sIdx < scenarios.length; sIdx++) {
          list.push({
            kind: 'sim',
            label: `scenario ${sIdx + 1}`,
            scenario: scenarios[sIdx],
            scenarioNumber: sIdx + 1,
          })
        }
      } else {
        if (conceptBites[0]) {
          list.push({
            kind: 'bite',
            label: 'the idea',
            markdown: conceptBites[0],
            biteIndex: 0,
            checkProblem: inlineCheckPool[0],
          })
        }
        if (scenarios[1]) {
          list.push({
            kind: 'sim',
            label: 'scenario 2',
            scenario: scenarios[1],
            scenarioNumber: 2,
          })
        }
        if (conceptBites[1]) {
          list.push({
            kind: 'bite',
            label: 'formula & trap',
            markdown: conceptBites[1],
            biteIndex: 1,
            checkProblem: inlineCheckPool[1],
          })
        }
        if (scenarios[2]) {
          list.push({
            kind: 'sim',
            label: 'scenario 3',
            scenario: scenarios[2],
            scenarioNumber: 3,
          })
        }
        for (let sIdx = 3; sIdx < scenarios.length; sIdx++) {
          list.push({
            kind: 'sim',
            label: `scenario ${sIdx + 1}`,
            scenario: scenarios[sIdx],
            scenarioNumber: sIdx + 1,
          })
        }
        for (let i = 2; i < conceptBites.length; i++) {
          list.push({
            kind: 'bite',
            label: 'concept',
            markdown: conceptBites[i],
            biteIndex: i,
            checkProblem: i % 2 === 1 ? inlineCheckPool[Math.floor(i / 2)] : undefined,
          })
        }
      }
    } else {
      // No simulation: hook -> predict -> learn & try (or bites) -> honest sim-coming-soon if 2.6
      list.push({ kind: 'predict', label: 'predict' })
      if (useLearnTry) {
        learnTryBites.forEach((bite, i) => {
          list.push({
            kind: 'learn-try',
            label: `learn & try ${i + 1}`,
            bite,
            biteNumber: i + 1,
          })
        })
        if (lesson.ap_topic === '2.6') {
          list.push({ kind: 'sim-soon', label: 'simulation' })
        }
      } else {
        conceptBites.forEach((md, i) => {
          list.push({
            kind: 'bite',
            label: 'concept',
            markdown: md,
            biteIndex: i,
            checkProblem: i % 2 === 1 ? inlineCheckPool[Math.floor(i / 2)] : undefined,
          })
        })
      }
    }

    if (quickCheckProblems.length > 0) {
      list.push({ kind: 'checks', label: 'quick checks' })
      list.push({ kind: 'checkpoint', label: 'checkpoint' })
    }
    if (bossFrq) {
      list.push({ kind: 'frq', label: 'boss FRQ' })
    }
    list.push({ kind: 'finish', label: 'complete' })
    return list
  }, [
    scenarios,
    learnTryBites,
    conceptBites,
    inlineCheckPool,
    quickCheckProblems.length,
    bossFrq,
    lesson.ap_topic,
  ])

  const totalSteps = steps.length
  const [step, setStep] = useState(0)
  const [sessionXp, setSessionXp] = useState(0)
  const [earnedXpKeys, setEarnedXpKeys] = useState<Set<string>>(new Set())
  const [newlyAddedWeak, setNewlyAddedWeak] = useState<string[]>(
    initialWeakConcepts.length ? [] : []
  )
  const [tryItSkills, setTryItSkills] = useState<Record<string, SkillStatus>>({})
  const [checksResult, setChecksResult] = useState({ correct: 0, total: quickCheckProblems.length })
  const [submittedChecks, setSubmittedChecks] = useState<LessonCheckSubmission[]>([])
  const [gradedFrqQuestionId, setGradedFrqQuestionId] = useState<string | null>(null)
  const [unitMenuOpen, setUnitMenuOpen] = useState(false)
  const [deepDiveOpen, setDeepDiveOpen] = useState(false)
  const [focusExpanded, setFocusExpanded] = useState(false)
  const unitMenuRef = useRef<HTMLDivElement>(null)
  const cardTopRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!unitMenuOpen) return
    function handleOutside(e: MouseEvent) {
      if (unitMenuRef.current && !unitMenuRef.current.contains(e.target as Node)) {
        setUnitMenuOpen(false)
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setUnitMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [unitMenuOpen])

  const currentUnitIdx = courseStructure.units.findIndex((u) =>
    u.lessons.some((l) => l.id === lesson.id)
  )
  const currentUnit = currentUnitIdx >= 0 ? courseStructure.units[currentUnitIdx] : undefined
  const nextUnit =
    currentUnitIdx >= 0 && currentUnitIdx + 1 < courseStructure.units.length
      ? courseStructure.units[currentUnitIdx + 1]
      : null
  const otherUnits = courseStructure.units.filter((u) => u.id !== currentUnit?.id)

  const currentStep = steps[step] ?? steps[0]
  const progressPct = Math.round(((step + 1) / totalSteps) * 100)

  useEffect(() => {
    if (step > 0) {
      cardTopRef.current?.focus({ preventScroll: true })
    }
  }, [step])

  function handleXpEarned(delta: number, key?: string) {
    if (key) {
      if (earnedXpKeys.has(key)) return
      setEarnedXpKeys((prev) => new Set(prev).add(key))
    }
    setSessionXp((prev) => prev + delta)
  }

  function handleMistakeFound(diag: string) {
    setNewlyAddedWeak((prev) => (prev.includes(diag) ? prev : [...prev, diag]))
  }

  function goNext() {
    setStep((s) => Math.min(totalSteps - 1, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen">
      <TimezoneSync />
      {/* Top Bar with Subject -> Unit Switcher -> Topic */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          background: 'color-mix(in srgb, var(--bg) 82%, transparent)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-[var(--lesson-max)] flex-wrap items-center gap-3 px-4 py-2.5 min-[900px]:px-6">
          <Link
            href={`/subjects/${subjectSlug}`}
            className="inline-flex min-h-[44px] items-center rounded-[12px] px-3.5 py-2 text-[0.92rem] font-extrabold"
            style={{
              background: 'var(--card)',
              border: '1.5px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            ← Subject
          </Link>

          <div ref={unitMenuRef} className="relative flex min-w-0 flex-wrap items-center gap-1.5 text-[0.92rem] font-extrabold">
            <Link href="/dashboard" className="truncate hover:underline" style={{ color: 'var(--muted)' }}>
              Dashboard
            </Link>
            <span aria-hidden="true" style={{ color: 'var(--muted)' }}>→</span>
            <Link href={`/subjects/${subjectSlug}`} className="truncate hover:underline" style={{ color: 'var(--teal)' }}>
              {courseStructure.subjectTitle}
            </Link>
            <span aria-hidden="true" style={{ color: 'var(--muted)' }}>→</span>
            <button
              type="button"
              onClick={() => setUnitMenuOpen((o) => !o)}
              aria-expanded={unitMenuOpen}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 py-1 text-[0.86rem] font-bold hover:bg-[var(--card2)]"
              style={{ color: 'var(--teal)' }}
            >
              <span className="truncate">{currentUnit?.title ?? 'Select unit'}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
            {lesson.ap_topic && (
              <>
                <span aria-hidden="true" style={{ color: 'var(--muted)' }}>→</span>
                <span className="truncate text-[0.86rem]" style={{ color: 'var(--muted)' }}>
                  Topic {lesson.ap_topic}
                </span>
              </>
            )}
            {getApStandardForTopic(lesson.ap_topic, subjectSlug) && (
              <span
                className="hidden basis-full text-[0.74rem] font-semibold sm:block"
                style={{ color: 'var(--muted)' }}
              >
                {getApStandardForTopic(lesson.ap_topic, subjectSlug)}
              </span>
            )}

            {unitMenuOpen && (
              <div
                className="absolute left-0 top-full z-40 mt-2 w-72 rounded-2xl p-2 shadow-xl"
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--line)',
                }}
              >
                {courseStructure.units.map((u) => (
                  <Link
                    key={u.id}
                    href={getUnitTargetHref(subjectSlug, u)}
                    onClick={() => setUnitMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--card2)]"
                    style={{
                      background: u.id === currentUnit?.id ? 'var(--mint)' : 'transparent',
                      color: 'var(--ink)',
                    }}
                  >
                    <span className="truncate">{u.title}</span>
                    <span className="shrink-0 pl-2" style={{ color: 'var(--muted)' }}>
                      {u.completedCount}/{u.lessons.length}
                    </span>
                  </Link>
                ))}
              </div>
            )}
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
              <span>
                {sessionXp > 0
                  ? `+${sessionXp} XP earned`
                  : `Up to +${lesson.xp_reward} XP`}
              </span>
            </span>
          </div>
        </div>
      </header>

      {/* 2-Column Shell */}
      <div className={`mx-auto px-4 pb-14 pt-[26px] min-[900px]:px-6 ${focusExpanded ? 'max-w-[1160px]' : 'max-w-[var(--lesson-max)]'}`}>
        <div className={`grid grid-cols-1 items-start gap-7 ${focusExpanded ? '' : 'min-[900px]:grid-cols-[330px_minmax(0,1fr)]'}`}>
          {/* Unit Context Sidebar */}
          {currentUnit && !focusExpanded && (
            <aside
              aria-label={`${currentUnit.title} lessons`}
              className="scorr-card order-2 min-[901px]:order-1 min-[901px]:sticky min-[901px]:top-[84px]"
            >
              <p className="scorr-eyebrow">{currentUnit.title}</p>
              <h3 className="mt-1 text-[1.08rem] font-extrabold">
                {currentUnit.lessons.length} lessons in this unit
              </h3>

              <div className="mt-3">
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
                          className="mt-0.5 block whitespace-nowrap text-[0.8rem] font-semibold"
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

              <Link
                href={`/learn/${subjectSlug}/${currentUnit.id}/test`}
                className="mt-3 flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-xs font-extrabold"
                style={{ background: 'var(--mint)', color: 'var(--teal)' }}
              >
                <span>Unit test / Test out →</span>
              </Link>

              <button
                type="button"
                onClick={() => setDeepDiveOpen(true)}
                className="mt-2 flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-extrabold"
                style={{
                  background: 'var(--card2)',
                  border: '1px solid var(--line)',
                  color: 'var(--ink)',
                }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--teal)' }} aria-hidden="true" />
                  <span>Go deeper (full notes)</span>
                </span>
                <span className="text-[11px]" style={{ color: 'var(--muted)' }}>Optional</span>
              </button>

              {/* Current Lesson Step Outline with Type Icons */}
              <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--line)' }}>
                <p className="text-[0.72rem] font-extrabold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                  In this lesson
                </p>
                <ul className="mt-2 space-y-1">
                  {steps.map((st, idx) => {
                    const isDoneStep = idx < step
                    const isCurStep = idx === step
                    const Icon =
                      st.kind === 'sim' || st.kind === 'sim-soon'
                        ? Play
                        : st.kind === 'checks'
                        ? CheckSquare
                        : st.kind === 'frq'
                        ? FileText
                        : st.kind === 'checkpoint'
                        ? ShieldCheck
                        : BookOpen
                    return (
                      <li
                        key={`${st.kind}-${idx}`}
                        className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold"
                        style={{
                          background: isCurStep ? 'var(--mint)' : 'transparent',
                          color: isCurStep ? 'var(--teal)' : isDoneStep ? 'var(--green)' : 'var(--muted)',
                        }}
                      >
                        {isDoneStep ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span className="capitalize">{st.label}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>

              {nextUnit && (
                <Link
                  href={getUnitTargetHref(subjectSlug, nextUnit)}
                  className="mt-2 flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-xs font-extrabold"
                  style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
                >
                  <span>Skip to {nextUnit.title} →</span>
                </Link>
              )}

              {otherUnits.length > 0 && (
                <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--line)' }}>
                  <p className="text-[0.72rem] font-extrabold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                    Other units
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {otherUnits.map((u) => (
                      <Link
                        key={u.id}
                        href={getUnitTargetHref(subjectSlug, u)}
                        className="flex min-h-[40px] items-center justify-between rounded-lg px-2 py-1.5 text-xs font-bold hover:bg-[var(--card2)]"
                        style={{ color: 'var(--ink)' }}
                      >
                        <span className="line-clamp-2 leading-snug">{u.title}</span>
                        <span className="shrink-0 pl-2" style={{ color: 'var(--muted)' }}>
                          {u.completedCount}/{u.lessons.length}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          )}

          {/* Main Card Flow Column */}
          <main className="order-1 min-w-0 min-[901px]:order-2">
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
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p
                aria-live="polite"
                className="text-[0.85rem] font-bold"
                style={{ color: 'var(--muted)' }}
              >
                Step {step + 1} of {totalSteps} · {currentStep.label} · about 7 minutes total
              </p>
              <button
                type="button"
                onClick={() => setFocusExpanded((f) => !f)}
                className="hidden min-h-[32px] items-center gap-1 rounded-full px-3 py-1 text-xs font-bold min-[901px]:inline-flex"
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--line)',
                  color: 'var(--muted)',
                }}
              >
                {focusExpanded ? (
                  <>
                    <Minimize2 className="h-3 w-3" aria-hidden="true" />
                    <span>Show sidebar</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3 w-3" aria-hidden="true" />
                    <span>Focus width</span>
                  </>
                )}
              </button>
            </div>

            <div ref={cardTopRef} tabIndex={-1} className="mt-[18px] focus:outline-none">
              {currentStep.kind === 'objectives' && (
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

              {currentStep.kind === 'predict' && (
                <PredictCard prompt={predictPrompt} onContinue={goNext} />
              )}

              {currentStep.kind === 'sim' && (
                <SimulationChallengeCard
                  key={currentStep.scenario.id}
                  simType={resolvedSimType}
                  lessonTitle={lesson.title}
                  scenario={currentStep.scenario}
                  scenarioNumber={currentStep.scenarioNumber}
                  onContinue={goNext}
                />
              )}

              {currentStep.kind === 'sim-soon' && (
                <div className="scorr-card space-y-4 text-center">
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
                    style={{ background: 'var(--card2)', color: 'var(--muted)' }}
                  >
                    Simulation coming soon
                  </span>
                  <h2 className="text-xl font-extrabold">Universal Gravitation Simulator</h2>
                  <p className="mx-auto max-w-[52ch] text-sm" style={{ color: 'var(--muted)' }}>
                    Interactive orbit and inverse-square force simulation for {lesson.title} is in development.
                    Continue to the quick checks below.
                  </p>
                  <button type="button" onClick={goNext} className="scorr-btn w-full">
                    Continue to quick checks →
                  </button>
                </div>
              )}

              {currentStep.kind === 'learn-try' && (
                <LearnTryBiteCard
                  key={currentStep.bite.id}
                  lessonId={lesson.id}
                  bite={currentStep.bite}
                  biteNumber={currentStep.biteNumber}
                  totalBites={learnTryBites.length}
                  onMistakeFound={handleMistakeFound}
                  onTryItResult={(biteId, skillLabel, firstTryCorrect) => {
                    setTryItSkills((prev) => ({
                      ...prev,
                      [biteId]: { label: skillLabel, mastered: firstTryCorrect },
                    }))
                  }}
                  onContinue={goNext}
                />
              )}

              {currentStep.kind === 'bite' && (
                <ConceptBiteCard
                  key={`bite-${currentStep.biteIndex}`}
                  markdownChunk={currentStep.markdown}
                  biteIndex={currentStep.biteIndex}
                  totalBites={conceptBites.length}
                  checkProblem={currentStep.checkProblem}
                  onMistakeFound={handleMistakeFound}
                  onContinue={goNext}
                />
              )}

              {currentStep.kind === 'checks' && (
                <QuickChecksCard
                  problems={quickCheckProblems}
                  onXpEarned={handleXpEarned}
                  onProblemAnswered={(entry) => {
                    setSubmittedChecks((prev) =>
                      prev.some((p) => p.problemId === entry.problemId)
                        ? prev
                        : [
                            ...prev,
                            {
                              problemId: entry.problemId,
                              selectedIndex: entry.selectedIndex,
                              revealed: entry.revealed,
                            },
                          ]
                    )
                  }}
                  onMistakeFound={handleMistakeFound}
                  onCompleteChecks={(correct, total) => {
                    setChecksResult({ correct, total })
                    goNext()
                  }}
                />
              )}

              {currentStep.kind === 'checkpoint' && (
                <ConfidenceCheckpointCard
                  lessonId={lesson.id}
                  skills={Object.values(tryItSkills)}
                  checksCorrect={checksResult.correct}
                  checksTotal={checksResult.total}
                  checkpointQuestions={getCheckpointQuestionsForLesson(lesson.ap_topic, subjectSlug)}
                  onMistakeFound={handleMistakeFound}
                  onContinue={goNext}
                />
              )}

              {currentStep.kind === 'frq' && (
                <BossFrqCard
                  question={bossFrq}
                  onXpEarned={handleXpEarned}
                  onGraded={(qId) => setGradedFrqQuestionId(qId)}
                  onContinue={goNext}
                />
              )}

              {currentStep.kind === 'finish' && (
                <FinishCard
                  lessonId={lesson.id}
                  lessonTitle={lesson.title}
                  xpReward={lesson.xp_reward}
                  sessionXp={sessionXp}
                  checksCorrect={checksResult.correct}
                  checksTotal={checksResult.total}
                  submittedChecks={submittedChecks}
                  gradedFrqQuestionId={gradedFrqQuestionId}
                  streakDays={streakDays}
                  weakConcepts={newlyAddedWeak}
                  podcastUrl={lesson.podcast_url}
                  nextLessonHref={nextLessonHref}
                  nextLessonTitle={nextLessonTitle}
                  subjectHref={`/subjects/${subjectSlug}`}
                  subjectTitle={courseStructure.subjectTitle}
                  onOpenDeepDive={() => setDeepDiveOpen(true)}
                />
              )}
            </div>

            {step > 0 && currentStep.kind !== 'finish' && (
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
      <DeepDiveModal
        open={deepDiveOpen}
        onClose={() => setDeepDiveOpen(false)}
        subjectSlug={subjectSlug}
        lessonTitle={lesson.title}
        apTopic={lesson.ap_topic}
        conceptNote={lesson.concept_note}
      />
    </div>
  )
}
