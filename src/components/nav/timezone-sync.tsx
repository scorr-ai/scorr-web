'use client'

import { useEffect } from 'react'

/** Sets a lightweight `scorr_tz` cookie so server components use the student's local date. */
export function TimezoneSync() {
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      if (tz) {
        document.cookie = `scorr_tz=${encodeURIComponent(tz)}; path=/; max-age=31536000; samesite=lax`
      }
    } catch {
      // ignore
    }
  }, [])
  return null
}
