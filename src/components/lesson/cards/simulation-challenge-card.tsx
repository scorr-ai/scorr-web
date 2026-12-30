'use client'

import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { SimulationTab } from '../simulation-tab'

interface SimulationChallengeCardProps {
  simType: string | null
  lessonTitle: string
  apTopic: string | null
  onContinue: () => void
}

export function SimulationChallengeCard({
  simType,
  lessonTitle,
  apTopic,
  onContinue,
}: SimulationChallengeCardProps) {
  const [nlState, setNlState] = useState({ position: 0, displacement: 0, distance: 0 })
  const isTopic1A = simType === 'numberline' || apTopic === '1.A'
  const numberLineChallengeMet =
    isTopic1A &&
    Math.abs(nlState.displacement) < 0.05 &&
    nlState.distance >= 15.9

  const [manualComplete, setManualComplete] = useState(false)
  const challengeMet = numberLineChallengeMet || manualComplete

  if (!simType) {
    return (
      <div className="scorr-card space-y-5">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--mint)', color: 'var(--teal)' }}
        >
          Simulation · Coming soon
        </span>

        <div
          className="rounded-[18px] p-6 text-center"
          style={{ background: 'var(--card2)', border: '1px dashed var(--line)' }}
        >
          <p className="text-3xl" aria-hidden="true">⚗️</p>
          <h2 className="mt-2 text-lg font-extrabold">
            Interactive simulation in development
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
            We&apos;re building a hands-on lab for <span className="font-semibold">{lessonTitle}</span>.
            Continue to the quick checks now.
          </p>
        </div>

        <button type="button" onClick={onContinue} className="scorr-btn w-full">
          Continue to Quick Checks →
        </button>
      </div>
    )
  }

  return (
    <div className="scorr-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--mint)', color: 'var(--teal)' }}
        >
          Play · Simulation challenge
        </span>
        {challengeMet && (
          <span
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold"
            style={{ background: 'var(--green-soft)', color: 'var(--green)' }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Challenge complete!
          </span>
        )}
      </div>

      {simType === 'numberline' ? (
        <div>
          <h2 className="text-[clamp(1.35rem,4vw,1.8rem)] font-extrabold leading-[1.18]">
            Finish with displacement 0, but distance 16 m
          </h2>
          <p className="mt-1.5 text-[0.95rem]" style={{ color: 'var(--muted)' }}>
            Drag the ball to +8 m (or −8 m), then bring it back to 0 m. Watch which readout refuses to go down.
          </p>
        </div>
      ) : (
        <h2 className="text-[clamp(1.35rem,4vw,1.8rem)] font-extrabold leading-[1.18]">
          Test two settings and observe how the physics responds
        </h2>
      )}

      <div
        className="overflow-hidden rounded-[18px]"
        style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
      >
        <SimulationTab
          simType={simType}
          lessonTitle={lessonTitle}
          onNumberLineChange={(st) => setNlState(st)}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        {simType !== 'numberline' && !manualComplete && (
          <button
            type="button"
            onClick={() => setManualComplete(true)}
            className="scorr-btn scorr-btn-ghost flex-1"
          >
            Mark challenge done
          </button>
        )}
        <button type="button" onClick={onContinue} className="scorr-btn flex-1">
          {challengeMet ? 'Continue to Quick Checks →' : 'Continue →'}
        </button>
      </div>
    </div>
  )
}
