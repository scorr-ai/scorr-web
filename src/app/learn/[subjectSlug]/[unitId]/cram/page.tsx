import Link from 'next/link'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getActiveCramPlan } from '@/lib/queries/cram'
import { seededShuffle } from '@/lib/queries/unit-test'
import { isCramPlanExpired } from '@/lib/cram/cram-plan'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'
import type { PastExamQuestion, Problem } from '@/lib/queries/lessons'
import { CramSessionRunner } from '@/components/cram/cram-session-runner'
import { TimezoneSync } from '@/components/nav/timezone-sync'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ subjectSlug: string; unitId: string }>
  searchParams: Promise<{ day?: string }>
}

export default async function CramSessionPage({ params, searchParams }: Props) {
  const { subjectSlug, unitId } = await params
  const { day } = await searchParams
  const dayIndex = Math.max(1, Number(day ?? '1') || 1)

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/sign-in')

  const { data: subject } = await supabase
    .from('subjects')
    .select('id, title, slug')
    .eq('slug', subjectSlug)
    .single()

  const { data: unit } = subject
    ? await supabase
        .from('units')
        .select('id, title')
        .eq('id', unitId)
        .eq('subject_id', subject.id)
        .single()
    : { data: null }

  if (!subject || !unit) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <TimezoneSync />
        <p className="text-lg font-extrabold">Cram session not found</p>
        <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to subject →
        </Link>
      </div>
    )
  }

  const cookieStore = await cookies()
  const studentTodayIso = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)

  const [{ plan, tableAvailable }, { data: lessons }] = await Promise.all([
    getActiveCramPlan(user.id, subjectSlug),
    supabase
      .from('lessons')
      .select('id, title, order_num')
      .eq('unit_id', unit.id)
      .order('order_num', { ascending: true }),
  ])

  const validPlan = plan && plan.unitId === unit.id ? plan : null

  // Do not serve a generic session as if planned when no plan exists for this unit
  if (tableAvailable && !validPlan) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <TimezoneSync />
        <p className="text-lg font-extrabold">No active cram plan for {unit.title}</p>
        <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
          Set up a cram plan on the {subject.title} page first to start a dated retrieval session.
        </p>
        <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to {subject.title} →
        </Link>
      </div>
    )
  }

  if (validPlan && isCramPlanExpired(validPlan, studentTodayIso)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <TimezoneSync />
        <p className="text-lg font-extrabold">Cram plan test date ({validPlan.testDate}) has passed</p>
        <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
          Head back to {subject.title} to start a fresh cram plan or take the unit test.
        </p>
        <div className="flex gap-2.5">
          <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
            Back to {subject.title} →
          </Link>
          <Link href={`/learn/${subjectSlug}/${unit.id}/test`} className="scorr-btn scorr-btn-ghost">
            Take Unit Test
          </Link>
        </div>
      </div>
    )
  }

  const dayItem = validPlan?.days.find((d) => d.dayIndex === dayIndex) ?? null
  if (validPlan && !dayItem) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <TimezoneSync />
        <p className="text-lg font-extrabold">Day {dayIndex} is not in your cram plan</p>
        <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to {subject.title} →
        </Link>
      </div>
    )
  }

  if (dayItem?.kind === 'unit-test') {
    redirect(`/learn/${subjectSlug}/${unit.id}/test`)
  }

  if (dayItem && dayItem.completed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <TimezoneSync />
        <p className="text-lg font-extrabold">Day {dayIndex} is already complete</p>
        <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
          Completed cram days cannot be replayed for extra XP. Come back tomorrow for the next day.
        </p>
        <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to {subject.title} →
        </Link>
      </div>
    )
  }

  if (dayItem && dayItem.dateIso !== studentTodayIso) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <TimezoneSync />
        <p className="text-lg font-extrabold">
          {dayItem.dateIso > studentTodayIso
            ? `Day ${dayIndex} unlocks on ${dayItem.dateIso}`
            : `Day ${dayIndex} (${dayItem.dateIso}) is past due`}
        </p>
        <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
          {dayItem.dateIso > studentTodayIso
            ? `Come back on ${dayItem.dateIso} for this retrieval session.`
            : 'Update your cram plan on the subject page to reschedule.'}
        </p>
        <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to {subject.title} →
        </Link>
      </div>
    )
  }

  const unitLessons = lessons ?? []
  const unitLessonIds = unitLessons.map((l) => l.id)
  const unitLessonSet = new Set(unitLessonIds)
  const validatedDayLessonIds = (dayItem?.lessonIds ?? []).filter((lid) =>
    unitLessonSet.has(lid)
  )
  const targetLessonIds =
    validatedDayLessonIds.length > 0 ? validatedDayLessonIds : unitLessonIds

  const [{ data: rawProblems }, { data: rawFrqs }, { data: progressRows }] = await Promise.all([
    supabase
      .from('problems')
      .select('id, lesson_id, question, options, difficulty, concept')
      .in('lesson_id', targetLessonIds.length > 0 ? targetLessonIds : unitLessonIds),
    supabase
      .from('past_exam_questions')
      .select('id, lesson_id, year, exam_type, question_ref, points, difficulty, question_text, diagram_url, created_at')
      .in('lesson_id', targetLessonIds.length > 0 ? targetLessonIds : unitLessonIds),
    supabase
      .from('progress')
      .select('weak_concepts')
      .eq('user_id', user.id)
      .in('lesson_id', unitLessonIds),
  ])

  const weakConcepts = Array.from(
    new Set(
      (progressRows ?? [])
        .flatMap((r) => (Array.isArray(r.weak_concepts) ? r.weak_concepts : []))
        .map((c) => c?.trim())
        .filter((c): c is string => Boolean(c))
    )
  ).slice(0, 6)

  const weakLower = new Set(weakConcepts.map((w) => w.toLowerCase()))

  const validProbs = (rawProblems ?? []).filter(
    (p) => Array.isArray(p.options) && p.options.length >= 2
  )
  const shuffled = seededShuffle(validProbs, `${unit.id}:cram:day${dayIndex}:${user.id}`)
  const sortedForMistakes = [...shuffled].sort((a, b) => {
    const aWeak = a.concept && weakLower.has(a.concept.toLowerCase()) ? 0 : 1
    const bWeak = b.concept && weakLower.has(b.concept.toLowerCase()) ? 0 : 1
    return aWeak - bWeak
  })
  const pickedProblems: Problem[] = sortedForMistakes.slice(0, 6).map((p) => ({
    id: p.id,
    lesson_id: p.lesson_id,
    question: p.question,
    options: p.options as string[],
    explanation: '',
    difficulty: p.difficulty ?? 1,
    concept: p.concept ?? '',
    hints: [],
    mistake_type: null,
  }))

  const frqPool = rawFrqs ?? []
  const pickedRawFrq = frqPool.length > 0 ? frqPool[(dayIndex - 1) % frqPool.length] : null
  const pickedFrq: PastExamQuestion | null = pickedRawFrq
    ? {
        id: pickedRawFrq.id,
        lesson_id: pickedRawFrq.lesson_id,
        year: pickedRawFrq.year,
        exam_type: pickedRawFrq.exam_type,
        question_ref: pickedRawFrq.question_ref,
        points: pickedRawFrq.points,
        difficulty: pickedRawFrq.difficulty as 'easy' | 'medium' | 'hard',
        question_text: pickedRawFrq.question_text,
        diagram_url: pickedRawFrq.diagram_url ?? null,
        rubric: [],
        created_at: pickedRawFrq.created_at,
      }
    : null

  return (
    <CramSessionRunner
      subjectSlug={subjectSlug}
      subjectTitle={subject.title}
      unitId={unit.id}
      unitTitle={unit.title}
      dayIndex={dayIndex}
      problems={pickedProblems}
      frq={pickedFrq}
      weakConcepts={weakConcepts}
      initialPlan={validPlan}
      cramTableAvailable={tableAvailable}
    />
  )
}
