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
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-lg font-extrabold">Lesson not found</p>
        <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
          This lesson may have moved. Head back to the subject and pick up today&apos;s mission.
        </p>
        <a href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to subject →
        </a>
      </div>
    )
  }

  // Canonicalize the unit segment and ensure the lesson belongs to this subject.
  const flatLessons = courseStructure.units.flatMap((u) =>
    u.lessons.map((l) => ({ ...l, unitId: u.id }))
  )
  const currentIdx = flatLessons.findIndex((l) => l.id === lesson.id)
  if (currentIdx < 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-lg font-extrabold">Lesson not found in {courseStructure.subjectTitle}</p>
        <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
          This lesson does not belong to {courseStructure.subjectTitle}.
        </p>
        <a href={`/subjects/${subjectSlug}`} className="scorr-btn">
          Back to {courseStructure.subjectTitle} →
        </a>
      </div>
    )
  }
  const canonicalUnitId = flatLessons[currentIdx].unitId
  if (canonicalUnitId !== unitId) {
    redirect(`/learn/${subjectSlug}/${canonicalUnitId}/${lessonId}`)
  }

  // Next lesson in course order, crossing into the next unit at the end
  // of Unit 1 instead of dropping the student back home.
  const nextLesson = currentIdx >= 0 ? flatLessons[currentIdx + 1] : undefined
  const nextLessonHref = nextLesson
    ? `/learn/${subjectSlug}/${nextLesson.unitId}/${nextLesson.id}`
    : `/subjects/${subjectSlug}`

  const emailPrefix = user.email?.split('@')[0] ?? 'U'
  const userInitials = emailPrefix.slice(0, 2).toUpperCase()

  return (
    <LessonFlow
      lesson={lesson}
      initialWeakConcepts={progress?.weak_concepts ?? []}
      streakDays={activity.streakDays}
      nextLessonHref={nextLessonHref}
      nextLessonTitle={nextLesson?.title ?? null}
      courseStructure={courseStructure}
      subjectSlug={subjectSlug}
      userInitials={userInitials}
    />
  )
}
