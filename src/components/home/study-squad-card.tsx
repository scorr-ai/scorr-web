// TODO: Wire study_squads / squad_members tables in Supabase so students can
// create or join a small squad and track shared weekly mission goals.
export function StudySquadCard() {
  return (
    <section aria-labelledby="study-squad-heading" className="scorr-card">
      <p className="scorr-eyebrow" style={{ color: 'var(--violet)' }}>
        Study squad
      </p>
      <h3 id="study-squad-heading" className="mt-1.5 text-[1.25rem] font-extrabold">
        Train with your people
      </h3>
      <p className="mt-1.5 text-[0.96rem] leading-[1.5]" style={{ color: 'var(--muted)' }}>
        You and up to three friends, one shared weekly goal. Everyone&apos;s progress counts toward
        the same bar — no rankings, and sharing is your choice.
      </p>

      <div
        className="mt-3.5 rounded-[14px] px-4 py-3.5"
        style={{ background: 'var(--violet-soft)' }}
      >
        <p className="text-[0.95rem] font-bold">Shared weekly goal: 0 / 1,200 XP</p>
        <div
          className="mt-2.5 h-2.5 overflow-hidden rounded-full"
          style={{ background: 'color-mix(in srgb, var(--violet) 18%, transparent)' }}
        >
          <i className="block h-full w-0 rounded-full" style={{ background: 'var(--violet)' }} />
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="scorr-btn scorr-btn-ghost !px-4 !py-2.5 !text-xs"
        >
          Invite friends (coming soon)
        </button>
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="scorr-btn scorr-btn-ghost !px-4 !py-2.5 !text-xs"
        >
          Join a squad
        </button>
      </div>
    </section>
  )
}
