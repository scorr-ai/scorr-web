'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator as CalculatorIcon,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react'
import type {
  ArchetypePairPublic,
  DecoderProblemPublic,
  FrqCheckResponse,
  GuidedStepCheckResponse,
  McqCheckResponse,
} from '@/lib/decoder/types'
import { UNIT3_LEARN_GUIDES } from '@/lib/decoder/unit3-learn-guides'
import { InlineMath } from './inline-math'
import { Unit3Diagram } from './unit3-diagrams'
import { EquationSheetDrawer } from './equation-sheet-drawer'
import { ScientificCalculator } from './scientific-calculator'
import { Unit3LiveDemo } from './unit3-live-demos'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

interface ProblemAttemptState {
  selectedOption: number | null
  struckOptions: number[]
  mcqResult: McqCheckResponse | null
  frqDrafts: Record<string, string>
  frqResult: FrqCheckResponse | null
  decoderOpen: boolean
  decoderMaxStep: number // 1 = clauses, 2 = visual model, 3 = guided steps
  activeClauseId: string | null
  guidedSelected: Record<string, number>
  guidedResults: Record<string, GuidedStepCheckResponse>
  usedDecoderBeforeSolve: boolean
  solvedSolo: boolean
}

function emptyAttemptState(): ProblemAttemptState {
  return {
    selectedOption: null,
    struckOptions: [],
    mcqResult: null,
    frqDrafts: {},
    frqResult: null,
    decoderOpen: false,
    decoderMaxStep: 1,
    activeClauseId: null,
    guidedSelected: {},
    guidedResults: {},
    usedDecoderBeforeSolve: false,
    solvedSolo: false,
  }
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function DecoderWorkbench({
  archetypes,
}: {
  archetypes: ArchetypePairPublic[]
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [activeMode, setActiveMode] = useState<'learn' | 'main' | 'twin'>('learn')
  const [workedStepsShown, setWorkedStepsShown] = useState<Record<string, number>>({})
  const [attempts, setAttempts] = useState<Record<string, ProblemAttemptState>>({})
  const [checking, setChecking] = useState(false)
  const [checkingStepId, setCheckingStepId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Tools: calculator + reference sheet + optional soft timer
  const [calcOpen, setCalcOpen] = useState(false)
  const [eqSheetOpen, setEqSheetOpen] = useState(false)
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(true)
  const [timerHidden, setTimerHidden] = useState(false)

  const decoderPanelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])

  const pair = archetypes[activeIndex]
  const learnGuide = UNIT3_LEARN_GUIDES[pair.id]
  const activeRole: 'main' | 'twin' = activeMode === 'twin' ? 'twin' : 'main'
  const problem: DecoderProblemPublic = activeRole === 'main' ? pair.main : pair.twin
  const state = attempts[problem.id] ?? emptyAttemptState()

  function updateAttempt(
    problemId: string,
    updater: (prev: ProblemAttemptState) => ProblemAttemptState
  ) {
    setAttempts((prev) => ({
      ...prev,
      [problemId]: updater(prev[problemId] ?? emptyAttemptState()),
    }))
  }

  function switchArchetype(idx: number, mode: 'learn' | 'main' | 'twin' = 'learn') {
    setActiveIndex(idx)
    setActiveMode(mode)
    setErrorMsg(null)
  }

  function toggleStrike(optionIndex: number) {
    updateAttempt(problem.id, (prev) => {
      const exists = prev.struckOptions.includes(optionIndex)
      const struckOptions = exists
        ? prev.struckOptions.filter((i) => i !== optionIndex)
        : [...prev.struckOptions, optionIndex]
      const selectedOption =
        !exists && prev.selectedOption === optionIndex ? null : prev.selectedOption
      return { ...prev, struckOptions, selectedOption }
    })
  }

  function openDecoder(clauseId?: string) {
    updateAttempt(problem.id, (prev) => {
      const alreadySolved = Boolean(prev.mcqResult || prev.frqResult)
      return {
        ...prev,
        decoderOpen: true,
        activeClauseId: clauseId ?? prev.activeClauseId ?? problem.clauses[0]?.id ?? null,
        usedDecoderBeforeSolve: alreadySolved ? prev.usedDecoderBeforeSolve : true,
      }
    })
    // Scroll decoder into view on mobile/narrow viewports
    window.setTimeout(() => {
      if (window.innerWidth < 1120) {
        decoderPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 60)
  }

  async function handleCheckMcq(reveal = false) {
    if (!reveal && state.selectedOption === null) return
    setChecking(true)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/decode-preview/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          reveal
            ? { kind: 'mcq', problemId: problem.id, reveal: true }
            : { kind: 'mcq', problemId: problem.id, selectedIndex: state.selectedOption }
        ),
      })
      const data = (await res.json()) as McqCheckResponse & { error?: string }
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Could not check answer. Please try again.')
        return
      }
      updateAttempt(problem.id, (prev) => ({
        ...prev,
        mcqResult: data,
        solvedSolo: !reveal && data.correct && !prev.usedDecoderBeforeSolve,
      }))
    } catch {
      setErrorMsg('Network error while checking answer. Please try again.')
    } finally {
      setChecking(false)
    }
  }

  async function handleCheckGuidedStep(stepId: string, reveal = false) {
    const selected = state.guidedSelected[stepId]
    if (!reveal && selected === undefined) return
    setCheckingStepId(stepId)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/decode-preview/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          reveal
            ? { kind: 'guided-step', problemId: problem.id, stepId, reveal: true }
            : { kind: 'guided-step', problemId: problem.id, stepId, selectedIndex: selected }
        ),
      })
      const data = (await res.json()) as GuidedStepCheckResponse & { error?: string }
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Could not check guided step.')
        return
      }
      updateAttempt(problem.id, (prev) => ({
        ...prev,
        guidedResults: { ...prev.guidedResults, [stepId]: data },
      }))
    } catch {
      setErrorMsg('Network error while checking step.')
    } finally {
      setCheckingStepId(null)
    }
  }

  async function handleCheckFrq(reveal = false) {
    setChecking(true)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/decode-preview/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          reveal
            ? { kind: 'frq', problemId: problem.id, reveal: true }
            : { kind: 'frq', problemId: problem.id, parts: state.frqDrafts }
        ),
      })
      const data = (await res.json()) as FrqCheckResponse & { error?: string }
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Could not grade FRQ response.')
        return
      }
      updateAttempt(problem.id, (prev) => ({
        ...prev,
        frqResult: data,
        solvedSolo:
          !reveal &&
          !prev.usedDecoderBeforeSolve &&
          data.mode === 'ai-graded' &&
          data.totalScore !== null &&
          data.totalScore >= Math.ceil(data.maxScore * 0.75),
      }))
    } catch {
      setErrorMsg('Network error while checking FRQ.')
    } finally {
      setChecking(false)
    }
  }

  function resetCurrentProblem() {
    setAttempts((prev) => ({
      ...prev,
      [problem.id]: emptyAttemptState(),
    }))
    setErrorMsg(null)
  }

  // Honest session counts (no fake XP / no invented AP score)
  const sessionStats = useMemo(() => {
    let mainsExplored = 0
    let twinsCompleted = 0
    let twinsSolo = 0
    for (const a of archetypes) {
      const m = attempts[a.main.id]
      if (m && (m.mcqResult || m.frqResult || m.decoderOpen)) {
        mainsExplored += 1
      }
      const t = attempts[a.twin.id]
      if (t && (t.mcqResult || t.frqResult)) {
        twinsCompleted += 1
        if (t.solvedSolo) twinsSolo += 1
      }
    }
    return { mainsExplored, twinsCompleted, twinsSolo }
  }, [archetypes, attempts])

  const mainDone = Boolean(
    attempts[pair.main.id]?.mcqResult ||
      attempts[pair.main.id]?.frqResult ||
      attempts[pair.main.id]?.decoderOpen
  )

  const highlightPhrasesActive = state.decoderOpen

  const isSplitFrq = problem.kind === 'frq' && !state.decoderOpen

  return (
    <div className="min-h-screen pb-14">
      {/* ── Top Exam-Grade Bar ──────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          background: 'color-mix(in srgb, var(--card) 92%, transparent)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-[var(--shell-max)] flex-wrap items-center justify-between gap-3 px-4 py-3 min-[900px]:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/subjects/ap-physics-1"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition-colors"
              style={{
                background: 'var(--card2)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Physics 1</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="text-[1.1rem] font-black tracking-tight" style={{ color: 'var(--ink)' }}>
                Scorr
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[0.72rem] font-extrabold uppercase tracking-wider"
                style={{
                  background: 'var(--violet-soft)',
                  color: 'var(--violet)',
                }}
              >
                Word-Problem Decoder · Phase 0
              </span>
            </div>
          </div>

          {/* Right tools: Soft Timer + Equation Sheet */}
          <div className="flex items-center gap-2">
            <div
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-sm font-bold"
              style={{
                background: 'var(--card2)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            >
              <Clock className="h-4 w-4" style={{ color: 'var(--muted)' }} />
              {!timerHidden ? (
                <span className="scorr-mono min-w-[46px] text-center text-[0.9rem]">
                  {formatTimer(timerSeconds)}
                </span>
              ) : (
                <span className="text-xs" style={{ color: 'var(--muted)' }}>
                  Hidden
                </span>
              )}
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                style={{ color: 'var(--muted)' }}
                aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
                title={timerRunning ? 'Pause timer' : 'Resume timer'}
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setTimerHidden((h) => !h)}
                className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                style={{ color: 'var(--muted)' }}
                aria-label={timerHidden ? 'Show timer' : 'Hide timer'}
                title={timerHidden ? 'Show timer' : 'Hide timer'}
              >
                {timerHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCalcOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-sm font-bold transition-colors"
              style={{
                background: 'var(--violet-soft)',
                borderColor: 'color-mix(in srgb, var(--violet) 40%, var(--line))',
                color: 'var(--violet)',
              }}
            >
              <CalculatorIcon className="h-4 w-4" />
              <span>Calculator</span>
            </button>

            <button
              type="button"
              onClick={() => setEqSheetOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-sm font-bold transition-colors"
              style={{
                background: 'var(--mint)',
                borderColor: 'color-mix(in srgb, var(--teal) 40%, var(--line))',
                color: 'var(--teal)',
              }}
            >
              <BookOpen className="h-4 w-4" />
              <span>Equation Sheet</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[var(--shell-max)] px-4 pt-5 min-[900px]:px-6">
        {/* ── Unit Strip (Unit 1 & 2 intentionally blank; Unit 3 live) ───── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex min-h-[38px] items-center rounded-full border px-3.5 text-xs font-bold opacity-60"
              style={{
                background: 'var(--card2)',
                borderColor: 'var(--line)',
                color: 'var(--muted)',
              }}
              title="Unit 1 archetypes will be added after Unit 3 validation"
            >
              Unit 1 · Kinematics (Coming next)
            </span>
            <span
              className="inline-flex min-h-[38px] items-center rounded-full border px-3.5 text-xs font-bold opacity-60"
              style={{
                background: 'var(--card2)',
                borderColor: 'var(--line)',
                color: 'var(--muted)',
              }}
              title="Unit 2 archetypes will be added after Unit 3 validation"
            >
              Unit 2 · Dynamics (Coming next)
            </span>
            <span
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full border px-4 text-xs font-extrabold"
              style={{
                background: 'var(--mint)',
                borderColor: 'var(--teal)',
                color: 'var(--teal)',
              }}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Unit 3 · Work, Energy &amp; Power (5 Hard Archetypes + 5 Twins)</span>
            </span>
          </div>

          <div
            className="text-xs font-bold"
            style={{ color: 'var(--muted)' }}
          >
            Explored: <span className="scorr-mono" style={{ color: 'var(--ink)' }}>{sessionStats.mainsExplored}/{archetypes.length}</span>
            {' · '}
            Twins solved solo:{' '}
            <span className="scorr-mono" style={{ color: 'var(--green)' }}>
              {sessionStats.twinsSolo}/{archetypes.length}
            </span>
          </div>
        </div>

        {/* ── 5-Archetype Direct Selector (No Forced Slide Sequence) ─────── */}
        <nav
          aria-label="Unit 3 archetypes"
          className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5"
        >
          {archetypes.map((a, idx) => {
            const isActive = idx === activeIndex
            const mState = attempts[a.main.id]
            const tState = attempts[a.twin.id]
            const mainSolved =
              Boolean(mState?.mcqResult?.correct) ||
              (mState?.frqResult?.mode === 'ai-graded' && (mState.frqResult.totalScore ?? 0) > 0)
            const twinSolved =
              Boolean(tState?.mcqResult?.correct) ||
              (tState?.frqResult?.mode === 'ai-graded' && (tState.frqResult.totalScore ?? 0) > 0)

            return (
              <button
                key={a.id}
                type="button"
                onClick={() => switchArchetype(idx, activeMode === 'learn' ? 'learn' : 'main')}
                className="flex min-h-[64px] flex-col items-start justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all"
                style={{
                  background: isActive ? 'var(--card)' : 'var(--card2)',
                  borderColor: isActive ? 'var(--teal)' : 'var(--line)',
                  boxShadow: isActive ? '0 0 0 1px var(--teal)' : 'none',
                }}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className="scorr-mono text-[0.72rem] font-extrabold uppercase tracking-wider"
                    style={{ color: isActive ? 'var(--teal)' : 'var(--muted)' }}
                  >
                    #{a.number} · {a.main.kind === 'frq' ? 'FRQ' : 'MCQ'}
                  </span>
                  <div className="flex items-center gap-1">
                    {mainSolved && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[0.65rem] font-extrabold"
                        style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                      >
                        Main ✓
                      </span>
                    )}
                    {twinSolved && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[0.65rem] font-extrabold"
                        style={{ background: 'var(--green-soft)', color: 'var(--green)' }}
                      >
                        Twin ✓
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className="mt-1 line-clamp-1 text-[0.86rem] font-extrabold"
                  style={{ color: 'var(--ink)' }}
                >
                  {a.shortTitle}
                </span>
              </button>
            )
          })}
        </nav>

        {/* ── 3-STAGE PROGRESS BAR FOR ACTIVE ARCHETYPE ─────────────────── */}
        <div
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-2"
          style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
          role="tablist"
          aria-label="Study mode for this archetype"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'learn'}
              onClick={() => setActiveMode('learn')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-extrabold transition-colors"
              style={{
                background: activeMode === 'learn' ? 'var(--teal)' : 'transparent',
                color: activeMode === 'learn' ? '#ffffff' : 'var(--muted)',
              }}
            >
              <GraduationCap className="h-4 w-4" />
              <span>1. Learn Concept + Live Demo</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'main'}
              onClick={() => setActiveMode('main')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-extrabold transition-colors"
              style={{
                background: activeMode === 'main' ? 'var(--teal)' : 'transparent',
                color: activeMode === 'main' ? '#ffffff' : 'var(--muted)',
              }}
            >
              <Sparkles className="h-4 w-4" />
              <span>2. Hard Problem (+ Decoder)</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'twin'}
              onClick={() => setActiveMode('twin')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-extrabold transition-colors"
              style={{
                background: activeMode === 'twin' ? 'var(--violet)' : 'transparent',
                color: activeMode === 'twin' ? '#ffffff' : 'var(--muted)',
              }}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>3. Hand-Checked Twin (Solo)</span>
            </button>
          </div>

          <span className="hidden px-2 text-xs font-semibold lg:inline" style={{ color: 'var(--muted)' }}>
            New to this topic? Start at 1. Already watched Flipping Physics? Jump to 2.
          </span>
        </div>

        {/* ── MODE 1: LEARN CONCEPT + LIVE INTERACTIVE DEMO + WORKED EXAMPLE ── */}
        {activeMode === 'learn' && learnGuide && (
          <section className="mt-5 grid grid-cols-1 gap-5 min-[1060px]:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            {/* Left column: 0→100 Concept Guide + Key Equations + AP Trap */}
            <div className="scorr-card flex flex-col gap-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-extrabold"
                    style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                  >
                    Learn First · Archetype #{pair.number}
                  </span>
                  <span className="scorr-chip">{pair.apTopic}</span>
                </div>
                <h1 className="mt-2.5 text-[1.35rem] font-black tracking-tight" style={{ color: 'var(--ink)' }}>
                  <InlineMath text={learnGuide.headline} />
                </h1>
              </div>

              <div className="space-y-3">
                <p className="scorr-eyebrow">The Core Physics Idea (Zero to Exam-Ready)</p>
                <ul className="space-y-2.5 text-[0.98rem] leading-[1.68]" style={{ color: 'var(--ink)' }}>
                  {learnGuide.coreConcept.map((line, idx) => (
                    <li
                      key={idx}
                      className="rounded-2xl border px-4 py-3"
                      style={{ background: 'var(--card2)', borderColor: 'var(--line)' }}
                    >
                      <InlineMath text={line} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <p className="scorr-eyebrow">Equations That Actually Matter Here</p>
                <div className="space-y-2">
                  {learnGuide.keyEquations.map((eq, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border px-4 py-3"
                      style={{ background: 'var(--card)', borderColor: 'var(--teal)' }}
                    >
                      <div className="text-[1.02rem] font-bold" style={{ color: 'var(--ink)' }}>
                        <InlineMath text={eq.formula} />
                      </div>
                      <div className="mt-1 text-xs font-medium" style={{ color: 'var(--muted)' }}>
                        <InlineMath text={eq.meaning} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="flex items-start gap-3 rounded-2xl border p-4"
                style={{
                  background: 'var(--amber-soft)',
                  borderColor: 'color-mix(in srgb, var(--amber) 45%, var(--line))',
                }}
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--amber)' }} />
                <p className="text-sm font-semibold leading-relaxed" style={{ color: 'var(--ink)' }}>
                  <InlineMath text={learnGuide.apTrapWarning} />
                </p>
              </div>
            </div>

            {/* Right column: Interactive Live Demo + Step-by-Step Worked Example */}
            <div className="flex flex-col gap-5">
              {/* Interactive Live Physics Demo */}
              <div className="scorr-card space-y-3.5">
                <div className="flex items-center gap-2">
                  <Sliders className="h-5 w-5" style={{ color: 'var(--teal)' }} />
                  <div>
                    <p className="scorr-eyebrow">Live Interactive Demo</p>
                    <h2 className="text-[1.06rem] font-extrabold" style={{ color: 'var(--ink)' }}>
                      <InlineMath text={learnGuide.demoTitle} />
                    </h2>
                  </div>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                  <InlineMath text={learnGuide.demoInstruction} />
                </p>
                <div
                  className="rounded-2xl border p-4"
                  style={{ background: 'var(--card2)', borderColor: 'var(--line)' }}
                >
                  <Unit3LiveDemo archetypeId={pair.id} />
                </div>
              </div>

              {/* Step-by-Step Worked Example */}
              <div className="scorr-card space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="scorr-eyebrow">Worked Example (See How Setup Works First)</p>
                    <h2 className="text-[1.05rem] font-extrabold" style={{ color: 'var(--ink)' }}>
                      {learnGuide.workedExampleTitle}
                    </h2>
                  </div>
                  {(workedStepsShown[pair.id] ?? 0) < learnGuide.workedExampleSteps.length && (
                    <button
                      type="button"
                      onClick={() =>
                        setWorkedStepsShown((prev) => ({
                          ...prev,
                          [pair.id]: learnGuide.workedExampleSteps.length,
                        }))
                      }
                      className="min-h-[36px] rounded-xl border px-3 text-xs font-bold"
                      style={{
                        background: 'var(--card2)',
                        borderColor: 'var(--line)',
                        color: 'var(--ink)',
                      }}
                    >
                      Show all steps
                    </button>
                  )}
                </div>

                <p
                  className="rounded-2xl border p-3.5 text-sm leading-relaxed"
                  style={{ background: 'var(--card2)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                >
                  <InlineMath text={learnGuide.workedExamplePrompt} />
                </p>

                <div className="space-y-2">
                  {learnGuide.workedExampleSteps
                    .slice(0, workedStepsShown[pair.id] ?? 0)
                    .map((step, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border px-4 py-3 text-sm leading-relaxed"
                        style={{
                          background: 'var(--mint)',
                          borderColor: 'color-mix(in srgb, var(--teal) 40%, var(--line))',
                          color: 'var(--ink)',
                        }}
                      >
                        <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--teal)' }}>
                          <InlineMath text={step.label} />
                        </div>
                        <div className="mt-1">
                          <InlineMath text={step.content} />
                        </div>
                      </div>
                    ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {(workedStepsShown[pair.id] ?? 0) < learnGuide.workedExampleSteps.length ? (
                    <button
                      type="button"
                      onClick={() =>
                        setWorkedStepsShown((prev) => ({
                          ...prev,
                          [pair.id]: (prev[pair.id] ?? 0) + 1,
                        }))
                      }
                      className="scorr-btn scorr-btn-ghost text-sm"
                    >
                      <span>
                        Reveal Step {(workedStepsShown[pair.id] ?? 0) + 1} of{' '}
                        {learnGuide.workedExampleSteps.length}
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <span className="text-xs font-extrabold" style={{ color: 'var(--green)' }}>
                      Worked example complete ✓
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveMode('main')}
                    className="scorr-btn"
                  >
                    <span>Ready — Try Hard Problem #{pair.number}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── MODE 2 & 3: HARD PROBLEM / HAND-CHECKED TWIN + DECODER DRAWER ── */}
        {activeMode !== 'learn' && (
        <div
          className={`mt-5 grid grid-cols-1 gap-5 ${
            state.decoderOpen ? 'min-[1120px]:grid-cols-[minmax(0,1fr)_430px]' : ''
          }`}
        >
          {/* LEFT / MAIN PROBLEM CARD */}
          <section className="scorr-card flex flex-col gap-5">
            {/* Problem header + Main/Twin toggle */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--line)' }}>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-extrabold"
                    style={{
                      background: activeRole === 'twin' ? 'var(--violet-soft)' : 'var(--mint)',
                      color: activeRole === 'twin' ? 'var(--violet)' : 'var(--teal)',
                    }}
                  >
                    {activeRole === 'twin'
                      ? `Hand-Checked Twin · #${pair.number}`
                      : `Archetype ${pair.number} of ${archetypes.length}`}
                  </span>
                  <span className="scorr-chip">{problem.apTopic}</span>
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-bold"
                    style={{
                      background: 'var(--amber-soft)',
                      color: 'var(--amber)',
                    }}
                  >
                    {problem.rigorLabel}
                  </span>
                </div>
                <h1 className="mt-2.5 text-[1.35rem] font-black tracking-tight" style={{ color: 'var(--ink)' }}>
                  {problem.title}
                </h1>
              </div>

              {/* Clean Main ↔ Twin switcher */}
              <div
                className="inline-flex rounded-xl border p-1"
                style={{ background: 'var(--card2)', borderColor: 'var(--line)' }}
              >
                <button
                  type="button"
                  onClick={() => switchArchetype(activeIndex, 'main')}
                  className="min-h-[38px] rounded-lg px-3.5 text-xs font-extrabold transition-colors"
                  style={{
                    background: activeRole === 'main' ? 'var(--card)' : 'transparent',
                    color: activeRole === 'main' ? 'var(--ink)' : 'var(--muted)',
                    boxShadow: activeRole === 'main' ? '0 1px 4px rgba(0,0,0,0.12)' : 'none',
                  }}
                >
                  Main Problem
                </button>
                <button
                  type="button"
                  onClick={() => switchArchetype(activeIndex, 'twin')}
                  className="min-h-[38px] rounded-lg px-3.5 text-xs font-extrabold transition-colors"
                  style={{
                    background: activeRole === 'twin' ? 'var(--violet)' : 'transparent',
                    color: activeRole === 'twin' ? '#ffffff' : 'var(--muted)',
                  }}
                >
                  Hand-Checked Twin
                </button>
              </div>
            </div>

            {/* Twin solo framing banner */}
            {activeRole === 'twin' && (
              <div
                className="rounded-2xl border px-4 py-3 text-sm"
                style={{
                  background: 'var(--violet-soft)',
                  borderColor: 'color-mix(in srgb, var(--violet) 35%, var(--line))',
                  color: 'var(--ink)',
                }}
              >
                <span className="font-extrabold" style={{ color: 'var(--violet)' }}>
                  Solo Transfer Test:{' '}
                </span>
                <InlineMath text={pair.twinTwistSummary} />
              </div>
            )}

            {/* Split-screen wrapper when FRQ and decoder closed */}
            <div className={isSplitFrq ? 'grid grid-cols-1 gap-6 min-[1000px]:grid-cols-2' : 'flex flex-col gap-5'}>
              {/* Diagram + Highlightable Prompt Column */}
              <div className="flex flex-col gap-4">
                <div
                  className="rounded-2xl border p-4"
                  style={{ background: 'var(--card2)', borderColor: 'var(--line)' }}
                >
                  <Unit3Diagram diagramId={problem.diagramId} />
                  <p className="mt-2 text-center text-xs font-medium" style={{ color: 'var(--muted)' }}>
                    {problem.diagramCaption}
                  </p>
                </div>

                {/* Word Problem with Live Interactive Phrase Highlights */}
                <div
                  className="max-w-[74ch] text-[1.03rem] leading-[1.75]"
                  style={{ color: 'var(--ink)' }}
                >
                  {problem.promptSegments.map((seg, i) => {
                    if (!seg.clauseId) {
                      return <InlineMath key={i} text={seg.text} />
                    }
                    const isFocused = state.activeClauseId === seg.clauseId && highlightPhrasesActive
                    const isHighlighted = highlightPhrasesActive
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => openDecoder(seg.clauseId)}
                        className="inline rounded-md px-1 py-0.5 text-left font-medium transition-all"
                        style={
                          isHighlighted
                            ? {
                                background: isFocused
                                  ? 'rgba(250, 204, 21, 0.48)'
                                  : 'rgba(250, 204, 21, 0.24)',
                                boxShadow: isFocused ? '0 0 0 2px var(--amber)' : 'none',
                                color: 'var(--ink)',
                              }
                            : {
                                background: 'transparent',
                                color: 'var(--ink)',
                                padding: 0,
                              }
                        }
                        title="Click to decode this physics phrase"
                      >
                        <InlineMath text={seg.text} />
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* INTERACTIVE ANSWER COLUMN (MCQ OR FRQ) */}
              <div className="flex flex-col gap-4">
                {/* ── MCQ OPTIONS WITH BLUEBOOK STRIKETHROUGH ────────────── */}
                {problem.kind === 'mcq' && problem.options && (
                  <div className="space-y-2.5" role="radiogroup" aria-label="Answer choices">
                    {problem.options.map((opt, idx) => {
                      const letter = OPTION_LETTERS[idx] ?? String(idx + 1)
                      const isSelected = state.selectedOption === idx
                      const isStruck = state.struckOptions.includes(idx)
                      const result = state.mcqResult
                      const isCorrectOption = result?.correctIndex === idx
                      const isWrongSelected =
                        result && !result.revealed && isSelected && !isCorrectOption

                      let borderColor = 'var(--line)'
                      let bgColor = 'var(--card)'
                      if (result) {
                        if (isCorrectOption) {
                          borderColor = 'var(--green)'
                          bgColor = 'var(--green-soft)'
                        } else if (isWrongSelected) {
                          borderColor = 'var(--coral)'
                          bgColor = 'var(--coral-soft)'
                        }
                      } else if (isSelected) {
                        borderColor = 'var(--teal)'
                        bgColor = 'var(--mint)'
                      }

                      return (
                        <div key={idx} className="flex items-stretch gap-2">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={Boolean(result)}
                            onClick={() => {
                              if (isStruck) return
                              updateAttempt(problem.id, (prev) => ({
                                ...prev,
                                selectedOption: idx,
                              }))
                            }}
                            className={`flex min-h-[54px] flex-1 items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-all ${
                              isStruck && !result ? 'opacity-50' : ''
                            }`}
                            style={{
                              background: bgColor,
                              borderColor,
                              cursor: result ? 'default' : isStruck ? 'not-allowed' : 'pointer',
                            }}
                          >
                            <span
                              className="scorr-mono flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-extrabold"
                              style={{
                                background:
                                  result && isCorrectOption
                                    ? 'var(--green)'
                                    : isWrongSelected
                                      ? 'var(--coral)'
                                      : isSelected
                                        ? 'var(--teal)'
                                        : 'var(--card2)',
                                borderColor:
                                  result && isCorrectOption
                                    ? 'var(--green)'
                                    : isWrongSelected
                                      ? 'var(--coral)'
                                      : isSelected
                                        ? 'var(--teal)'
                                        : 'var(--line)',
                                color:
                                  (result && (isCorrectOption || isWrongSelected)) || isSelected
                                    ? '#ffffff'
                                    : 'var(--ink)',
                              }}
                            >
                              {letter}
                            </span>
                            <span
                              className={`text-[0.96rem] leading-snug ${
                                isStruck && !result ? 'line-through' : ''
                              }`}
                              style={{ color: 'var(--ink)' }}
                            >
                              <InlineMath text={opt} />
                            </span>
                          </button>

                          {/* Bluebook Strikethrough toggle */}
                          {!result && (
                            <button
                              type="button"
                              onClick={() => toggleStrike(idx)}
                              className="flex min-h-[54px] min-w-[54px] shrink-0 items-center justify-center rounded-2xl border px-2 text-xs font-extrabold transition-colors"
                              style={{
                                background: isStruck ? 'var(--card2)' : 'transparent',
                                borderColor: 'var(--line)',
                                color: isStruck ? 'var(--teal)' : 'var(--muted)',
                              }}
                              aria-label={
                                isStruck
                                  ? `Restore choice ${letter}`
                                  : `Cross out choice ${letter}`
                              }
                              title={isStruck ? 'Undo strikethrough' : 'Cross out choice'}
                            >
                              {isStruck ? (
                                <span className="underline">Undo</span>
                              ) : (
                                <span className="scorr-mono line-through">{letter}</span>
                              )}
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* ── SPLIT-SCREEN FRQ PARTS (a), (b), (c) ──────────────── */}
                {problem.kind === 'frq' && problem.frqParts && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="scorr-eyebrow">Respond to each part separately</p>
                      <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                        AP Physics 1 QQT Format
                      </span>
                    </div>
                    {problem.frqParts.map((part) => {
                      const val = state.frqDrafts[part.id] ?? ''
                      return (
                        <div
                          key={part.id}
                          className="rounded-2xl border p-4"
                          style={{ background: 'var(--card2)', borderColor: 'var(--line)' }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={`frq-${problem.id}-${part.id}`}
                              className="text-sm font-extrabold"
                              style={{ color: 'var(--ink)' }}
                            >
                              {part.label}
                            </label>
                            <span
                              className="scorr-mono rounded-full px-2.5 py-0.5 text-xs font-bold"
                              style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                            >
                              {part.points} pts
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                            <InlineMath text={part.prompt} />
                          </p>
                          <textarea
                            id={`frq-${problem.id}-${part.id}`}
                            rows={3}
                            value={val}
                            onChange={(e) => {
                              const next = e.target.value
                              updateAttempt(problem.id, (prev) => ({
                                ...prev,
                                frqDrafts: { ...prev.frqDrafts, [part.id]: next },
                              }))
                            }}
                            placeholder={part.placeholder}
                            className="mt-2.5 w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
                            style={{
                              background: 'var(--card)',
                              borderColor: 'var(--line)',
                              color: 'var(--ink)',
                            }}
                          />
                        </div>
                      )
                    })}
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-2xl border px-4 py-3 text-sm font-semibold"
                    style={{
                      background: 'var(--coral-soft)',
                      borderColor: 'var(--coral)',
                      color: 'var(--coral)',
                    }}
                  >
                    {errorMsg}
                  </div>
                )}

                {/* ── ACTION BAR (Never Traps a Stuck Student) ──────────── */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {problem.kind === 'mcq' && !state.mcqResult && (
                    <>
                      <button
                        type="button"
                        disabled={state.selectedOption === null || checking}
                        onClick={() => handleCheckMcq(false)}
                        className="scorr-btn"
                      >
                        {checking ? 'Checking…' : 'Check Answer'}
                      </button>

                      <button
                        type="button"
                        onClick={() => openDecoder()}
                        className="scorr-btn scorr-btn-violet"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>
                          {state.decoderOpen ? 'Decoder Open' : 'I’m Stuck — Decode This Problem'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={checking}
                        onClick={() => handleCheckMcq(true)}
                        className="scorr-btn scorr-btn-ghost text-sm"
                      >
                        <HelpCircle className="h-4 w-4" />
                        <span>Show Answer</span>
                      </button>
                    </>
                  )}

                  {problem.kind === 'frq' && (
                    <>
                      <button
                        type="button"
                        disabled={checking}
                        onClick={() => handleCheckFrq(false)}
                        className="scorr-btn"
                      >
                        {checking ? 'Grading against rubric…' : 'Grade Against AP Rubric'}
                      </button>

                      <button
                        type="button"
                        onClick={() => openDecoder()}
                        className="scorr-btn scorr-btn-violet"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>
                          {state.decoderOpen ? 'Decoder Open' : 'I’m Stuck — Decode This Problem'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={checking}
                        onClick={() => handleCheckFrq(true)}
                        className="scorr-btn scorr-btn-ghost text-sm"
                      >
                        <HelpCircle className="h-4 w-4" />
                        <span>Reveal Rubric &amp; Solution</span>
                      </button>
                    </>
                  )}

                  {(state.mcqResult || state.frqResult) && (
                    <button
                      type="button"
                      onClick={resetCurrentProblem}
                      className="scorr-btn scorr-btn-ghost text-sm"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Try Again</span>
                    </button>
                  )}
                </div>

                {/* ── MCQ RESULTS + FULL DISTRACTOR BREAKDOWN ──────────── */}
                {state.mcqResult && (
                  <div
                    role="status"
                    className="space-y-4 rounded-2xl border p-5"
                    style={{
                      background: 'var(--card2)',
                      borderColor: state.mcqResult.correct ? 'var(--green)' : 'var(--line)',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      {state.mcqResult.correct ? (
                        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" style={{ color: 'var(--green)' }} />
                      ) : (
                        <XCircle className="mt-0.5 h-6 w-6 shrink-0" style={{ color: 'var(--coral)' }} />
                      )}
                      <div>
                        <p className="text-base font-extrabold" style={{ color: 'var(--ink)' }}>
                          {state.mcqResult.revealed
                            ? `Answer revealed: Choice ${OPTION_LETTERS[state.mcqResult.correctIndex]}`
                            : state.mcqResult.correct
                              ? state.solvedSolo
                                ? `Correct on your own! Choice ${OPTION_LETTERS[state.mcqResult.correctIndex]}`
                                : `Correct after decoding! Choice ${OPTION_LETTERS[state.mcqResult.correctIndex]}`
                              : `Not quite — correct answer is Choice ${OPTION_LETTERS[state.mcqResult.correctIndex]}`}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                          <InlineMath text={state.mcqResult.coreTakeaway} />
                        </p>
                      </div>
                    </div>

                    {/* Rule out every choice (OnePrep-grade distractor breakdown) */}
                    <div className="space-y-2 border-t pt-3.5" style={{ borderColor: 'var(--line)' }}>
                      <p className="scorr-eyebrow">Why every choice works — or fails</p>
                      {state.mcqResult.distractors.map((d) => (
                        <div
                          key={d.label}
                          className="rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
                          style={{
                            background: d.isCorrect ? 'var(--green-soft)' : 'var(--card)',
                            borderColor: d.isCorrect ? 'var(--green)' : 'var(--line)',
                            color: 'var(--ink)',
                          }}
                        >
                          <span
                            className="scorr-mono mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold"
                            style={{
                              background: d.isCorrect ? 'var(--green)' : 'var(--coral-soft)',
                              color: d.isCorrect ? '#ffffff' : 'var(--coral)',
                            }}
                          >
                            {d.label}
                          </span>
                          <InlineMath text={d.explanation} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── FRQ RUBRIC RESULTS & MODEL SOLUTIONS ─────────────── */}
                {state.frqResult && (
                  <div
                    role="status"
                    className="space-y-4 rounded-2xl border p-5"
                    style={{ background: 'var(--card2)', borderColor: 'var(--teal)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="scorr-eyebrow">
                          {state.frqResult.mode === 'ai-graded'
                            ? 'AP Rubric Grade'
                            : 'Rubric & Model Solution'}
                        </p>
                        <p className="mt-1 text-sm" style={{ color: 'var(--ink)' }}>
                          {state.frqResult.overallFeedback}
                        </p>
                      </div>
                      {state.frqResult.totalScore !== null && (
                        <span
                          className="scorr-mono rounded-2xl px-4 py-2 text-lg font-black"
                          style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                        >
                          {state.frqResult.totalScore} / {state.frqResult.maxScore} pts
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {state.frqResult.points.map((pt, i) => (
                        <div
                          key={i}
                          className="rounded-xl border px-3.5 py-2.5 text-sm"
                          style={{
                            background:
                              pt.earned === true
                                ? 'var(--green-soft)'
                                : pt.earned === false
                                  ? 'var(--coral-soft)'
                                  : 'var(--card)',
                            borderColor:
                              pt.earned === true
                                ? 'var(--green)'
                                : pt.earned === false
                                  ? 'var(--coral)'
                                  : 'var(--line)',
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="scorr-mono text-xs font-extrabold uppercase" style={{ color: 'var(--teal)' }}>
                              Part ({pt.part}) · {pt.points} pt
                            </span>
                            <span
                              className="text-xs font-extrabold"
                              style={{
                                color:
                                  pt.earned === true
                                    ? 'var(--green)'
                                    : pt.earned === false
                                      ? 'var(--coral)'
                                      : 'var(--muted)',
                              }}
                            >
                              {pt.earned === true
                                ? 'Earned ✓'
                                : pt.earned === false
                                  ? 'Missed ✗'
                                  : 'Check yourself'}
                            </span>
                          </div>
                          <p className="mt-1 font-semibold" style={{ color: 'var(--ink)' }}>
                            <InlineMath text={pt.criterion} />
                          </p>
                          <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                            {pt.feedback}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2.5 border-t pt-3.5" style={{ borderColor: 'var(--line)' }}>
                      <p className="scorr-eyebrow">Full Model Solution</p>
                      {state.frqResult.modelSolutions.map((ms) => (
                        <div
                          key={ms.part}
                          className="rounded-xl border px-4 py-3 text-sm leading-relaxed"
                          style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                        >
                          <div className="mb-1 text-xs font-extrabold uppercase" style={{ color: 'var(--violet)' }}>
                            {ms.part}
                          </div>
                          <InlineMath text={ms.solution} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── IMMEDIATE TWIN UNLOCK CTA ────────────────────────── */}
                {activeRole === 'main' && mainDone && (
                  <div
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4"
                    style={{
                      background: 'linear-gradient(135deg, var(--violet-soft), var(--mint))',
                      borderColor: 'var(--violet)',
                    }}
                  >
                    <div className="max-w-[54ch]">
                      <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--violet)' }}>
                        Prove You Really Own This Pattern
                      </p>
                      <p className="mt-1 text-sm font-bold" style={{ color: 'var(--ink)' }}>
                        <InlineMath text={pair.twinTwistSummary} />
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchArchetype(activeIndex, 'twin')}
                      className="scorr-btn scorr-btn-violet shrink-0"
                    >
                      <span>Try Hand-Checked Twin</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Next archetype CTA after Twin */}
                {activeRole === 'twin' && (state.mcqResult || state.frqResult) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                    <button
                      type="button"
                      onClick={() => switchArchetype(activeIndex, 'main')}
                      className="scorr-btn scorr-btn-ghost text-sm"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Review Main Archetype</span>
                    </button>

                    {activeIndex < archetypes.length - 1 && (
                      <button
                        type="button"
                        onClick={() => switchArchetype(activeIndex + 1, 'learn')}
                        className="scorr-btn"
                      >
                        <span>Next Archetype (#{archetypes[activeIndex + 1].number})</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ── RIGHT PINNABLE WORD-PROBLEM DECODER DRAWER ──────────────── */}
          {state.decoderOpen && (
            <aside
              ref={decoderPanelRef}
              aria-label="Word-Problem Decoder"
              className="scorr-card flex flex-col gap-5 self-start min-[1120px]:sticky min-[1120px]:top-[78px] min-[1120px]:max-h-[calc(100vh-96px)] min-[1120px]:overflow-y-auto"
              style={{ borderColor: 'var(--violet)' }}
            >
              <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--line)' }}>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" style={{ color: 'var(--violet)' }} />
                  <div>
                    <h2 className="text-[1rem] font-extrabold" style={{ color: 'var(--ink)' }}>
                      Word-Problem Decoder
                    </h2>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>
                      Decode phrases → visualize → set up
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {state.decoderMaxStep < 3 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateAttempt(problem.id, (prev) => ({
                          ...prev,
                          decoderMaxStep: 3,
                        }))
                      }
                      className="min-h-[36px] rounded-xl border px-2.5 text-xs font-bold"
                      style={{
                        background: 'var(--card2)',
                        borderColor: 'var(--line)',
                        color: 'var(--ink)',
                      }}
                    >
                      Show all
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      updateAttempt(problem.id, (prev) => ({
                        ...prev,
                        decoderOpen: false,
                      }))
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-xl border"
                    style={{
                      background: 'var(--card2)',
                      borderColor: 'var(--line)',
                      color: 'var(--ink)',
                    }}
                    aria-label="Close decoder"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* STAGE 1: PHRASE-BY-PHRASE CLAUSE DECODER */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="scorr-mono flex h-6 w-6 items-center justify-center rounded-full text-xs font-black"
                    style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}
                  >
                    1
                  </span>
                  <h3 className="text-sm font-extrabold" style={{ color: 'var(--ink)' }}>
                    Decode the Hidden Physics Clauses
                  </h3>
                </div>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  Tap any phrase to highlight it in the problem stem.
                </p>

                <div className="space-y-2">
                  {problem.clauses.map((clause) => {
                    const active = state.activeClauseId === clause.id
                    return (
                      <button
                        key={clause.id}
                        type="button"
                        onClick={() =>
                          updateAttempt(problem.id, (prev) => ({
                            ...prev,
                            activeClauseId: clause.id,
                          }))
                        }
                        className="w-full rounded-2xl border p-3 text-left transition-all"
                        style={{
                          background: active ? 'var(--amber-soft)' : 'var(--card2)',
                          borderColor: active ? 'var(--amber)' : 'var(--line)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className="rounded-md px-1.5 py-0.5 text-xs font-extrabold"
                            style={{
                              background: 'rgba(250, 204, 21, 0.35)',
                              color: 'var(--ink)',
                            }}
                          >
                            &ldquo;{clause.phrase}&rdquo;
                          </span>
                          <span
                            className="text-[0.7rem] font-extrabold uppercase tracking-wider"
                            style={{ color: 'var(--teal)' }}
                          >
                            {clause.tag}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ink)' }}>
                          <InlineMath text={clause.translation} />
                        </p>
                      </button>
                    )
                  })}
                </div>

                {state.decoderMaxStep === 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateAttempt(problem.id, (prev) => ({
                        ...prev,
                        decoderMaxStep: 2,
                      }))
                    }
                    className="scorr-btn w-full text-sm"
                  >
                    <span>Next: Visual System Model</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* STAGE 2: VISUAL SYSTEM / AREA / ENERGY MODEL */}
              {state.decoderMaxStep >= 2 && (
                <div className="space-y-2.5 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                  <div className="flex items-center gap-2">
                    <span
                      className="scorr-mono flex h-6 w-6 items-center justify-center rounded-full text-xs font-black"
                      style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                    >
                      2
                    </span>
                    <h3 className="text-sm font-extrabold" style={{ color: 'var(--ink)' }}>
                      {problem.visualModelTitle}
                    </h3>
                  </div>

                  <div
                    className="rounded-2xl border p-2.5"
                    style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
                  >
                    <Unit3Diagram diagramId={problem.visualModelDiagramId} compact />
                  </div>

                  <p className="text-xs leading-relaxed" style={{ color: 'var(--ink)' }}>
                    <InlineMath text={problem.visualModelTakeaway} />
                  </p>

                  {state.decoderMaxStep === 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateAttempt(problem.id, (prev) => ({
                          ...prev,
                          decoderMaxStep: 3,
                        }))
                      }
                      className="scorr-btn w-full text-sm"
                    >
                      <span>Next: Guided Setup Check</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}

              {/* STAGE 3: GUIDED SETUP CHECKPOINTS (WITH "SHOW ME" ESCAPE HATCH) */}
              {state.decoderMaxStep >= 3 && (
                <div className="space-y-3 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                  <div className="flex items-center gap-2">
                    <span
                      className="scorr-mono flex h-6 w-6 items-center justify-center rounded-full text-xs font-black"
                      style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
                    >
                      3
                    </span>
                    <h3 className="text-sm font-extrabold" style={{ color: 'var(--ink)' }}>
                      Guided Setup ({problem.guidedSteps.length} quick checks)
                    </h3>
                  </div>

                  {problem.guidedSteps.map((step) => {
                    const selected = state.guidedSelected[step.id]
                    const stepRes = state.guidedResults[step.id]
                    const busy = checkingStepId === step.id

                    return (
                      <div
                        key={step.id}
                        className="space-y-2.5 rounded-2xl border p-3.5"
                        style={{ background: 'var(--card2)', borderColor: 'var(--line)' }}
                      >
                        <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--teal)' }}>
                          Setup {step.stepNumber} · {step.title}
                        </p>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink)' }}>
                          <InlineMath text={step.prompt} />
                        </p>

                        <div className="space-y-1.5">
                          {step.options.map((opt, oIdx) => {
                            const isPicked = selected === oIdx
                            const isRight = stepRes?.correctIndex === oIdx
                            const isWrongPick = stepRes && !stepRes.revealed && isPicked && !isRight

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={Boolean(stepRes)}
                                onClick={() =>
                                  updateAttempt(problem.id, (prev) => ({
                                    ...prev,
                                    guidedSelected: { ...prev.guidedSelected, [step.id]: oIdx },
                                  }))
                                }
                                className="flex min-h-[44px] w-full items-center rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all"
                                style={{
                                  background: isRight
                                    ? 'var(--green-soft)'
                                    : isWrongPick
                                      ? 'var(--coral-soft)'
                                      : isPicked
                                        ? 'var(--mint)'
                                        : 'var(--card)',
                                  borderColor: isRight
                                    ? 'var(--green)'
                                    : isWrongPick
                                      ? 'var(--coral)'
                                      : isPicked
                                        ? 'var(--teal)'
                                        : 'var(--line)',
                                  color: 'var(--ink)',
                                }}
                              >
                                <InlineMath text={opt} />
                              </button>
                            )
                          })}
                        </div>

                        {!stepRes ? (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              disabled={selected === undefined || busy}
                              onClick={() => handleCheckGuidedStep(step.id, false)}
                              className="min-h-[40px] rounded-xl px-3.5 text-xs font-extrabold text-white disabled:opacity-45"
                              style={{ background: 'var(--teal)' }}
                            >
                              {busy ? 'Checking…' : 'Check Step'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleCheckGuidedStep(step.id, true)}
                              className="min-h-[40px] rounded-xl border px-3 text-xs font-bold"
                              style={{
                                background: 'var(--card)',
                                borderColor: 'var(--line)',
                                color: 'var(--muted)',
                              }}
                            >
                              I don’t know yet — show me
                            </button>
                          </div>
                        ) : (
                          <div
                            role="status"
                            className="rounded-xl border px-3 py-2 text-xs leading-relaxed"
                            style={{
                              background: stepRes.correct ? 'var(--green-soft)' : 'var(--card)',
                              borderColor: stepRes.correct ? 'var(--green)' : 'var(--line)',
                              color: 'var(--ink)',
                            }}
                          >
                            <span className="font-extrabold">
                              {stepRes.revealed
                                ? 'Shown: '
                                : stepRes.correct
                                  ? 'Spot on: '
                                  : 'Key idea: '}
                            </span>
                            <InlineMath text={stepRes.explanation} />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </aside>
          )}
        </div>
        )}
      </main>

      <ScientificCalculator open={calcOpen} onClose={() => setCalcOpen(false)} />
      <EquationSheetDrawer open={eqSheetOpen} onClose={() => setEqSheetOpen(false)} />
    </div>
  )
}
