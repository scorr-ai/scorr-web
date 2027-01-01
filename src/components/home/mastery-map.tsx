import Link from 'next/link'
import type { CourseUnit } from '@/lib/queries/course'

interface MasteryMapProps {
  subjectSlug: string
  units: CourseUnit[]
  currentLessonId: string | null
  scoreByLesson: Map<string, number>
}

type TagKind = 'strong' | 'shaky' | 'weak' | 'new' | 'today' | 'done'

function getLessonTag(
  isDone: boolean,
  isCurrent: boolean,
  score: number
): { kind: TagKind; label: string; pct: number; ringColor: string; bg: string; fg: string } {
  const pct = score > 0 ? Math.min(100, score) : isDone ? 100 : 0
  if (isCurrent) {
    return {
      kind: 'today',
      label: 'Today',
      pct,
      ringColor: 'var(--teal-bright)',
      bg: 'var(--mint)',
      fg: 'var(--teal)',
    }
  }
  if (!isDone) {
    return {
      kind: 'new',
      label: 'New',
      pct: 0,
      ringColor: 'var(--muted)',
      bg: 'var(--card2)',
      fg: 'var(--muted)',
    }
  }
  if (score <= 0) {
    // Completed without a recorded mastery score — say "Done", do not
    // invent a percentage.
    return {
      kind: 'done',
      label: 'Done',
      pct,
      ringColor: 'var(--teal-bright)',
      bg: 'var(--mint)',
      fg: 'var(--teal)',
    }
  }
  if (pct >= 75) {
    return {
      kind: 'strong',
      label: 'Strong',
      pct,
      ringColor: 'var(--green)',
      bg: 'var(--green-soft)',
      fg: 'var(--green)',
    }
  }
  if (pct >= 50) {
    return {
      kind: 'shaky',
      label: 'Shaky',
      pct,
      ringColor: 'var(--amber)',
      bg: 'var(--amber-soft)',
      fg: 'var(--amber)',
    }
  }
  return {
    kind: 'weak',
    label: 'Weak',
    pct,
    ringColor: 'var(--coral)',
    bg: 'var(--coral-soft)',
    fg: 'var(--coral)',
  }
}

export function MasteryMap({
  subjectSlug,
  units,
  currentLessonId,
  scoreByLesson,
}: MasteryMapProps) {
  return (
    <section aria-labelledby="mastery-map-heading" className="mt-[34px]">
      <div className="mb-4 flex flex-wrap items-baseline gap-3.5">
        <h2 id="mastery-map-heading" className="text-[1.55rem] font-extrabold">
          Your mastery map
        </h2>
        <p className="font-medium" style={{ color: 'var(--muted)' }}>
          Tap any lesson — Scorr trains your weakest topics first.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2">
        {units.map((unit, unitIdx) => {
          const unitPct =
            unit.lessons.length > 0
              ? Math.round((unit.completedCount / unit.lessons.length) * 100)
              : 0
          const targetLesson =
            unit.lessons.find((l) => !l.isCompleted) ?? unit.lessons[0]
          const unitActionLabel =
            unit.completedCount === 0
              ? 'Start unit →'
              : unit.completedCount < unit.lessons.length
                ? 'Continue unit →'
                : 'Review unit →'

          return (
            <div key={unit.id} className="scorr-card">
              <div className="mb-1.5 flex items-baseline justify-between gap-2.5">
                <h3 className="flex flex-wrap items-center gap-2 text-[1.12rem] font-extrabold">
                  {unit.title}
                  {unitIdx === 0 && (
                    <span
                      className="rounded-full px-2.5 py-1 text-[0.7rem] font-extrabold uppercase tracking-[0.04em]"
                      style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                    >
                      Start here
                    </span>
                  )}
                </h3>
                <span className="scorr-mono font-bold" style={{ color: 'var(--teal)' }}>
                  {unitPct}%
                </span>
              </div>
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.9rem]" style={{ color: 'var(--muted)' }}>
                  {unit.completedCount} of {unit.lessons.length} lessons complete
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/learn/${subjectSlug}/${unit.id}/test`}
                    className="inline-flex min-h-[36px] items-center rounded-full px-3 py-1 text-[0.82rem] font-extrabold transition-colors hover:opacity-90"
                    style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
                  >
                    Unit test / Test out →
                  </Link>
                  {targetLesson && (
                    <Link
                      href={`/learn/${subjectSlug}/${unit.id}/${targetLesson.id}`}
                      className="inline-flex min-h-[36px] items-center rounded-full px-3 py-1 text-[0.82rem] font-extrabold transition-colors hover:opacity-90"
                      style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                    >
                      {unitActionLabel}
                    </Link>
                  )}
                </div>
              </div>

              <div>
                {unit.lessons.map((lesson) => {
                  const isDone = lesson.isCompleted
                  const isCurrent = lesson.id === currentLessonId
                  const score = scoreByLesson.get(lesson.id) ?? 0
                  const tag = getLessonTag(isDone, isCurrent, score)

                  return (
                    <Link
                      key={lesson.id}
                      href={`/learn/${subjectSlug}/${unit.id}/${lesson.id}`}
                      className="flex min-h-[44px] w-full items-center gap-[13px] rounded-lg px-1 py-[13px] text-left transition-colors hover:bg-[var(--card2)]"
                      style={{
                        borderTop: '1px solid var(--line)',
                        color: 'var(--ink)',
                      }}
                    >
                      <span
                        className="scorr-mono relative grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full text-[0.72rem] font-bold"
                        style={{
                          background: `conic-gradient(${tag.ringColor} ${tag.pct}%, var(--line) 0)`,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-[4px] rounded-full"
                          style={{ background: 'var(--card)' }}
                        />
                        <span className="relative z-[1]">{tag.kind === 'done' ? '✓' : `${tag.pct}%`}</span>
                      </span>

                      <span className="min-w-0">
                        <span className="block text-[0.99rem] font-bold leading-[1.3]">
                          {lesson.title}
                        </span>
                        <span
                          className="mt-0.5 block text-[0.83rem] font-semibold"
                          style={{ color: 'var(--muted)' }}
                        >
                          {lesson.ap_topic ? `Topic ${lesson.ap_topic} · ` : ''}~7 min
                        </span>
                      </span>

                      <span
                        className="ml-auto shrink-0 rounded-full px-2.5 py-1 text-[0.74rem] font-extrabold uppercase tracking-[0.04em]"
                        style={{
                          background: tag.bg,
                          color: tag.fg,
                          border: tag.kind === 'new' ? '1px solid var(--line)' : 'none',
                        }}
                      >
                        {tag.label}
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
