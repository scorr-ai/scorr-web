import type { EstimatedApScore } from '@/lib/scoring/estimate-ap-score'

interface ScoreHeroProps {
  score: EstimatedApScore
  /** null when no confirmed exam date exists for this subject */
  daysToExam: number | null
  subjectTitle: string
}

export function ScoreHero({ score, daysToExam, subjectTitle }: ScoreHeroProps) {
  const band = score.band ?? 1

  return (
    <section aria-labelledby="score-hero-heading" className="scorr-score-card">
      <div className="relative z-[1] flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="scorr-eyebrow" style={{ color: '#5eead4' }}>
            {subjectTitle} · predicted score
          </p>

          {score.hasData && score.band !== null ? (
            <div className="mt-2.5 flex flex-wrap items-baseline gap-3">
              <span
                id="score-hero-heading"
                className="text-[4.5rem] font-extrabold leading-[0.95]"
              >
                {score.band}
              </span>
              {score.nextBand !== null && score.scoredLessonsCount >= 3 && (
                <>
                  <span className="text-[1.6rem] font-extrabold" style={{ color: '#5eead4' }} aria-hidden="true">
                    →
                  </span>
                  <span className="text-[2.4rem] font-extrabold" style={{ color: '#5eead4' }}>
                    {score.nextBand}
                  </span>
                </>
              )}
              <span
                className="text-[0.9rem] font-semibold leading-[1.35]"
                style={{ color: 'var(--on-navy-muted)' }}
              >
                {score.scoredLessonsCount < 3
                  ? `early estimate (${score.scoredLessonsCount} of ${score.totalLessonsCount} lessons)`
                  : score.nextBand !== null
                  ? 'within reach by May'
                  : 'top AP band'}
              </span>
            </div>
          ) : (
            <div className="mt-2.5">
              <h2
                id="score-hero-heading"
                className="text-[1.85rem] font-extrabold leading-[1.12]"
              >
                Find your starting score
              </h2>
              <p
                className="mt-1.5 max-w-[42ch] text-[0.94rem] font-medium"
                style={{ color: 'var(--on-navy-muted)' }}
              >
                Complete today&apos;s 7-minute check to unlock your first AP score estimate.
              </p>
            </div>
          )}
        </div>

        {daysToExam !== null && daysToExam > 0 && (
          <div
            className="shrink-0 rounded-2xl px-3 py-2 text-right"
            style={{ background: 'rgba(255,255,255,0.08)' }}
          >
            <b className="scorr-mono block text-[1.35rem] leading-none">{daysToExam}</b>
            <span
              className="mt-1 block text-[0.75rem] font-semibold leading-tight"
              style={{ color: 'var(--on-navy-muted)' }}
            >
              days to exam
            </span>
          </div>
        )}
      </div>

      {/* 5-segment AP scale */}
      <div className="relative z-[1] mt-5 flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => {
          const isOn = score.hasData && n < band
          const isPartial = score.hasData && n === band
          return (
            <i
              key={n}
              className="h-2.5 flex-1 rounded-full"
              style={{
                background: isOn
                  ? '#2dd4bf'
                  : isPartial
                  ? `linear-gradient(90deg, #2dd4bf ${score.progressToNextPct}%, rgba(255,255,255,0.16) ${score.progressToNextPct}%)`
                  : 'rgba(255,255,255,0.16)',
              }}
            />
          )
        })}
      </div>
      <div
        className="relative z-[1] mt-1.5 flex justify-between text-[0.78rem] font-bold"
        style={{ color: 'var(--on-navy-muted)' }}
        aria-hidden="true"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n}>
            {score.hasData && n === band
              ? `${n} · you`
              : score.hasData && n === score.nextBand
              ? `${n} · goal`
              : n}
          </span>
        ))}
      </div>

      {score.hasData && score.rawScore !== null && (
        <p
          className="relative z-[1] mt-3.5 text-[0.92rem] leading-[1.5]"
          style={{ color: 'var(--on-navy-muted)' }}
        >
          Tracking at <b style={{ color: 'var(--on-navy)' }}>{score.rawScore.toFixed(1)}</b> ·{' '}
          <b style={{ color: 'var(--on-navy)' }}>{score.averageMasteryPct}%</b> avg mastery
          <span className="ml-1">
            (based on {score.scoredLessonsCount} of {score.totalLessonsCount} lessons).
          </span>
        </p>
      )}

      <p
        className="relative z-[1] mt-2.5 text-[0.78rem]"
        style={{ color: 'var(--on-navy-muted)' }}
      >
        {score.hasData && score.scoredLessonsCount < 3
          ? 'Early estimate — confidence is low until you complete at least 3 lessons.'
          : 'Estimate from your practice so far — sharpens every time you train.'}
      </p>
    </section>
  )
}
