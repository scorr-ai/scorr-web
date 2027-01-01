'use client'

import { useEffect, useRef, useState } from 'react'
import { BookOpen, Maximize2, Minimize2, X } from 'lucide-react'
import { ConceptNoteRenderer } from './concept-note-renderer'
import { LessonDiagram } from './lesson-diagrams'
import { getLearnTryBitesForLesson, normalizeApTopicKey } from '@/lib/lesson/learn-and-try'

interface DeepDiveModalProps {
  open: boolean
  onClose: () => void
  subjectSlug: string
  lessonTitle: string
  apTopic: string | null
  conceptNote: string
}

export function DeepDiveModal({
  open,
  onClose,
  subjectSlug,
  lessonTitle,
  apTopic,
  conceptNote,
}: DeepDiveModalProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onFsChange() {
      if (!document.fullscreenElement) setIsFullscreen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {})
        }
        onClose()
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  async function toggleFullscreen() {
    if (isFullscreen) {
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {})
      }
      setIsFullscreen(false)
      return
    }
    setIsFullscreen(true)
    if (containerRef.current?.requestFullscreen) {
      try {
        await containerRef.current.requestFullscreen()
      } catch {
        // Already maximized as fixed overlay
      }
    }
  }

  if (!open) return null

  const bites = getLearnTryBitesForLesson(apTopic, subjectSlug)
  const topicKey = normalizeApTopicKey(apTopic)

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="deep-dive-title"
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ background: 'var(--bg)' }}
    >
      <header
        className="sticky top-0 z-10 border-b backdrop-blur-md"
        style={{
          background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-[var(--lesson-max)] items-center justify-between gap-3 px-4 py-3 min-[900px]:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <BookOpen className="h-5 w-5 shrink-0" style={{ color: 'var(--teal)' }} aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[0.72rem] font-extrabold uppercase tracking-wider" style={{ color: 'var(--teal)' }}>
                Optional deep dive · not part of 7-min mission
              </p>
              <h1 id="deep-dive-title" className="truncate text-base font-extrabold">
                {apTopic ? `${apTopic} · ` : ''}
                {lessonTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold"
              style={{
                background: 'var(--card)',
                border: '1.5px solid var(--line)',
                color: 'var(--ink)',
              }}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  <span>Exit full screen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  <span>Full screen</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close deep dive"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
              style={{
                background: 'var(--card)',
                border: '1.5px solid var(--line)',
                color: 'var(--ink)',
              }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Back to lesson</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[var(--lesson-max)] px-4 py-8 min-[900px]:px-6">
        <div className="scorr-card space-y-8">
          {bites.length > 0 ? (
            <section aria-label="Visual models and worked examples" className="space-y-6">
              <div className="border-b pb-3" style={{ borderColor: 'var(--line)' }}>
                <p className="scorr-eyebrow">Visual models &amp; worked examples</p>
                <h2 className="mt-1 text-lg font-extrabold">Step-by-step breakdown</h2>
              </div>
              <div className="grid grid-cols-1 gap-6 min-[900px]:grid-cols-2">
                {bites.map((bite, idx) => (
                  <article
                    key={bite.id}
                    className="space-y-4 rounded-[18px] p-5"
                    style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}
                  >
                    <div>
                      <span
                        className="inline-block rounded-full px-2.5 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wider"
                        style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                      >
                        Model {idx + 1}
                      </span>
                      <h3 className="mt-2 text-base font-extrabold">{bite.title}</h3>
                      <p className="mt-1 max-w-[72ch] text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                        {bite.summary}
                      </p>
                    </div>

                    <div className="overflow-x-auto rounded-[14px] p-3" style={{ background: 'var(--card)', border: '1px solid var(--line)' }}>
                      <LessonDiagram id={bite.diagram} />
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--violet)' }}>
                        Worked example: {bite.workedExample.prompt}
                      </p>
                      <ol className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink)' }}>
                        {bite.workedExample.steps.map((st, sIdx) => (
                          <li key={sIdx} className="max-w-[72ch] rounded-lg px-2.5 py-1.5" style={{ background: 'var(--card)' }}>
                            <span className="font-extrabold" style={{ color: 'var(--teal)' }}>{st.label}: </span>
                            <span>{st.text}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : topicKey === '2.6' ? (
            <div className="rounded-[18px] p-4" style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}>
              <LessonDiagram id="universal-gravitation" />
            </div>
          ) : null}

          <div className="max-w-[72ch]">
            <ConceptNoteRenderer conceptNote={conceptNote} />
          </div>
        </div>
      </main>
    </div>
  )
}
