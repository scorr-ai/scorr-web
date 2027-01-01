'use client'

import Link from 'next/link'

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="scorr-card max-w-md space-y-4">
        <h1 className="text-xl font-extrabold">Could not load your dashboard</h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          We hit a temporary database error loading your subjects. Your progress is safe — please try again.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="scorr-btn">
            Try again →
          </button>
          <Link href="/support" className="scorr-btn scorr-btn-ghost">
            Support
          </Link>
        </div>
      </div>
    </div>
  )
}
