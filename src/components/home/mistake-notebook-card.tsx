import Link from 'next/link'

export interface WeakConceptItem {
  concept: string
  lessonId: string
  unitId: string
  lessonTitle: string
}

interface MistakeNotebookCardProps {
  subjectSlug: string
  items: WeakConceptItem[]
}

export function MistakeNotebookCard({ subjectSlug, items }: MistakeNotebookCardProps) {
  return (
    <section
      aria-labelledby="mistake-notebook-heading"
      className="scorr-card"
      style={{ borderColor: 'color-mix(in srgb, var(--coral) 35%, var(--line))' }}
    >
      <p className="scorr-eyebrow" style={{ color: 'var(--coral)' }}>
        Mistake notebook · back for review
      </p>
      <h3 id="mistake-notebook-heading" className="mt-1.5 text-[1.25rem] font-extrabold leading-[1.25]">
        {items.length > 0 ? 'The ones that keep coming back' : 'Your mistake notebook'}
      </h3>

      {items.length > 0 ? (
        <div className="mt-3.5 space-y-2.5">
          {items.slice(0, 3).map((item) => (
            <div
              key={`${item.lessonId}-${item.concept}`}
              className="flex items-center justify-between gap-3 rounded-[14px] px-4 py-3.5 text-[0.95rem] leading-[1.5]"
              style={{ background: 'var(--coral-soft)' }}
            >
              <div className="min-w-0">
                <p className="font-bold" style={{ color: 'var(--coral)' }}>
                  {item.concept}
                </p>
                <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                  {item.lessonTitle}
                </p>
              </div>
              <Link
                href={`/learn/${subjectSlug}/${item.unitId}/${item.lessonId}`}
                className="scorr-btn scorr-btn-ghost shrink-0 !px-3.5 !py-2 !text-xs"
              >
                Review →
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="mt-3.5 rounded-[14px] px-4 py-3.5 text-[0.95rem] leading-[1.55]"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)', color: 'var(--muted)' }}
        >
          No mistakes yet — finish a mission to start your notebook.
        </div>
      )}
    </section>
  )
}
