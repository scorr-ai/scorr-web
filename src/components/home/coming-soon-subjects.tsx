const COMING_SOON_SUBJECTS = [
  'AP Physics 2',
  'AP Chemistry',
  'AP Calculus AB',
  'AP Biology',
  'AP Computer Science A',
  'AP Statistics',
]

export function ComingSoonSubjects() {
  return (
    <section aria-labelledby="coming-soon-heading" className="mt-[34px]">
      <div className="mb-4 flex flex-wrap items-baseline gap-3.5">
        <h2 id="coming-soon-heading" className="text-[1.2rem] font-extrabold">
          More subjects on the way
        </h2>
        <p className="font-medium" style={{ color: 'var(--muted)' }}>
          Physics first — done properly.
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {COMING_SOON_SUBJECTS.map((title) => (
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
