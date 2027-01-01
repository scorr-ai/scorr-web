import Link from 'next/link'
import { Flame } from 'lucide-react'
import { signOut } from '@/app/auth/actions'
import { TimezoneSync } from '@/components/nav/timezone-sync'

interface HomeHeaderProps {
  initials: string
  streakDays: number
  totalXp: number
}

export function HomeHeader({ initials, streakDays, totalXp }: HomeHeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        background: 'color-mix(in srgb, var(--bg) 82%, transparent)',
        borderColor: 'var(--line)',
      }}
    >
      <TimezoneSync />
      <div className="mx-auto flex max-w-[var(--shell-max)] items-center gap-3 px-4 py-2.5 min-[900px]:px-6">
        <Link
          href="/dashboard"
          className="flex min-h-[44px] items-center gap-2 text-[1.45rem] font-extrabold tracking-[-0.03em]"
          style={{ color: 'var(--ink)' }}
        >
          <span
            aria-hidden="true"
            className="h-[11px] w-[11px] rounded-full"
            style={{
              background: 'var(--teal-bright)',
              boxShadow: '0 0 0 4px var(--mint)',
            }}
          />
          <span>Scorr</span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.92rem] font-extrabold"
            style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}
            aria-label={`${streakDays} day streak`}
          >
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span>{streakDays}</span>
          </span>

          <span
            className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.92rem] font-extrabold sm:inline-flex"
            style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
            aria-label={`${totalXp} total XP`}
          >
            <span aria-hidden="true">◆</span>
            <span>{totalXp.toLocaleString()} XP</span>
          </span>

          <Link
            href="/support"
            className="hidden min-h-[44px] items-center px-2.5 text-xs font-semibold sm:inline-flex"
            style={{ color: 'var(--muted)' }}
          >
            Support
          </Link>

          <form action={signOut}>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl px-2.5 text-xs font-semibold"
              style={{ color: 'var(--muted)' }}
            >
              Sign out
            </button>
          </form>

          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold"
            style={{ background: 'var(--navy)', color: 'var(--on-navy)' }}
            aria-hidden="true"
          >
            {initials}
          </div>
        </div>
      </div>
    </header>
  )
}
