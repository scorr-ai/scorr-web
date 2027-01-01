// Static roadmap list — these are NOT database rows and have no content yet.
// Any title that becomes a live subject in the database is filtered out so it
// never shows as both live and coming soon.
const COMING_SOON_SUBJECTS = [
  'AP Physics 2',
  'AP Chemistry',
  'AP Calculus AB',
  'AP Biology',
  'AP Computer Science A',
  'AP Statistics',
]

export function ComingSoonSubjects({ liveTitles = [] }: { liveTitles?: string[] }) {
  const live = new Set(liveTitles.map((t) => t.trim().toLowerCase()))
  const list = COMING_SOON_SUBJECTS.filter((t) => !live.has(t.toLowerCase()))
  if (list.length === 0) return null

  return (
    <section aria-labelledby="coming-soon-heading" className="mt-[34px]">
      <div className="mb-4 flex flex-wrap items-baseline gap-3.5">
        <h2 id="coming-soon-heading" className="text-[1.2rem] font-extrabold">
          More subjects on the way
        </h2>
        <p className="font-medium" style={{ color: 'var(--muted)' }}>
          Not live yet — no content or scores until they launch.
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {list.map((title) => (
          <span
            key={title}
            className="scorr-chip !px-[17px] !py-[11px] !text-[0.93rem] !font-bold"
            style={{ color: 'var(--ink)' }}
          >
            {title} <span style={{ color: 'var(--muted)', fontWeight: 600 }}>· coming soon</span>
          </span>
        ))}
      </div>
    </section>
  )
}
