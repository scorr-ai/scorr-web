'use client'

import { CheckCircle2, AlertCircle } from 'lucide-react'

export interface SkillStatus {
  label: string
  mastered: boolean
}

interface ConfidenceCheckpointCardProps {
  skills: SkillStatus[]
  checksCorrect: number
  checksTotal: number
  onContinue: () => void
}

export function ConfidenceCheckpointCard({
  skills,
  checksCorrect,
  checksTotal,
  onContinue,
}: ConfidenceCheckpointCardProps) {
  const mastered = skills.filter((s) => s.mastered)
  const shaky = skills.filter((s) => !s.mastered)

  return (
    <div className="scorr-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
          style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
        >
          Confidence checkpoint
        </span>
        {checksTotal > 0 && (
          <span className="scorr-mono text-xs font-bold" style={{ color: 'var(--muted)' }}>
            {checksCorrect}/{checksTotal} first-try checks
          </span>
        )}
      </div>

      <div>
        <h2 className="text-xl font-extrabold">Where you stand right now</h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
          Based on your numeric Try-Its and mixed quick checks.
        </p>
      </div>

      {mastered.length > 0 && (
        <div
          className="rounded-[16px] p-4 space-y-2"
          style={{ background: 'var(--green-soft)' }}
        >
          <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--green)' }}>
            You can now
          </p>
          <ul className="space-y-1.5 text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            {mastered.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--green)' }} aria-hidden="true" />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {shaky.length > 0 && (
        <div
          className="rounded-[16px] p-4 space-y-2"
          style={{ background: 'var(--amber-soft)' }}
        >
          <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--amber)' }}>
            Still shaky (added to Mistake Notebook)
          </p>
          <ul className="space-y-1.5 text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            {shaky.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--amber)' }} aria-hidden="true" />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {skills.length === 0 && (
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          You finished {checksCorrect} of {checksTotal} quick checks on your first try.
        </p>
      )}

      <button type="button" onClick={onContinue} className="scorr-btn w-full">
        Continue →
      </button>
    </div>
  )
}
