'use client'

import Link from 'next/link'

export default function SubjectError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="scorr-card max-w-md space-y-4">
        <h1 className="text-xl font-extrabold">Could not load subject</h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          We hit a temporary database error loading this course structure. Please try again.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="scorr-btn">
            Try again →
          </button>
          <Link href="/dashboard" className="scorr-btn scorr-btn-ghost">
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
