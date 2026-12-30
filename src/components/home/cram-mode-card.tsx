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

// TODO: Generate a custom multi-day cram schedule based on unit + daysLeft + weak_concepts.
export function CramModeCard({ subjectSlug, units }: CramModeCardProps) {
  const [selectedUnitId, setSelectedUnitId] = useState(units[0]?.id ?? '')
  const [when, setWhen] = useState<(typeof WHEN_OPTIONS)[number]>('In 3 days')

  const activeUnit = units.find((u) => u.id === selectedUnitId) ?? units[0]
  const href = activeUnit
    ? `/learn/${subjectSlug}/${activeUnit.id}/${activeUnit.targetLessonId}`
    : '/dashboard'

  const unitLabel = activeUnit?.title ?? 'Unit 1'
  const planCopy =
    when === 'Tomorrow'
      ? `Cram mode on: tonight's mission becomes a rapid-fire mix of your weakest ${unitLabel} topics, plus one past-exam FRQ.`
      : when === 'In 3 days'
      ? `Cram mode on: your next 3 daily missions target ${unitLabel} only — weakest topics first, one boss FRQ on day 3.`
      : `Cram mode on: this week's missions lean into ${unitLabel} while keeping your streak and mistake reviews alive.`

  return (
    <section aria-labelledby="cram-mode-heading" className="scorr-card">
      <p className="scorr-eyebrow">Test mode</p>
      <h3 id="cram-mode-heading" className="mt-1.5 text-[1.25rem] font-extrabold">
        Unit test coming up?
      </h3>
      <p className="mt-1.5 text-[0.96rem] leading-[1.5]" style={{ color: 'var(--muted)' }}>
        Tell Scorr when, and your daily missions switch to cram mode for that unit.
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Which unit">
        {units.map((u) => {
          const pressed = u.id === selectedUnitId
          return (
            <button
              key={u.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => setSelectedUnitId(u.id)}
              className="min-h-[44px] rounded-full px-4 py-2 text-[0.9rem] font-bold transition-colors"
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
              className="min-h-[44px] rounded-full px-4 py-2 text-[0.9rem] font-bold transition-colors"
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

      <div
        className="mt-4 rounded-[14px] px-4 py-3.5 text-[0.95rem] leading-[1.55]"
        style={{ background: 'var(--mint)' }}
        role="status"
      >
        <p>{planCopy}</p>
        <Link
          href={href}
          className="mt-2.5 inline-flex min-h-[44px] items-center font-extrabold"
          style={{ color: 'var(--teal)' }}
        >
          Start {unitLabel} review →
        </Link>
      </div>
    </section>
  )
}
