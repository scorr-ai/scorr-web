import Link from 'next/link'

interface TodaysMissionCardProps {
  subjectSlug: string
  unitId: string
  apTopic: string | null
  lessonId: string
  lessonTitle: string
  reason: string
  xpReward: number
  isDiagnostic: boolean
  /** e.g. "Today's mission · AP Physics 1" on the all-subjects dashboard */
  eyebrow?: string
  /** Optional direct href override (used when an active cram session replaces the default mission) */
  hrefOverride?: string
  ctaLabel?: string
  xpChipOverride?: string
  footnote?: string | null
}

export function TodaysMissionCard({
  subjectSlug,
  unitId,
  apTopic,
  lessonId,
  lessonTitle,
  reason,
  xpReward,
  isDiagnostic,
  eyebrow = "Today's mission",
  hrefOverride,
  ctaLabel,
  xpChipOverride,
  footnote,
}: TodaysMissionCardProps) {
  const targetHref = hrefOverride ?? `/learn/${subjectSlug}/${unitId}/${lessonId}`
  return (
    <section aria-labelledby="todays-mission-heading" className="scorr-card flex flex-col">
      <p className="scorr-eyebrow">{eyebrow}</p>
      <h2
        id="todays-mission-heading"
        className="mt-1.5 text-[1.65rem] font-extrabold leading-[1.15]"
      >
        {lessonTitle}
      </h2>
      <p className="mt-2 text-[0.98rem] leading-[1.5]" style={{ color: 'var(--muted)' }}>
        {reason}
      </p>

      <ul className="my-[18px] grid list-none gap-2.5 p-0">
        {[
          { n: 1, label: 'Predict first, then learn in short bites', time: '3 min' },
          { n: 2, label: 'Quick checks with instant feedback', time: '2 min' },
          { n: 3, label: 'Boss challenge, graded on the rubric', time: '2 min' },
        ].map((step) => (
          <li
            key={step.n}
            className="flex items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-[0.96rem] font-semibold"
            style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
          >
            <span
              className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] text-[0.85rem] font-extrabold"
              style={{ background: 'var(--mint)', color: 'var(--teal)' }}
            >
              {step.n}
            </span>
            <span>{step.label}</span>
            <span
              className="ml-auto whitespace-nowrap text-[0.85rem] font-bold"
              style={{ color: 'var(--muted)' }}
            >
              {step.time}
            </span>
          </li>
        ))}
      </ul>

      <div className="mb-3.5 flex flex-wrap gap-2">
        <span className="scorr-chip">
          {xpChipOverride ?? `Earn up to +${xpReward} XP`}
        </span>
        <span className="scorr-chip">Counts toward your streak</span>
        {apTopic && <span className="scorr-chip">Topic {apTopic}</span>}
      </div>

      {footnote && (
        <p className="mb-3 text-xs font-semibold" style={{ color: 'var(--muted)' }}>
          {footnote}
        </p>
      )}

      <Link
        href={targetHref}
        className="scorr-btn mt-auto w-full"
      >
        {ctaLabel ?? (isDiagnostic ? 'Start 7-min check →' : "Start today's mission →")}
      </Link>
    </section>
  )
}
