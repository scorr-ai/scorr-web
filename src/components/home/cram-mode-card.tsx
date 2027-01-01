'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Lock } from 'lucide-react'
import {
  generateCramPlan,
  getTodaysCramDay,
  isCramPlanCompleted,
  isCramPlanExpired,
  localTodayIso,
  testDateFromHorizon,
  type CramHorizon,
  type CramLessonInput,
  type CramPlan,
} from '@/lib/cram/cram-plan'

export interface CramUnitOption {
  id: string
  title: string
  targetLessonId: string
  lessons: CramLessonInput[]
}

interface CramModeCardProps {
  subjectSlug: string
  units: CramUnitOption[]
  initialPlan?: CramPlan | null
  initialStorage?: 'supabase' | 'local_fallback'
}

const WHEN_OPTIONS: { label: string; horizon: CramHorizon }[] = [
  { label: 'Tomorrow', horizon: 'tomorrow' },
  { label: 'In 3 days', horizon: '3days' },
  { label: 'Next week', horizon: 'week' },
]

const LOCAL_STORAGE_PREFIX = 'scorr_cram_plan_v1:'

export function CramModeCard({
  subjectSlug,
  units,
  initialPlan = null,
  initialStorage = 'supabase',
}: CramModeCardProps) {
  const [plan, setPlan] = useState<CramPlan | null>(initialPlan)
  const [storage, setStorage] = useState<'supabase' | 'local_fallback'>(initialStorage)
  const [editing, setEditing] = useState(!initialPlan)
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(
    initialPlan?.unitId ?? null
  )
  const [selectedHorizon, setSelectedHorizon] = useState<CramHorizon | null>(null)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const todayIso = localTodayIso()

  useEffect(() => {
    if (initialPlan) return
    if (typeof window === 'undefined') return
    try {
      const raw = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${subjectSlug}`)
      if (raw) {
        const parsed = JSON.parse(raw) as CramPlan
        setPlan(parsed)
        setSelectedUnitId(parsed.unitId)
        setEditing(false)
        setStorage('local_fallback')
      }
    } catch {
      // ignore invalid localStorage
    }
  }, [initialPlan, subjectSlug])

  async function handleCreatePlan(unitId: string, horizon: CramHorizon) {
    const unit = units.find((u) => u.id === unitId)
    if (!unit || saving) return
    setSaving(true)
    setErrorMsg(null)

    const testDate = testDateFromHorizon(horizon, todayIso)
    const nextPlan = generateCramPlan({
      subjectSlug,
      unitId: unit.id,
      unitTitle: unit.title,
      testDate,
      lessons: unit.lessons,
      todayIso,
    })

    try {
      const res = await fetch('/api/cram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectSlug,
          unitId: unit.id,
          horizon,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        setErrorMsg(json.error ?? 'Could not save cram plan.')
        return
      }
      const savedPlan = (json.plan as CramPlan) ?? nextPlan
      setPlan(savedPlan)
      setEditing(false)
      if (json.storage === 'local_fallback') {
        setStorage('local_fallback')
        window.localStorage.setItem(
          `${LOCAL_STORAGE_PREFIX}${subjectSlug}`,
          JSON.stringify(savedPlan)
        )
      } else {
        setStorage('supabase')
        window.localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}${subjectSlug}`)
      }
    } catch {
      setErrorMsg('Network error — could not save cram plan.')
    } finally {
      setSaving(false)
    }
  }

  async function handleTurnOff() {
    setErrorMsg(null)
    try {
      const res = await fetch(`/api/cram?subjectSlug=${encodeURIComponent(subjectSlug)}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        setErrorMsg(json.error ?? 'Could not turn off cram plan.')
        return
      }
      setPlan(null)
      setSelectedUnitId(null)
      setSelectedHorizon(null)
      setEditing(true)
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}${subjectSlug}`)
      }
    } catch {
      setErrorMsg('Network error — could not turn off cram plan.')
    }
  }

  const expired = plan ? isCramPlanExpired(plan, todayIso) : false
  const completed = plan ? isCramPlanCompleted(plan) : false
  const todaysDay = plan ? getTodaysCramDay(plan, todayIso) : null
  const doneToday = plan ? plan.days.some((d) => d.dateIso === todayIso && d.completed) : false

  return (
    <section aria-labelledby="cram-mode-heading" className="scorr-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="scorr-eyebrow">Cram mode</p>
        {plan && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing((e) => !e)}
              className="min-h-[36px] rounded-full px-3 text-xs font-bold"
              style={{
                background: 'var(--card2)',
                color: 'var(--ink)',
                border: '1px solid var(--line)',
              }}
            >
              {editing ? 'View plan' : 'Change'}
            </button>
            <button
              type="button"
              onClick={handleTurnOff}
              className="min-h-[36px] rounded-full px-3 text-xs font-bold"
              style={{
                background: 'var(--card2)',
                color: 'var(--muted)',
                border: '1px solid var(--line)',
              }}
            >
              Turn off
            </button>
          </div>
        )}
      </div>

      <h3 id="cram-mode-heading" className="mt-1.5 text-[1.2rem] font-extrabold">
        {plan && !editing ? `Cram plan: ${plan.unitTitle}` : 'Unit test coming up?'}
      </h3>

      {errorMsg && (
        <p
          className="mt-2 rounded-xl px-3 py-2 text-xs font-bold"
          style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}
          role="alert"
        >
          {errorMsg}
        </p>
      )}

      {editing || !plan ? (
        <>
          <p className="mt-1 text-[0.92rem] leading-[1.5]" style={{ color: 'var(--muted)' }}>
            Pick your unit and test date — we&apos;ll build a daily retrieval queue (weakest topics first + unit test).
          </p>

          <div className="mt-3.5 flex flex-wrap gap-2" role="group" aria-label="Which unit">
            {units.map((u) => {
              const pressed = u.id === selectedUnitId
              return (
                <button
                  key={u.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => {
                    setSelectedUnitId(u.id)
                    if (selectedHorizon) void handleCreatePlan(u.id, selectedHorizon)
                  }}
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
              const pressed = opt.horizon === selectedHorizon
              return (
                <button
                  key={opt.horizon}
                  type="button"
                  aria-pressed={pressed}
                  disabled={saving}
                  onClick={() => {
                    setSelectedHorizon(opt.horizon)
                    if (selectedUnitId) void handleCreatePlan(selectedUnitId, opt.horizon)
                  }}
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
                  {opt.label}
                </button>
              )
            })}
          </div>
        </>
      ) : expired || completed ? (
        <div
          className="mt-3.5 space-y-3 rounded-[14px] px-4 py-3.5 text-sm"
          style={{ background: completed ? 'var(--green-soft)' : 'var(--amber-soft)' }}
          role="status"
        >
          <p className="font-bold">
            {completed
              ? `Cram plan complete (${plan.unitTitle}) — nice work!`
              : `Test date (${plan.testDate}) has passed — ready for a fresh plan?`}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setEditing(true)} className="scorr-btn">
              Start a fresh plan →
            </button>
            <Link
              href={`/learn/${subjectSlug}/${plan.unitId}/test`}
              className="scorr-btn scorr-btn-ghost"
            >
              Take Unit Test
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-3.5 space-y-3">
          <p className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
            Target test date: {plan.testDate}
            {storage === 'local_fallback' ? ' · Plan saved on this device (DB table not migrated yet)' : ''}
            {doneToday ? ' · Today’s session complete ✓' : ''}
          </p>

          <ul className="space-y-2">
            {plan.days.map((d) => {
              const isToday = todaysDay?.dayIndex === d.dayIndex
              const isFuture = d.dateIso > todayIso
              const href =
                d.kind === 'unit-test'
                  ? `/learn/${subjectSlug}/${plan.unitId}/test?fromCram=1`
                  : `/learn/${subjectSlug}/${plan.unitId}/cram?day=${d.dayIndex}`

              return (
                <li
                  key={d.dayIndex}
                  className="flex items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-xs"
                  style={{
                    background: isToday ? 'var(--mint)' : 'var(--card2)',
                    border: `1.5px solid ${isToday ? 'var(--teal-bright)' : 'var(--line)'}`,
                  }}
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-extrabold" style={{ color: 'var(--ink)' }}>
                      {d.completed && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--green)' }} aria-hidden="true" />
                      )}
                      <span className="truncate">{d.label}</span>
                    </p>
                    <p className="truncate text-[0.75rem]" style={{ color: 'var(--muted)' }}>
                      {d.lessonTitles.join(' · ')}
                    </p>
                  </div>

                  {isFuture ? (
                    <span
                      className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold"
                      style={{ background: 'var(--card)', color: 'var(--muted)', border: '1px solid var(--line)' }}
                    >
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <span>{d.dateIso}</span>
                    </span>
                  ) : (
                    <Link
                      href={href}
                      className="shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold"
                      style={
                        isToday
                          ? { background: 'var(--teal)', color: '#fff' }
                          : { background: 'var(--card)', color: 'var(--ink)', border: '1px solid var(--line)' }
                      }
                    >
                      {d.kind === 'unit-test' ? 'Unit Test →' : d.completed ? 'Done ✓' : 'Start →'}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
