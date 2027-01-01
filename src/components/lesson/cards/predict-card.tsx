'use client'

import { useState } from 'react'

export interface PredictPrompt {
  question: string
  options: string[]
  correctIndex: number
  takeaway: string
}

interface PredictCardProps {
  prompt: PredictPrompt
  onContinue: () => void
}

export function PredictCard({ prompt, onContinue }: PredictCardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const answered = selected !== null || revealed

  return (
    <div className="scorr-card space-y-5">
      <span
        className="inline-flex items-center rounded-full px-3 py-1.5 text-[0.78rem] font-extrabold uppercase tracking-[0.12em]"
        style={{ background: 'var(--violet-soft)', color: 'var(--violet)' }}
      >
        1 · Predict first
      </span>

      <div>
        <h2 className="text-[clamp(1.4rem,4.4vw,1.9rem)] font-extrabold leading-[1.18]">
          {prompt.question}
        </h2>
        <p className="mt-2.5 text-[0.98rem] leading-[1.55]" style={{ color: 'var(--muted)' }}>
          Commit to a guess before any definitions. No penalty for being wrong.
        </p>
      </div>

      <div className="grid gap-2.5" role="radiogroup" aria-label="Prediction choices">
        {prompt.options.map((opt, idx) => {
          const isSelected = selected === idx
          const isCorrect = idx === prompt.correctIndex

          let border = 'var(--line)'
          let bg = 'var(--card2)'
          let keyBg = 'var(--card)'
          let keyFg = 'var(--ink)'

          if (answered) {
            if (isCorrect) {
              border = 'var(--green)'
              bg = 'var(--green-soft)'
              keyBg = 'var(--green)'
              keyFg = '#fff'
            } else if (isSelected) {
              border = 'var(--coral)'
              bg = 'var(--coral-soft)'
              keyBg = 'var(--coral)'
              keyFg = '#fff'
            }
          }

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={answered}
              onClick={() => setSelected(idx)}
              className="flex min-h-[48px] w-full items-start gap-3 rounded-[14px] px-4 py-3.5 text-left text-[0.99rem] font-semibold leading-[1.4] transition-colors"
              style={{
                background: bg,
                border: `1.5px solid ${border}`,
                color: 'var(--ink)',
              }}
            >
              <span
                className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[8px] text-[0.82rem] font-extrabold"
                style={{
                  background: keyBg,
                  color: keyFg,
                  border: `1.5px solid ${border}`,
                }}
              >
                {String.fromCharCode(65 + idx)}
              </span>
              <span>{opt}</span>
            </button>
          )
        })}
      </div>

      {!answered && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="min-h-[44px] text-left text-xs font-extrabold"
          style={{ color: 'var(--violet)' }}
        >
          I don&apos;t know yet — show me
        </button>
      )}

      {answered && (
        <div
          className="rounded-[14px] px-4 py-3.5 text-[0.96rem] leading-[1.55]"
          style={{
            background:
              selected === prompt.correctIndex ? 'var(--green-soft)' : 'var(--amber-soft)',
          }}
          role="status"
        >
          <b className="mb-1 block">
            {selected === prompt.correctIndex
              ? 'Exactly right.'
              : selected === null
                ? 'Here is the key idea:'
                : 'Good guess — here is the key idea:'}
          </b>
          {prompt.takeaway}
        </div>
      )}

      <div className="scorr-sticky-cta">
        <button
          type="button"
          disabled={!answered}
          onClick={onContinue}
          className="scorr-btn w-full"
        >
          {answered ? 'Continue →' : 'Pick a prediction to continue'}
        </button>
      </div>
    </div>
  )
}
