'use client'

import { useEffect } from 'react'
import { X, BookOpen } from 'lucide-react'
import { InlineMath } from './inline-math'

interface EquationSheetDrawerProps {
  open: boolean
  onClose: () => void
}

const SECTIONS = [
  {
    title: 'Unit 3 · Work, Energy & Power',
    items: [
      { label: 'Translational Kinetic Energy', eq: '$K = \\tfrac{1}{2}mv^2$' },
      { label: 'Work by Constant Force', eq: '$W = F_{\\parallel} d = Fd\\cos\\theta$' },
      { label: 'Work from Force–Position Graph', eq: '$W = \\text{signed area under } F(x)$' },
      { label: 'Work–Energy Theorem (Single Object)', eq: '$W_{\\text{net}} = \\Delta K = K_f - K_i$' },
      { label: 'Gravitational Potential Energy (Near Earth)', eq: '$\\Delta U_g = mg\\Delta y$' },
      { label: 'Elastic (Spring) Potential Energy', eq: '$U_s = \\tfrac{1}{2}kx^2$' },
      { label: 'System Energy Conservation', eq: '$\\Delta E_{\\text{sys}} = \\Delta K + \\Delta U_g + \\Delta U_s + \\Delta E_{\\text{th}} = W_{\\text{ext}}$' },
      { label: 'Thermal Energy Dissipated by Friction', eq: '$\\Delta E_{\\text{th}} = f_k d = \\mu_k N d$' },
      { label: 'Average & Instantaneous Power', eq: '$P_{\\text{avg}} = \\dfrac{\\Delta E}{\\Delta t} = \\dfrac{W}{\\Delta t}, \\quad P = F_{\\parallel} v = Fv\\cos\\theta$' },
    ],
  },
  {
    title: 'Helpful Mechanics & Geometry Checks',
    items: [
      { label: 'Newton’s Second Law', eq: '$\\vec{a}_{\\text{sys}} = \\dfrac{\\sum \\vec{F}_{\\text{ext}}}{m_{\\text{sys}}}$' },
      { label: 'Incline Components (Angle θ)', eq: '$F_{g\\parallel} = mg\\sin\\theta, \\quad N = mg\\cos\\theta$' },
      { label: 'Ramp Height vs. Ramp Distance', eq: '$h = D\\sin\\theta \\iff D = \\dfrac{h}{\\sin\\theta}$' },
      { label: 'Kinetic Friction Magnitude', eq: '$f_k = \\mu_k N$' },
    ],
  },
]

export function EquationSheetDrawer({ open, onClose }: EquationSheetDrawerProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ background: 'rgba(11, 17, 32, 0.62)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="AP Physics 1 Reference Sheet"
    >
      <div
        className="flex h-full w-full max-w-[460px] flex-col overflow-hidden border-l"
        style={{
          background: 'var(--card)',
          borderColor: 'var(--line)',
          boxShadow: 'var(--shadow)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5" style={{ color: 'var(--teal)' }} />
            <div>
              <h2 className="text-[1.02rem] font-extrabold" style={{ color: 'var(--ink)' }}>
                AP Physics 1 Reference Sheet
              </h2>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Unit 3 · Work, Energy &amp; Power + Mechanics
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl border transition-colors"
            style={{
              background: 'var(--card2)',
              borderColor: 'var(--line)',
              color: 'var(--ink)',
            }}
            aria-label="Close reference sheet"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {SECTIONS.map((sec) => (
            <div key={sec.title}>
              <p className="scorr-eyebrow mb-3">{sec.title}</p>
              <div className="space-y-2.5">
                {sec.items.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border px-4 py-3"
                    style={{
                      background: 'var(--card2)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                      {item.label}
                    </div>
                    <div className="mt-1 text-[0.98rem]" style={{ color: 'var(--ink)' }}>
                      <InlineMath text={item.eq} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
