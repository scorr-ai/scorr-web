import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getActiveCramPlan } from '@/app/api/cram/route'
import type { PastExamQuestion, Problem } from '@/lib/queries/lessons'
import { CramSessionRunner } from '@/components/cram/cram-session-runner'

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
        <p className="text-lg font-extrabold">Cram session not found</p>
        <Link href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to subject →
        </Link>
      </div>
    )
  }

  const [{ plan }, { data: lessons }] = await Promise.all([
    getActiveCramPlan(user.id, subjectSlug),
    supabase
      .from('lessons')
      .select('id, title, order_num')
      .eq('unit_id', unit.id)
      .order('order_num', { ascending: true }),
  ])

  const unitLessons = lessons ?? []
  const unitLessonIds = unitLessons.map((l) => l.id)

  const dayItem = plan?.days.find((d) => d.dayIndex === dayIndex)
  const targetLessonIds =
    dayItem && dayItem.lessonIds.length > 0 ? dayItem.lessonIds : unitLessonIds

  // Fetch mixed problems WITHOUT correct_index
  const { data: initialProblems, error: probErr } = await supabase
    .from('problems')
    .select('id, lesson_id, question, options, explanation, difficulty, concept, hints, mistake_type')
    .in('lesson_id', targetLessonIds.length > 0 ? targetLessonIds : unitLessonIds)
    .limit(6)

  let rawProblems = initialProblems
  if (probErr) {
    const fb = await supabase
      .from('problems')
      .select('id, lesson_id, question, options, explanation, difficulty, concept')
      .in('lesson_id', targetLessonIds.length > 0 ? targetLessonIds : unitLessonIds)
      .limit(6)
    rawProblems = (fb.data ?? []).map((p) => ({ ...p, hints: [], mistake_type: null }))
  }

  const [{ data: frqs }, { data: progressRows }] = await Promise.all([
    supabase
      .from('past_exam_questions')
      .select('*')
      .in('lesson_id', targetLessonIds.length > 0 ? targetLessonIds : unitLessonIds)
      .limit(1),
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

  return (
    <CramSessionRunner
      subjectSlug={subjectSlug}
      subjectTitle={subject.title}
      unitId={unit.id}
      unitTitle={unit.title}
      dayIndex={dayIndex}
      problems={(rawProblems ?? []) as Problem[]}
      frq={frqs && frqs.length > 0 ? (frqs[0] as PastExamQuestion) : null}
      weakConcepts={weakConcepts}
      initialPlan={plan}
    />
  )
}
