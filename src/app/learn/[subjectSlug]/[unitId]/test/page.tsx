import Link from 'next/link'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getUnitTestData } from '@/lib/queries/unit-test'
import { getActiveCramPlan } from '@/lib/queries/cram'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'
import { UnitTestRunner } from '@/components/unit-test/unit-test-runner'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ subjectSlug: string; unitId: string }>
  searchParams: Promise<{ fromCram?: string }>
}

export default async function UnitTestPage({ params, searchParams }: Props) {
  const { subjectSlug, unitId } = await params
  const { fromCram } = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/sign-in')

  // Block future final-day cram test access when navigated from a cram plan
  if (fromCram === '1') {
    const cookieStore = await cookies()
    const studentTodayIso = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)
    const { plan } = await getActiveCramPlan(user.id, subjectSlug)
    if (plan && plan.unitId === unitId) {
      const finalDay = plan.days.find((d) => d.kind === 'unit-test')
      if (finalDay && finalDay.dateIso > studentTodayIso) {
        return (
          <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
            <p className="text-lg font-extrabold">
              Cram unit test unlocks on {finalDay.dateIso}
            </p>
            <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
              Finish your daily retrieval sessions first, then take the unit test on {finalDay.dateIso}.
            </p>
            <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
              Back to subject →
            </Link>
          </div>
        )
      }
    }
  }

  const data = await getUnitTestData(subjectSlug, unitId, user.id)
  if (!data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-lg font-extrabold">Unit test not found</p>
        <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to subject →
        </Link>
      </div>
    )
  }

  return <UnitTestRunner data={data} />
}
