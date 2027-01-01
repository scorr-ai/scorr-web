'use client'

import { useEffect } from 'react'
import { BookOpen, X } from 'lucide-react'
import { ConceptNoteRenderer } from './concept-note-renderer'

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
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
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
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
      </header>

      <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
        <div className="scorr-card">
          <ConceptNoteRenderer conceptNote={conceptNote} />
        </div>
      </main>
    </div>
  )
}
