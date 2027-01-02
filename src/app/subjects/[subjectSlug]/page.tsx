import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'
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
import { getActiveCramPlan } from '@/lib/queries/cram'
import { getTodaysCramDay } from '@/lib/cram/cram-plan'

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

  const [course, progressRows, activity, cramResult] = await Promise.all([
    getCourseStructure(subjectSlug, user.id),
    getHomeProgress(user.id),
    getDailyActivitySummary(user.id),
    getActiveCramPlan(user.id, subjectSlug),
  ])

  const header = (
    <HomeHeader
      initials={getStudentInitials(user)}
      streakDays={activity.streakDays}
      totalXp={sumProgressXp(progressRows)}
    />
  )

  if (!course) {
    notFound()
  }

  if (!course.units.some((u) => u.lessons.length > 0)) {
    return (
      <div className="min-h-screen">
        {header}
        <main className="mx-auto max-w-[var(--shell-max)] px-4 pb-14 pt-6 min-[900px]:px-6">
          <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: course.subjectTitle }]} />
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

  const cookieStore = await cookies()
  const studentTodayIso = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)
  const home = buildSubjectHome(course, progressRows, studentTodayIso)
  const { mission, estimatedScore } = home

  const weakByLesson = new Map(
    home.subjectProgress.map((r) => [
      r.lesson_id,
      Array.isArray(r.weak_concepts) ? r.weak_concepts : [],
    ])
  )

  const cramUnits: CramUnitOption[] = course.units
    .filter((u) => u.lessons.length > 0)
    .map((u) => ({
      id: u.id,
      title: u.title,
      targetLessonId: (u.lessons.find((l) => !l.isCompleted) ?? u.lessons[0]).id,
      lessons: u.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        apTopic: l.ap_topic,
        score: home.scoreByLesson.get(l.id) ?? 0,
        weakConcepts: weakByLesson.get(l.id) ?? [],
        isCompleted: l.isCompleted,
      })),
    }))

  const activeCramDay = cramResult.plan
    ? getTodaysCramDay(cramResult.plan, studentTodayIso)
    : null
  const cramHref =
    cramResult.plan && activeCramDay
      ? activeCramDay.kind === 'unit-test'
        ? `/learn/${subjectSlug}/${cramResult.plan.unitId}/test?fromCram=1`
        : `/learn/${subjectSlug}/${cramResult.plan.unitId}/cram?day=${activeCramDay.dayIndex}`
      : undefined

  return (
    <div className="min-h-screen">
      {header}

      <main className="mx-auto max-w-[var(--shell-max)] px-4 pb-14 min-[900px]:px-6">
        <div className="pt-5 pb-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Breadcrumbs
              items={[{ label: 'Dashboard', href: '/dashboard' }, { label: course.subjectTitle }]}
            />
            {subjectSlug === 'ap-physics-1' && (
              <Link
                href="/decode-preview"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-extrabold transition-colors"
                style={{
                  background: 'var(--violet-soft)',
                  borderColor: 'color-mix(in srgb, var(--violet) 45%, var(--line))',
                  color: 'var(--violet)',
                }}
              >
                <span>Phase 0 Preview: Unit 3 Word-Problem Decoder →</span>
              </Link>
            )}
          </div>
          <h1 className="mt-2 text-[1.45rem] font-extrabold tracking-tight sm:text-[1.75rem]">
            {course.subjectTitle}: train <span style={{ color: 'var(--teal)' }}>7 minutes</span> today.
          </h1>

          <div className="mt-4 grid grid-cols-1 items-stretch gap-[18px] min-[900px]:grid-cols-[1.15fr_1fr]">
            <ScoreHero
              score={estimatedScore}
              daysToExam={home.daysToExam}
              subjectTitle={course.subjectTitle}
            />
            {cramResult.plan && activeCramDay && cramHref ? (
              <TodaysMissionCard
                subjectSlug={subjectSlug}
                unitId={cramResult.plan.unitId}
                apTopic={null}
                lessonId={activeCramDay.lessonIds[0] ?? ''}
                lessonTitle={`Cram: ${cramResult.plan.unitTitle}`}
                reason={
                  activeCramDay.kind === 'unit-test'
                    ? `Test day (${cramResult.plan.testDate}) — take the unit test now.`
                    : `Day ${activeCramDay.dayIndex} retrieval queue: ${activeCramDay.lessonTitles.join(', ')}.`
                }
                xpReward={0}
                xpChipOverride={
                  activeCramDay.kind === 'unit-test' ? 'Earn up to +50 XP' : 'Earn +15 XP'
                }
                footnote={
                  !cramResult.tableAvailable
                    ? 'Cram plans are saved on this device until DB migration runs.'
                    : null
                }
                isDiagnostic={false}
                eyebrow={`Today's cram session · ${course.subjectTitle}`}
                hrefOverride={cramHref}
                ctaLabel={activeCramDay.kind === 'unit-test' ? 'Start unit test →' : "Start today's cram →"}
              />
            ) : (
              mission && (
                <TodaysMissionCard
                  subjectSlug={subjectSlug}
                  unitId={mission.lesson.unitId}
                  apTopic={mission.lesson.ap_topic}
                  lessonId={mission.lesson.id}
                  lessonTitle={mission.lesson.title}
                  reason={mission.reason}
                  xpReward={mission.lesson.xp_reward}
                  isDiagnostic={mission.isDiagnostic}
                  footnote={
                    !cramResult.tableAvailable
                      ? 'Note: Cram plans save on this device only until the cram_plans DB migration runs.'
                      : null
                  }
                />
              )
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

        <section className="mt-[34px] grid grid-cols-1 items-stretch gap-[18px] min-[900px]:grid-cols-2">
          <MistakeNotebookCard subjectSlug={subjectSlug} items={home.weakItems} />
          {cramUnits.length > 0 && (
            <CramModeCard
              subjectSlug={subjectSlug}
              units={cramUnits}
              initialPlan={cramResult.plan}
              initialStorage={cramResult.tableAvailable ? 'supabase' : 'local_fallback'}
            />
          )}
        </section>
      </main>
    </div>
  )
}
