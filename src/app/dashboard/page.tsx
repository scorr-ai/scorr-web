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
  const scoreByLesson = new Map(
    progressRows.map((r) => {
      const raw = r.score ?? 0
      return [r.lesson_id, raw > 0 && raw <= 10 ? raw * 10 : Math.min(100, raw)]
    })
  )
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

      <main className="mx-auto max-w-[1280px] px-4 pb-14 min-[861px]:px-6">
        {/* Compact Hero */}
        <div className="pt-5 pb-1">
          <h1 className="text-[1.45rem] font-extrabold tracking-tight sm:text-[1.75rem]">
            Train <span style={{ color: 'var(--teal)' }}>7 minutes</span> today.
          </h1>

          {/* Hero Grid: Score Hero + Today's Mission */}
          <div className="mt-4 grid grid-cols-1 items-start gap-[18px] min-[861px]:grid-cols-[1.2fr_1fr]">
            <ScoreHero score={estimatedScore} daysToExam={daysToExam} />

            {missionLesson ? (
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
            ) : (
              <section className="scorr-card" aria-labelledby="no-lessons-heading">
                <p className="scorr-eyebrow">AP Physics 1</p>
                <h2 id="no-lessons-heading" className="mt-1.5 text-[1.4rem] font-extrabold">
                  Lessons are being loaded
                </h2>
                <p className="mt-2 text-[0.98rem] leading-[1.55]" style={{ color: 'var(--muted)' }}>
                  No lessons are available for your account yet, so there is no
                  mission to start. Refresh in a moment — if this stays empty,
                  tell us through Support and we will check your course setup.
                </p>
              </section>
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
        <section className="mt-[34px] grid grid-cols-1 items-start gap-[18px] min-[861px]:grid-cols-2">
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
