import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getTodayIsoForTimeZone } from '@/lib/date/local-today'
import { getDailyActivitySummary, getHomeProgress, sumProgressXp } from '@/lib/queries/home'
import { getLiveSubjectCourses } from '@/lib/queries/subjects'
import { buildSubjectHome, type SubjectHome } from '@/lib/subject/build-subject-home'
import { getStudentFirstName, getStudentInitials } from '@/lib/user'
import { HomeHeader } from '@/components/home/home-header'
import { TodaysMissionCard } from '@/components/home/todays-mission-card'
import { StreakStrip } from '@/components/home/streak-strip'
import { SubjectCard } from '@/components/home/subject-card'
import { StudySquadCard } from '@/components/home/study-squad-card'
import { ComingSoonSubjects } from '@/components/home/coming-soon-subjects'
import { getActiveCramPlan } from '@/lib/queries/cram'
import { getTodaysCramDay } from '@/lib/cram/cram-plan'

export const dynamic = 'force-dynamic'

/**
 * Picks which live subject drives today's mission on the all-subjects home.
 * Rule (in order):
 *   1. The subject the student touched most recently (max progress.last_seen).
 *   2. If the student has no activity anywhere, the first live subject by title.
 */
function pickFocusSubject(homes: SubjectHome[]): SubjectHome | null {
  if (homes.length === 0) return null
  const active = homes
    .filter((h) => h.lastActiveAt)
    .sort((a, b) => (b.lastActiveAt ?? '').localeCompare(a.lastActiveAt ?? ''))
  return active[0] ?? homes[0]
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  const [{ courses, dbError }, progressRows, activity] = await Promise.all([
    getLiveSubjectCourses(user.id),
    getHomeProgress(user.id),
    getDailyActivitySummary(user.id),
  ])

  const cookieStore = await cookies()
  const studentTodayIso = getTodayIsoForTimeZone(cookieStore.get('scorr_tz')?.value)

  const homes = courses.map((c) => buildSubjectHome(c, progressRows, studentTodayIso))
  const focus = pickFocusSubject(homes)
  const firstName = getStudentFirstName(user)
  const focusCram = focus ? await getActiveCramPlan(user.id, focus.course.subjectSlug) : null
  const activeCramDay = focusCram?.plan ? getTodaysCramDay(focusCram.plan, studentTodayIso) : null
  const cramTableMissing = Boolean(focusCram && !focusCram.tableAvailable)
  const cramHref =
    focus && focusCram?.plan && activeCramDay
      ? activeCramDay.kind === 'unit-test'
        ? `/learn/${focus.course.subjectSlug}/${focusCram.plan.unitId}/test?fromCram=1`
        : `/learn/${focus.course.subjectSlug}/${focusCram.plan.unitId}/cram?day=${activeCramDay.dayIndex}`
      : undefined

  return (
    <div className="min-h-screen">
      <HomeHeader
        initials={getStudentInitials(user)}
        streakDays={activity.streakDays}
        totalXp={sumProgressXp(progressRows)}
      />

      <main className="mx-auto max-w-[1280px] px-4 pb-14 min-[861px]:px-6">
        <div className="pt-5 pb-1">
          <h1 className="text-[1.45rem] font-extrabold tracking-tight sm:text-[1.75rem]">
            {firstName ? `Hi ${firstName} — ` : ''}train{' '}
            <span style={{ color: 'var(--teal)' }}>7 minutes</span> today.
          </h1>

          <div className="mt-4 grid grid-cols-1 items-start gap-[18px] min-[861px]:grid-cols-[1fr_1fr]">
            {focus && focusCram?.plan && activeCramDay && cramHref ? (
              <TodaysMissionCard
                subjectSlug={focus.course.subjectSlug}
                unitId={focusCram.plan.unitId}
                apTopic={null}
                lessonId={activeCramDay.lessonIds[0] ?? ''}
                lessonTitle={`Cram: ${focusCram.plan.unitTitle}`}
                reason={
                  activeCramDay.kind === 'unit-test'
                    ? `Test day (${focusCram.plan.testDate}) — take the unit test now.`
                    : `Day ${activeCramDay.dayIndex} retrieval queue: ${activeCramDay.lessonTitles.join(', ')}.`
                }
                xpReward={0}
                xpChipOverride={
                  activeCramDay.kind === 'unit-test' ? 'Earn up to +50 XP' : 'Earn +15 XP'
                }
                footnote={
                  cramTableMissing
                    ? 'Cram plans are saved on this device until DB migration runs.'
                    : null
                }
                isDiagnostic={false}
                eyebrow={`Today's cram session · ${focus.course.subjectTitle}`}
                hrefOverride={cramHref}
                ctaLabel={activeCramDay.kind === 'unit-test' ? 'Start unit test →' : "Start today's cram →"}
              />
            ) : focus?.mission ? (
              <TodaysMissionCard
                subjectSlug={focus.course.subjectSlug}
                unitId={focus.mission.lesson.unitId}
                apTopic={focus.mission.lesson.ap_topic}
                lessonId={focus.mission.lesson.id}
                lessonTitle={focus.mission.lesson.title}
                reason={focus.mission.reason}
                xpReward={focus.mission.lesson.xp_reward}
                isDiagnostic={focus.mission.isDiagnostic}
                eyebrow={`Today's mission · ${focus.course.subjectTitle}`}
                footnote={
                  cramTableMissing
                    ? 'Note: Cram plans save on this device only until the cram_plans DB migration runs.'
                    : null
                }
              />
            ) : dbError ? (
              <section className="scorr-card" aria-labelledby="db-error-heading">
                <h2 id="db-error-heading" className="text-[1.4rem] font-extrabold">
                  Could not load subjects right now
                </h2>
                <p className="mt-2 text-[0.98rem] leading-[1.55]" style={{ color: 'var(--muted)' }}>
                  We hit a temporary database error loading your courses. Please refresh in a moment.
                </p>
              </section>
            ) : (
              <section className="scorr-card" aria-labelledby="no-lessons-heading">
                <h2 id="no-lessons-heading" className="text-[1.4rem] font-extrabold">
                  No live subjects yet
                </h2>
                <p className="mt-2 text-[0.98rem] leading-[1.55]" style={{ color: 'var(--muted)' }}>
                  There are no lessons available right now, so there is no mission to start.
                  If this stays empty, tell us through Support.
                </p>
              </section>
            )}

            <div className="grid content-start gap-[18px]">
              {homes.map((h) => (
                <SubjectCard key={h.course.subjectSlug} home={h} />
              ))}
            </div>
          </div>

          <StreakStrip streakDays={activity.streakDays} doneToday={activity.missionsToday > 0} />
        </div>

        <div className="mt-[34px] max-w-[640px]">
          <StudySquadCard />
        </div>

        <ComingSoonSubjects liveTitles={homes.map((h) => h.course.subjectTitle)} />
      </main>
    </div>
  )
}
