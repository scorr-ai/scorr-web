'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, Maximize2, Minimize2, RotateCcw } from 'lucide-react'
import { SimulationTab, type SimStateSnapshot } from '../simulation-tab'
import type { SimScenario } from '@/lib/lesson/scenarios'

interface SimulationChallengeCardProps {
  simType: string | null
  lessonTitle: string
  scenario: SimScenario
  scenarioNumber: number
  onContinue: () => void
}

export function SimulationChallengeCard({
  simType,
  lessonTitle,
  scenario,
  scenarioNumber,
  onContinue,
}: SimulationChallengeCardProps) {
  const [predicted, setPredicted] = useState<number | null>(null)
  const [history, setHistory] = useState<SimStateSnapshot[]>([])
  const [targetHit, setTargetHit] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [numberLineStartPos, setNumberLineStartPos] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const initialRef = useRef<SimStateSnapshot | null>(null)

  useEffect(() => {
    function onFsChange() {
      if (!document.fullscreenElement) setIsFullscreen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && isFullscreen) {
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {})
        }
        setIsFullscreen(false)
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      document.removeEventListener('keydown', onKey)
    }
  }, [isFullscreen])

  async function toggleFullscreen() {
    if (isFullscreen) {
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {})
      }
      setIsFullscreen(false)
      return
    }
    setIsFullscreen(true)
    if (containerRef.current?.requestFullscreen) {
      await containerRef.current.requestFullscreen().catch(() => {})
    }
  }

  function handleReset() {
    initialRef.current = null
    setHistory([])
    setTargetHit(false)
    setResetKey((k) => k + 1)
  }

  const handleSimStateChange = useCallback(
    (st: SimStateSnapshot) => {
      if (!initialRef.current) {
        initialRef.current = st
        return
      }
      setHistory((prev) => {
        const last = prev[prev.length - 1]
        if (last) {
          const lastEntries = Object.entries(last)
          const curEntries = Object.entries(st)
          if (
            lastEntries.length === curEntries.length &&
            curEntries.every(([k, v]) => (last as unknown as Record<string, unknown>)[k] === v)
          ) {
            return prev
          }
        }
        const next = [...prev.slice(-200), st]
        if (scenario.checkSuccess(st, next)) {
          setTargetHit(true)
        }
        return next
      })
    },
    [scenario]
  )

  const met = targetHit && history.length > 0
  const effectiveSimType = scenario.simTypeOverride ?? simType

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col gap-4 overflow-y-auto p-4 sm:p-8'
          : 'scorr-card space-y-4'
      }
      style={isFullscreen ? { background: 'var(--bg)' } : undefined}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--mint)', color: 'var(--teal)' }}
        >
          Play · Scenario {scenarioNumber}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold"
            style={
              met
                ? { background: 'var(--green-soft)', color: 'var(--green)' }
                : { background: 'var(--card2)', color: 'var(--muted)', border: '1px solid var(--line)' }
            }
          >
            {met && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {met ? 'Target hit!' : scenario.targetDescription}
          </span>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset simulation"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors hover:bg-[var(--card2)]"
            style={{
              background: 'var(--card)',
              border: '1.5px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit full screen' : 'Full screen simulation'}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors hover:bg-[var(--card2)]"
            style={{
              background: 'var(--card)',
              border: '1.5px solid var(--line)',
              color: 'var(--ink)',
            }}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exit</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Focus</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* One-tap prediction chips inside the scenario */}
      <div
        className="rounded-[16px] p-3.5 space-y-2.5"
        style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
      >
        <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--violet)' }}>
          Quick predict
        </p>
        <p className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
          {scenario.predictQuestion}
        </p>
        <div className="flex flex-wrap gap-2">
          {scenario.predictOptions.map((opt, idx) => {
            const isSel = predicted === idx
            const isCorrect = idx === scenario.predictCorrectIndex
            let bg = 'var(--card)'
            let border = 'var(--line)'
            if (predicted !== null) {
              if (isCorrect) {
                bg = 'var(--green-soft)'
                border = 'var(--green)'
              } else if (isSel) {
                bg = 'var(--amber-soft)'
                border = 'var(--amber)'
              }
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setPredicted(idx)}
                className="min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors"
                style={{ background: bg, border: `1.5px solid ${border}`, color: 'var(--ink)' }}
              >
                {opt}
              </button>
            )
          })}
        </div>
      </div>

      <p className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>
        {scenario.instruction}
      </p>

      <div
        className={`overflow-hidden rounded-[18px] ${isFullscreen ? 'flex-1 min-h-[340px]' : ''}`}
        style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
      >
        <SimulationTab
          key={`${scenario.id}-${resetKey}`}
          simType={effectiveSimType}
          lessonTitle={lessonTitle}
          onSimStateChange={handleSimStateChange}
          numberLineStartPos={effectiveSimType === 'numberline' ? numberLineStartPos : undefined}
          onNumberLineStartPosChange={
            effectiveSimType === 'numberline'
              ? (nextStart) => {
                  setNumberLineStartPos(nextStart)
                  setHistory([])
                  setTargetHit(false)
                  initialRef.current = null
                }
              : undefined
          }
        />
      </div>

      {met && (
        <div
          className="rounded-[14px] px-4 py-3 text-sm font-semibold"
          style={{ background: 'var(--green-soft)', color: 'var(--ink)' }}
          role="status"
        >
          ✓ {scenario.takeaway}
        </div>
      )}

      <button type="button" onClick={onContinue} className="scorr-btn w-full">
        Continue →
      </button>
    </div>
  )
}
