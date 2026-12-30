export function StudySquadCard() {
  return (
    <section aria-labelledby="study-squad-heading" className="scorr-card">
      <p className="scorr-eyebrow" style={{ color: 'var(--violet)' }}>
        Study squad
      </p>
      <h3 id="study-squad-heading" className="mt-1.5 text-[1.15rem] font-extrabold">
        Study squads are coming — train solo for now
      </h3>
      <p className="mt-1 text-[0.92rem] leading-[1.5]" style={{ color: 'var(--muted)' }}>
        Soon you&apos;ll be able to team up with friends around a shared weekly goal with no public rankings.
      </p>
    </section>
  )
}
