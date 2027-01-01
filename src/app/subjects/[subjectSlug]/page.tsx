import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCourseStructure } from '@/lib/queries/course'
import { getDailyActivitySummary, getHomeProgress, sumProgressXp } from '@/lib/queries/home'
import { buildSubjectHome } from '@/lib/subject/build-subject-home'
import { getStudentInitials } from '@/lib/user'
import { HomeHeader } from '@/components/home/home-header'
import { Breadcrumbs } from '@/components/nav/breadcrumbs'
import { ScoreHero } from '@/components/home/score-hero'
import { TodaysMissionCard } from '@/components/home/todays-mission-card'
import { StreakStrip } from '@/components/home/streak-strip'
import { MistakeNotebookCard } from '@/components/home/mistake-notebook-card'
import { MasteryMap } from '@/components/home/mastery-map'
import { CramModeCard, type CramUnitOption } from '@/components/home/cram-mode-card'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ subjectSlug: string }>
}

export default async function SubjectPage({ params }: Props) {
  const { subjectSlug } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/sign-in')

  const [course, progressRows, activity] = await Promise.all([
    getCourseStructure(subjectSlug, user.id),
    getHomeProgress(user.id),
    getDailyActivitySummary(user.id),
  ])

  const header = (
    <HomeHeader
      initials={getStudentInitials(user)}
      streakDays={activity.streakDays}
      totalXp={sumProgressXp(progressRows)}
    />
  )

  if (!course || !course.units.some((u) => u.lessons.length > 0)) {
    return (
      <div className="min-h-screen">
        {header}
        <main className="mx-auto max-w-[1280px] px-4 pb-14 pt-6 min-[861px]:px-6">
          <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Subject' }]} />
          <section className="scorr-card mt-4">
            <h1 className="text-[1.4rem] font-extrabold">This subject is not live yet</h1>
            <p className="mt-2 text-[0.98rem]" style={{ color: 'var(--muted)' }}>
              There are no lessons here yet. Head back to your dashboard to keep training.
            </p>
            <Link href="/dashboard" className="scorr-btn mt-4">
              Back to dashboard →
            </Link>
          </section>
        </main>
      </div>
    )
  }

  const home = buildSubjectHome(course, progressRows)
  const { mission, estimatedScore } = home

  const cramUnits: CramUnitOption[] = course.units
    .filter((u) => u.lessons.length > 0)
    .map((u) => ({
      id: u.id,
      title: u.title,
      targetLessonId: (u.lessons.find((l) => !l.isCompleted) ?? u.lessons[0]).id,
    }))

  return (
    <div className="min-h-screen">
      {header}

      <main className="mx-auto max-w-[1280px] px-4 pb-14 min-[861px]:px-6">
        <div className="pt-5 pb-1">
          <Breadcrumbs
            items={[{ label: 'Dashboard', href: '/dashboard' }, { label: course.subjectTitle }]}
          />
          <h1 className="mt-2 text-[1.45rem] font-extrabold tracking-tight sm:text-[1.75rem]">
            {course.subjectTitle}: train <span style={{ color: 'var(--teal)' }}>7 minutes</span> today.
          </h1>

          <div className="mt-4 grid grid-cols-1 items-start gap-[18px] min-[861px]:grid-cols-[1.2fr_1fr]">
            <ScoreHero
              score={estimatedScore}
              daysToExam={home.daysToExam}
              subjectTitle={course.subjectTitle}
            />
            {mission && (
              <TodaysMissionCard
                subjectSlug={subjectSlug}
                unitId={mission.lesson.unitId}
                apTopic={mission.lesson.ap_topic}
                lessonId={mission.lesson.id}
                lessonTitle={mission.lesson.title}
                reason={mission.reason}
                xpReward={mission.lesson.xp_reward}
                isDiagnostic={mission.isDiagnostic}
              />
            )}
          </div>

          <StreakStrip streakDays={activity.streakDays} doneToday={activity.missionsToday > 0} />
        </div>

        <MasteryMap
          subjectSlug={subjectSlug}
          units={course.units}
          currentLessonId={mission?.lesson.id ?? null}
          scoreByLesson={home.scoreByLesson}
        />

        <section className="mt-[34px] grid grid-cols-1 items-start gap-[18px] min-[861px]:grid-cols-2">
          <MistakeNotebookCard subjectSlug={subjectSlug} items={home.weakItems} />
          {cramUnits.length > 0 && <CramModeCard subjectSlug={subjectSlug} units={cramUnits} />}
        </section>
      </main>
    </div>
  )
}
