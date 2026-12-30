import type { EstimatedApScore } from '@/lib/scoring/estimate-ap-score'

interface ScoreHeroProps {
  score: EstimatedApScore
  daysToExam: number
}

export function ScoreHero({ score, daysToExam }: ScoreHeroProps) {
  const band = score.band ?? 1

  return (
    <section aria-labelledby="score-hero-heading" className="scorr-score-card">
      <div className="relative z-[1] flex justify-between gap-3.5">
        <div>
          <p className="scorr-eyebrow" style={{ color: '#5eead4' }}>
            AP Physics 1 · predicted score
          </p>

          {score.hasData && score.band !== null ? (
            <div className="mt-2.5 flex items-baseline gap-3.5">
              <span
                id="score-hero-heading"
                className="text-[5.2rem] font-extrabold leading-[0.95]"
              >
                {score.band}
              </span>
              {score.nextBand !== null && (
                <>
                  <span className="text-[1.8rem] font-extrabold" style={{ color: '#5eead4' }} aria-hidden="true">
                    →
                  </span>
                  <span className="text-[2.6rem] font-extrabold" style={{ color: '#5eead4' }}>
                    {score.nextBand}
                  </span>
                </>
              )}
              <span
                className="max-w-[15ch] text-[0.92rem] font-semibold leading-[1.35]"
                style={{ color: 'var(--on-navy-muted)' }}
              >
                {score.nextBand !== null ? 'within reach by May' : 'top AP band'}
              </span>
            </div>
          ) : (
            <div className="mt-2.5">
              <h2
                id="score-hero-heading"
                className="text-[2rem] font-extrabold leading-[1.1]"
              >
                Find your starting score
              </h2>
              <p
                className="mt-2 text-[0.95rem] font-medium"
                style={{ color: 'var(--on-navy-muted)' }}
              >
                Complete today&apos;s 7-minute check to unlock your first AP score estimate.
              </p>
            </div>
          )}
        </div>

        <div className="shrink-0 text-right">
          <b className="block text-[1.5rem] leading-none">{daysToExam}</b>
          <span
            className="text-[0.8rem] font-semibold"
            style={{ color: 'var(--on-navy-muted)' }}
          >
            days to May
            <br />
            exam season
          </span>
        </div>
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
          className="relative z-[1] mt-4 text-[0.93rem] leading-[1.5]"
          style={{ color: 'var(--on-navy-muted)' }}
        >
          You&apos;re tracking at{' '}
          <b style={{ color: 'var(--on-navy)' }}>{score.rawScore.toFixed(1)}</b>.
          Average mastery across attempted lessons:{' '}
          <b style={{ color: 'var(--on-navy)' }}>{score.averageMasteryPct}%</b>.
        </p>
      )}

      <p
        className="relative z-[1] mt-auto pt-3.5 text-[0.78rem]"
        style={{ color: 'var(--on-navy-muted)' }}
      >
        Estimate from your practice so far — it sharpens every time you train.
      </p>
    </section>
  )
}
