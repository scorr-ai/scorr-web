import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCourseStructure } from '@/lib/queries/course'
import { getDailyActivitySummary, getHomeProgress } from '@/lib/queries/home'
import { getDaysUntilExam } from '@/lib/config/exam'
import { estimateApScore } from '@/lib/scoring/estimate-ap-score'
import { HomeHeader } from '@/components/home/home-header'
import { ScoreHero } from '@/components/home/score-hero'
import { TodaysMissionCard } from '@/components/home/todays-mission-card'
import { StreakStrip } from '@/components/home/streak-strip'
import {
  MistakeNotebookCard,
  type WeakConceptItem,
} from '@/components/home/mistake-notebook-card'
import { MasteryMap } from '@/components/home/mastery-map'
import { StudySquadCard } from '@/components/home/study-squad-card'
import { CramModeCard, type CramUnitOption } from '@/components/home/cram-mode-card'
import { ComingSoonSubjects } from '@/components/home/coming-soon-subjects'

export const dynamic = 'force-dynamic'

function getStudentInitials(user: {
  email?: string | null
  user_metadata?: { full_name?: string; name?: string }
}): string {
  const name = user.user_metadata?.full_name ?? user.user_metadata?.name
  if (name && name.trim().length > 0) {
    const parts = name.trim().split(/\s+/)
    return parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : parts[0].slice(0, 2).toUpperCase()
  }
  const handle = (user.email ?? 'ST').split('@')[0]
  return handle.slice(0, 2).toUpperCase()
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  const subjectSlug = 'ap-physics-1'
  const [course, progressRows, activity] = await Promise.all([
    getCourseStructure(subjectSlug, user.id),
    getHomeProgress(user.id),
    getDailyActivitySummary(user.id),
  ])

  const units = course?.units ?? []
  const allLessons = units.flatMap((u) =>
    u.lessons.map((l) => ({ ...l, unitId: u.id, unitTitle: u.title }))
  )

  const totalXp = progressRows.reduce((sum, r) => sum + (r.xp_earned ?? 0), 0)
  const scoreByLesson = new Map(progressRows.map((r) => [r.lesson_id, r.score ?? 0]))
  const estimatedScore = estimateApScore(allLessons.length, progressRows)
  const daysToExam = getDaysUntilExam()

  const lessonLookup = new Map(allLessons.map((l) => [l.id, l]))
  const weakItems: WeakConceptItem[] = []
  const seenWeakKeys = new Set<string>()
  for (const row of progressRows) {
    const lessonMeta = lessonLookup.get(row.lesson_id)
    if (!lessonMeta || !Array.isArray(row.weak_concepts)) continue
    for (const concept of row.weak_concepts) {
      const clean = concept?.trim()
      if (!clean) continue
      const key = `${row.lesson_id}::${clean.toLowerCase()}`
      if (seenWeakKeys.has(key)) continue
      seenWeakKeys.add(key)
      weakItems.push({
        concept: clean,
        lessonId: row.lesson_id,
        unitId: lessonMeta.unitId,
        lessonTitle: lessonMeta.title,
      })
    }
  }

  const nextIncomplete = allLessons.find((l) => !l.isCompleted)
  const weakResurface =
    weakItems.length > 0 ? lessonLookup.get(weakItems[0].lessonId) : undefined

  const missionLesson = nextIncomplete ?? weakResurface ?? allLessons[0]
  const missionReason = !estimatedScore.hasData
    ? 'Take this 7-minute check to get your first AP score estimate.'
    : nextIncomplete
    ? weakItems.length > 0 && weakResurface?.id === nextIncomplete.id
      ? `Resurfaced to fix: ${weakItems[0].concept}`
      : 'Next in your AP Physics 1 sequence.'
    : weakItems.length > 0
    ? `Targeted review for: ${weakItems[0].concept}`
    : 'All lessons complete — run a quick refresher to stay sharp.'

  const firstLesson = allLessons[0]
  const cramUnits: CramUnitOption[] = units
    .filter((u) => u.lessons.length > 0)
    .map((u) => {
      const nextInUnit = u.lessons.find((l) => !l.isCompleted) ?? u.lessons[0]
      return {
        id: u.id,
        title: u.title,
        targetLessonId: nextInUnit.id,
      }
    })

  return (
    <div className="min-h-screen">
      <HomeHeader
        initials={getStudentInitials(user)}
        streakDays={activity.streakDays}
        totalXp={totalXp}
      />

      <main className="mx-auto max-w-[1120px] px-[18px] pb-14">
        {/* Hero */}
        <div className="pt-[30px] pb-1.5">
          <h1 className="max-w-[15ch] text-[clamp(2rem,5.4vw,3.3rem)] font-extrabold leading-[1.04]">
            Know your score. Train{' '}
            <span style={{ color: 'var(--teal)' }}>7 minutes</span> a day. Watch it move.
          </h1>
          <p
            className="mt-3 max-w-[52ch] text-[1.06rem] font-medium leading-[1.5]"
            style={{ color: 'var(--muted)' }}
          >
            AP Physics 1 is your only job here. No course library to browse, no chat box. One
            mission, picked for you, every day.
          </p>

          {/* Open Lesson Banner */}
          {firstLesson && (
            <div
              className="mt-[22px] flex flex-wrap items-center gap-4 rounded-[18px] px-[18px] py-4"
              style={{
                background: 'var(--mint)',
                border: '1.5px solid var(--teal-bright)',
              }}
            >
              <div className="min-w-[230px] flex-1">
                <p className="scorr-eyebrow">
                  Lesson view · {firstLesson.unitTitle}
                  {firstLesson.ap_topic ? ` · Topic ${firstLesson.ap_topic}` : ''}
                </p>
                <h2 className="mt-0.5 text-[1.22rem] font-extrabold">
                  {firstLesson.title}
                </h2>
                <p className="mt-0.5 text-[0.93rem] font-semibold" style={{ color: 'var(--muted)' }}>
                  Predict, play with the simulation, quick checks, boss FRQ. About 7 minutes.
                </p>
              </div>
              <Link
                href={`/learn/${subjectSlug}/${firstLesson.unitId}/${firstLesson.id}`}
                className="scorr-btn ml-auto max-[560px]:ml-0 max-[560px]:w-full"
              >
                Open lesson →
              </Link>
            </div>
          )}

          {/* Hero Grid: Score Hero + Today's Mission */}
          <div className="mt-[26px] grid grid-cols-1 gap-[18px] min-[861px]:grid-cols-[1.25fr_1fr]">
            <ScoreHero score={estimatedScore} daysToExam={daysToExam} />

            {missionLesson && (
              <TodaysMissionCard
                subjectSlug={subjectSlug}
                unitId={missionLesson.unitId}
                apTopic={missionLesson.ap_topic}
                lessonId={missionLesson.id}
                lessonTitle={missionLesson.title}
                reason={missionReason}
                xpReward={missionLesson.xp_reward}
                isDiagnostic={!estimatedScore.hasData}
              />
            )}
          </div>

          <StreakStrip
            streakDays={activity.streakDays}
            doneToday={activity.missionsToday > 0}
          />
        </div>

        {/* Mastery Map */}
        {units.length > 0 && (
          <MasteryMap
            subjectSlug={subjectSlug}
            units={units}
            currentLessonId={missionLesson?.id ?? null}
            scoreByLesson={scoreByLesson}
          />
        )}

        {/* Mistake Notebook + Study Squad & Cram Mode */}
        <section className="mt-[34px] grid grid-cols-1 gap-[18px] min-[861px]:grid-cols-2">
          <MistakeNotebookCard subjectSlug={subjectSlug} items={weakItems} />
          <div className="grid content-start gap-[18px]">
            <StudySquadCard />
            {cramUnits.length > 0 && (
              <CramModeCard subjectSlug={subjectSlug} units={cramUnits} />
            )}
          </div>
        </section>

        <ComingSoonSubjects />
      </main>
    </div>
  )
}
