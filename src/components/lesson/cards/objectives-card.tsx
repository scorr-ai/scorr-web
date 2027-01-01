'use client'

import { useState } from 'react'
import { Headphones } from 'lucide-react'

interface ObjectivesCardProps {
  lessonTitle: string
  apTopic: string | null
  objectives: string[]
  estimatedMinutes: number
  xpReward: number
  podcastUrl: string | null
  onStart: () => void
}

export function ObjectivesCard({
  lessonTitle,
  apTopic,
  objectives,
  estimatedMinutes,
  xpReward,
  podcastUrl,
  onStart,
}: ObjectivesCardProps) {
  const [showAudio, setShowAudio] = useState(false)

  return (
    <div className="scorr-card space-y-5">
      <div>
        <p className="scorr-eyebrow">
          {apTopic ? `AP Topic ${apTopic}` : 'Lesson'}
        </p>
        <h2 className="mt-2 text-[clamp(1.7rem,4.8vw,2.4rem)] font-extrabold leading-[1.08]">
          {lessonTitle}
        </h2>
        <div className="mt-3.5 flex flex-wrap gap-2">
          <span className="scorr-chip">About {Math.min(7, estimatedMinutes)} minutes</span>
          <span className="scorr-chip">Earn up to +{xpReward} XP</span>
          <span className="scorr-chip">No reading wall</span>
        </div>
      </div>

      <div>
        <p className="text-[0.98rem] font-extrabold">In ~7 minutes you will…</p>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {objectives.slice(0, 3).map((obj, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-[14px] px-3.5 py-3 text-[0.94rem] font-semibold leading-[1.4]"
              style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
            >
              <span
                className="grid h-6 w-6 shrink-0 place-items-center rounded-[8px] font-extrabold"
                style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                aria-hidden="true"
              >
                ✓
              </span>
              <span>{obj}</span>
            </div>
          ))}
        </div>
      </div>

      {podcastUrl && (
        <div
          className="rounded-[14px] p-3.5"
          style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
        >
          <button
            type="button"
            onClick={() => setShowAudio((prev) => !prev)}
            className="flex min-h-[44px] w-full items-center justify-between text-left text-xs font-bold"
          >
            <span className="inline-flex items-center gap-2">
              <Headphones className="h-4 w-4" style={{ color: 'var(--teal)' }} aria-hidden="true" />
              Prefer to listen instead?
            </span>
            <span style={{ color: 'var(--teal)' }}>{showAudio ? 'Hide' : 'Play audio'}</span>
          </button>
          {showAudio && (
            <audio controls src={podcastUrl} className="mt-2 w-full">
              Your browser does not support audio playback.
            </audio>
          )}
        </div>
      )}

      <div className="scorr-sticky-cta">
        <button type="button" onClick={onStart} className="scorr-btn w-full">
          Start lesson →
        </button>
      </div>
    </div>
  )
}
