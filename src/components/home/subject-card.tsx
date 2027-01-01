import Link from 'next/link'
import type { SubjectHome } from '@/lib/subject/build-subject-home'

/** One live subject on the all-subjects dashboard. */
export function SubjectCard({ home }: { home: SubjectHome }) {
  const { course, estimatedScore, completedCount, totalLessons } = home
  const unitCount = course.units.filter((u) => u.lessons.length > 0).length
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0
  const hasScore = estimatedScore.hasData && estimatedScore.band !== null

  return (
    <article className="scorr-card flex flex-col" aria-labelledby={`subject-${course.subjectSlug}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="scorr-eyebrow">Live subject</p>
          <h3
            id={`subject-${course.subjectSlug}`}
            className="mt-1 text-[1.35rem] font-extrabold leading-tight"
          >
            {course.subjectTitle}
          </h3>
        </div>
        <div
          className="shrink-0 rounded-[16px] px-3.5 py-2 text-center"
          style={{ background: hasScore ? 'var(--mint)' : 'var(--card2)', border: '1px solid var(--line)' }}
        >
          {hasScore ? (
            <>
              <b className="scorr-mono block text-[1.9rem] leading-none" style={{ color: 'var(--teal)' }}>
                {estimatedScore.band}
              </b>
              <span className="mt-0.5 block text-[0.7rem] font-bold" style={{ color: 'var(--muted)' }}>
                est. AP score
              </span>
            </>
          ) : (
            <span className="block max-w-[9ch] text-[0.74rem] font-bold leading-tight" style={{ color: 'var(--muted)' }}>
              No estimate yet
            </span>
          )}
        </div>
      </div>

      <p className="mt-3 text-[0.92rem] font-semibold" style={{ color: 'var(--muted)' }}>
        {completedCount} of {totalLessons} lessons · {unitCount} unit{unitCount === 1 ? '' : 's'}
      </p>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full"
        style={{ background: 'var(--line)' }}
        role="progressbar"
        aria-label={`${course.subjectTitle} lessons complete`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, var(--teal-bright), #2dd4bf)' }}
        />
      </div>

      {hasScore || !home.mission ? (
        <Link href={`/subjects/${course.subjectSlug}`} className="scorr-btn mt-5 w-full">
          Continue {course.subjectTitle} →
        </Link>
      ) : (
        <div className="mt-5 flex flex-col gap-2">
          <Link
            href={`/learn/${course.subjectSlug}/${home.mission.lesson.unitId}/${home.mission.lesson.id}`}
            className="scorr-btn w-full"
          >
            Take the 7-minute check →
          </Link>
          <Link
            href={`/subjects/${course.subjectSlug}`}
            className="text-center text-xs font-bold hover:underline"
            style={{ color: 'var(--muted)' }}
          >
            View {course.subjectTitle} units →
          </Link>
        </div>
      )}
    </article>
  )
}
