'use client'

import { useEffect, useRef, useState } from 'react'
import { BookOpen, Maximize2, Minimize2, X } from 'lucide-react'
import { ConceptNoteRenderer } from './concept-note-renderer'
import { LessonDiagram } from './lesson-diagrams'
import { normalizeApTopicKey } from '@/lib/lesson/learn-and-try'

interface DeepDiveModalProps {
  open: boolean
  onClose: () => void
  lessonTitle: string
  apTopic: string | null
  conceptNote: string
}

export function DeepDiveModal({
  open,
  onClose,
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
        <div className="scorr-card space-y-6">
          {normalizeApTopicKey(apTopic) === '2.6' && (
            <div className="rounded-[18px] p-4" style={{ background: 'var(--card2)', border: '1px solid var(--line)' }}>
              <LessonDiagram id="universal-gravitation" />
            </div>
          )}
          <ConceptNoteRenderer conceptNote={conceptNote} />
        </div>
      </main>
    </div>
  )
}
