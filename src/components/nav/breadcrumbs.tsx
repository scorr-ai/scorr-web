import Link from 'next/link'

export interface Crumb {
  label: string
  href?: string
}

/** Dashboard → Subject → Unit → Topic trail. Last crumb is the current page. */
export function Breadcrumbs({ items, className = '' }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.86rem] font-bold">
        {items.map((item, i) => {
          const isLast = i === items.length - 1
          return (
            <li key={`${item.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-[32px] items-center truncate rounded-lg px-1 hover:underline"
                  style={{ color: 'var(--teal)' }}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className="truncate px-1"
                  style={{ color: isLast ? 'var(--ink)' : 'var(--muted)' }}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
              {!isLast && (
                <span aria-hidden="true" style={{ color: 'var(--muted)' }}>
                  →
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
