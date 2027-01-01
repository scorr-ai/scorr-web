'use client'

import { useState } from 'react'
import Link from 'next/link'

export interface CramUnitOption {
  id: string
  title: string
  targetLessonId: string
}

interface CramModeCardProps {
  subjectSlug: string
  units: CramUnitOption[]
}

const WHEN_OPTIONS = ['Tomorrow', 'In 3 days', 'Next week'] as const

export function CramModeCard({ subjectSlug, units }: CramModeCardProps) {
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null)
  const [when, setWhen] = useState<(typeof WHEN_OPTIONS)[number] | null>(null)
  const cramActive = selectedUnitId !== null && when !== null

  const activeUnit = units.find((u) => u.id === selectedUnitId)
  const href = activeUnit
    ? `/learn/${subjectSlug}/${activeUnit.id}/${activeUnit.targetLessonId}`
    : `/subjects/${subjectSlug}`

  const unitLabel = activeUnit?.title ?? 'Unit 1'
  const planCopy =
    when === 'Tomorrow'
      ? `Focused review ready: start with your next ${unitLabel} lesson now, then re-check your mistake notebook tonight.`
      : when === 'In 3 days'
      ? `Focused review ready: start ${unitLabel} now and train it daily until the test — weakest topics first.`
      : `Focused review ready: start ${unitLabel} now, then keep the daily 7 minutes pointed at this unit this week.`

  return (
    <section aria-labelledby="cram-mode-heading" className="scorr-card">
      <div className="flex items-center justify-between gap-2">
        <p className="scorr-eyebrow">Test mode</p>
        {cramActive && (
          <button
            type="button"
            onClick={() => {
              setSelectedUnitId(null)
              setWhen(null)
            }}
            className="min-h-[36px] rounded-full px-3 text-xs font-bold"
            style={{ background: 'var(--card2)', color: 'var(--muted)', border: '1px solid var(--line)' }}
          >
            Turn off
          </button>
        )}
      </div>

      <h3 id="cram-mode-heading" className="mt-1.5 text-[1.2rem] font-extrabold">
        Unit test coming up?
      </h3>
      <p className="mt-1 text-[0.92rem] leading-[1.5]" style={{ color: 'var(--muted)' }}>
        Pick your unit and timeline — we will point this session at it.
      </p>

      <div className="mt-3.5 flex flex-wrap gap-2" role="group" aria-label="Which unit">
        {units.map((u) => {
          const pressed = u.id === selectedUnitId
          return (
            <button
              key={u.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => setSelectedUnitId(u.id)}
              className="min-h-[44px] rounded-full px-4 py-2 text-[0.88rem] font-bold transition-colors"
              style={
                pressed
                  ? {
                      background: 'var(--navy)',
                      color: 'var(--on-navy)',
                      border: '1.5px solid var(--navy)',
                    }
                  : {
                      background: 'var(--card2)',
                      color: 'var(--ink)',
                      border: '1.5px solid var(--line)',
                    }
              }
            >
              {u.title}
            </button>
          )
        })}
      </div>

      <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="When is the test">
        {WHEN_OPTIONS.map((opt) => {
          const pressed = opt === when
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={pressed}
              onClick={() => setWhen(opt)}
              className="min-h-[44px] rounded-full px-4 py-2 text-[0.88rem] font-bold transition-colors"
              style={
                pressed
                  ? {
                      background: 'var(--navy)',
                      color: 'var(--on-navy)',
                      border: '1.5px solid var(--navy)',
                    }
                  : {
                      background: 'var(--card2)',
                      color: 'var(--ink)',
                      border: '1.5px solid var(--line)',
                    }
              }
            >
              {opt}
            </button>
          )
        })}
      </div>

      {cramActive && (
        <div
          className="mt-3.5 rounded-[14px] px-4 py-3.5 text-[0.92rem] leading-[1.5]"
          style={{ background: 'var(--mint)' }}
          role="status"
        >
          <p>{planCopy}</p>
          <Link
            href={href}
            className="mt-2 inline-flex min-h-[44px] items-center font-extrabold"
            style={{ color: 'var(--teal)' }}
          >
            Start {unitLabel} focused review →
          </Link>
        </div>
      )}
    </section>
  )
}
