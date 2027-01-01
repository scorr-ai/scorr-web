'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Sets a lightweight `scorr_tz` cookie and triggers router.refresh() once if it changed,
 * so server components immediately use the student's local calendar date.
 */
export function TimezoneSync() {
  const router = useRouter()

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      if (!tz) return
      const encoded = encodeURIComponent(tz)
      const current = document.cookie
        .split('; ')
        .find((row) => row.startsWith('scorr_tz='))
        ?.split('=')[1]
      if (current !== encoded) {
        document.cookie = `scorr_tz=${encoded}; path=/; max-age=31536000; samesite=lax`
        router.refresh()
      }
    } catch {
      // ignore
    }
  }, [router])

  return null
}
