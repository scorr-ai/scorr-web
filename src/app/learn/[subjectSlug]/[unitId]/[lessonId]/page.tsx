import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getLessonWithProblems, getUserProgress } from '@/lib/queries/lessons'
import { getCourseStructure } from '@/lib/queries/course'
import { getDailyActivitySummary } from '@/lib/queries/home'
import { LessonFlow } from '@/components/lesson/lesson-flow'

interface Props {
  params: Promise<{ subjectSlug: string; unitId: string; lessonId: string }>
}

export default async function LessonPage({ params }: Props) {
  const { subjectSlug, unitId, lessonId } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/sign-in')

  const [lesson, progress, courseStructure, activity] = await Promise.all([
    getLessonWithProblems(lessonId),
    getUserProgress(user.id, lessonId),
    getCourseStructure(subjectSlug, user.id),
    getDailyActivitySummary(user.id),
  ])

  if (!lesson || !courseStructure) {
    return (
      <div className="flex items-center justify-center h-screen text-slate-500 text-sm">
        Lesson not found.
      </div>
    )
  }

  // Find next lesson in same unit
  const { data: nextLessonRow } = await supabase
    .from('lessons')
    .select('id, title')
    .eq('unit_id', lesson.unit_id)
    .gt('order_num', lesson.order_num)
    .order('order_num', { ascending: true })
    .limit(1)
    .single()

  const nextLessonHref = nextLessonRow
    ? `/learn/${subjectSlug}/${unitId}/${nextLessonRow.id}`
    : '/dashboard'

  const emailPrefix = user.email?.split('@')[0] ?? 'U'
  const userInitials = emailPrefix.slice(0, 2).toUpperCase()

  return (
    <LessonFlow
      lesson={lesson}
      initialWeakConcepts={progress?.weak_concepts ?? []}
      streakDays={activity.streakDays}
      nextLessonHref={nextLessonHref}
      nextLessonTitle={nextLessonRow?.title ?? null}
      courseStructure={courseStructure}
      subjectSlug={subjectSlug}
      userInitials={userInitials}
    />
  )
}
