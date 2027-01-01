import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUnitTestData } from '@/lib/queries/unit-test'
import { UnitTestRunner } from '@/components/unit-test/unit-test-runner'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ subjectSlug: string; unitId: string }>
  searchParams: Promise<{ attempt?: string }>
}

export default async function UnitTestPage({ params, searchParams }: Props) {
  const { subjectSlug, unitId } = await params
  const { attempt } = await searchParams
  const requestedSeed = attempt ? Number(attempt) : undefined

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/sign-in')

  const data = await getUnitTestData(subjectSlug, unitId, user.id, requestedSeed)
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
