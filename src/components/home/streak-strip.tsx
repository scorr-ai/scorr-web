import { Flame } from 'lucide-react'

interface StreakStripProps {
  streakDays: number
  doneToday: boolean
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export function StreakStrip({ streakDays, doneToday }: StreakStripProps) {
  const todayIdx = (new Date().getDay() + 6) % 7

  return (
    <div className="scorr-card mt-[18px] flex flex-wrap items-center gap-5">
      <div className="flex items-center gap-3">
        <Flame className="h-[38px] w-[38px]" style={{ color: 'var(--amber)' }} aria-hidden="true" />
        <div>
          <b className="block text-[1.7rem] leading-none">{streakDays}-day streak</b>
          <span className="text-[0.88rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {doneToday
              ? "Today's streak secured — keep going or finish today's mission"
              : `Train today to make it ${streakDays + 1}`}
          </span>
        </div>
      </div>

      <div className="ml-auto flex gap-2 max-[560px]:ml-0" aria-label="This week">
        {DAY_SHORT.map((letter, i) => {
          const isToday = i === todayIdx
          const lastActiveIdx = doneToday ? todayIdx : todayIdx - 1
          const isDone =
            streakDays > 0 && i <= lastActiveIdx && i > lastActiveIdx - streakDays
          return (
            <div
              key={DAY_LABELS[i]}
              className="text-center"
              aria-label={`${DAY_LABELS[i]}${isToday ? ' (today)' : ''}${isDone ? ': trained' : ''}`}
            >
              <i
                className="grid h-10 w-10 place-items-center rounded-full text-[0.85rem] font-extrabold not-italic max-[560px]:h-9 max-[560px]:w-9"
                style={
                  isDone
                    ? {
                        background: 'var(--amber-soft)',
                        border: '1.5px solid var(--amber)',
                        color: 'var(--amber)',
                      }
                    : isToday
                    ? {
                        background: 'var(--mint)',
                        border: '2px solid var(--teal)',
                        color: 'var(--teal)',
                      }
                    : {
                        background: 'var(--card2)',
                        border: '1.5px dashed var(--line)',
                        color: 'var(--muted)',
                      }
                }
              >
                {isDone ? '✓' : letter}
              </i>
              <span
                className="mt-1 block text-[0.72rem] font-bold"
                style={{ color: 'var(--muted)' }}
              >
                {DAY_LABELS[i]}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
