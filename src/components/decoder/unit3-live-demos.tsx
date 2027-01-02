'use client'

import { useState } from 'react'
import { RotateCcw } from 'lucide-react'

/**
 * Interactive live physics demos — one bespoke, tactile lab per Unit 3 archetype.
 * Designed to build intuition from 0% BEFORE attempting the hard AP MCQ/FRQ.
 */
export function Unit3LiveDemo({ archetypeId }: { archetypeId: string }) {
  switch (archetypeId) {
    case 'u3-a1':
      return <SystemBoundaryDemo />
    case 'u3-a2':
      return <FxAreaScannerDemo />
    case 'u3-a3':
      return <SpringRampAngleDemo />
    case 'u3-a4':
      return <ConstantPowerDemo />
    case 'u3-a5':
      return <RampRoughSpringDemo />
    default:
      return null
  }
}

/* ── DEMO 1: System Boundary Switcher (S1 Crate Only vs S2 Crate+Ramp+Earth) ── */
function SystemBoundaryDemo() {
  const [progress, setProgress] = useState(0) // 0 to 100% down the ramp
  const [system, setSystem] = useState<'S1' | 'S2'>('S1')

  const totalUg0 = 100 // J (e.g. m=2kg, g=10, H=5m)
  const frac = progress / 100
  const ug = totalUg0 * (1 - frac)
  const eth = 35 * frac // friction dissipates 35 J by bottom
  const k = 65 * frac // crate arrives with 65 J of KE
  const wExt = system === 'S1' ? k : 0
  const deltaE = system === 'S1' ? k : 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-xl border p-1"
          style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
        >
          <button
            type="button"
            onClick={() => setSystem('S1')}
            className="min-h-[38px] rounded-lg px-3 text-xs font-extrabold transition-colors"
            style={{
              background: system === 'S1' ? 'var(--violet)' : 'transparent',
              color: system === 'S1' ? '#ffffff' : 'var(--muted)',
            }}
          >
            System S1: Crate Only
          </button>
          <button
            type="button"
            onClick={() => setSystem('S2')}
            className="min-h-[38px] rounded-lg px-3 text-xs font-extrabold transition-colors"
            style={{
              background: system === 'S2' ? 'var(--teal)' : 'transparent',
              color: system === 'S2' ? '#ffffff' : 'var(--muted)',
            }}
          >
            System S2: Crate + Ramp + Earth
          </button>
        </div>
        <button
          type="button"
          onClick={() => setProgress(0)}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-3 text-xs font-bold"
          style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--muted)' }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Live ramp + dashed boundary + energy bars */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border p-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <svg viewBox="0 0 300 150" className="w-full max-h-[165px]">
            <line x1="20" y1="132" x2="280" y2="132" stroke="var(--ink)" strokeWidth="2" />
            <polygon points="45,132 45,35 245,132" fill="var(--card2)" stroke="var(--ink)" strokeWidth="1.8" />
            {/* System S2 dashed box around everything */}
            {system === 'S2' && (
              <rect
                x="14"
                y="12"
                width="272"
                height="130"
                rx="12"
                fill="none"
                stroke="var(--teal)"
                strokeWidth="2.4"
                strokeDasharray="6 4"
              />
            )}
            {/* Crate moving along ramp */}
            {(() => {
              const cx = 62 + frac * 165
              const cy = 43 + frac * 80
              return (
                <g transform={`translate(${cx},${cy}) rotate(25.9)`}>
                  <rect x="-14" y="-18" width="28" height="18" rx="3" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2" />
                  <text x="0" y="-5" textAnchor="middle" fill="var(--ink)" fontSize="10" fontWeight="800">m</text>
                  {system === 'S1' && (
                    <rect
                      x="-20"
                      y="-24"
                      width="40"
                      height="30"
                      rx="6"
                      fill="none"
                      stroke="var(--violet)"
                      strokeWidth="2.2"
                      strokeDasharray="4 3"
                    />
                  )}
                </g>
              )
            })()}
            <text x="22" y="26" fill={system === 'S2' ? 'var(--teal)' : 'var(--violet)'} fontSize="10.5" fontWeight="800">
              {system === 'S1' ? 'Dashed boundary = Crate ONLY' : 'Dashed boundary = Crate + Ramp + Earth'}
            </text>
          </svg>
          <label className="mt-2 block text-xs font-bold" style={{ color: 'var(--muted)' }}>
            Slide crate down ramp: <span className="scorr-mono" style={{ color: 'var(--ink)' }}>{progress}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="mt-1 w-full accent-[var(--teal)]"
            />
          </label>
        </div>

        {/* Live Energy Bar Chart */}
        <div className="flex flex-col justify-between rounded-2xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <div className="space-y-2.5">
            <BarRow label="Kinetic Energy K" value={k} max={100} color="var(--teal)" />
            <BarRow
              label={system === 'S1' ? 'U_g (Not in S1!)' : 'Gravitational U_g'}
              value={system === 'S1' ? 0 : ug}
              max={100}
              color="var(--violet)"
              dimmed={system === 'S1'}
            />
            <BarRow
              label={system === 'S1' ? 'E_th (Not in S1!)' : 'Internal Thermal E_th'}
              value={system === 'S1' ? 0 : eth}
              max={100}
              color="var(--coral)"
              dimmed={system === 'S1'}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
            <div className="rounded-xl p-2 text-center" style={{ background: 'var(--card2)' }}>
              <div className="text-[0.68rem] font-bold uppercase" style={{ color: 'var(--muted)' }}>Net W_ext</div>
              <div className="scorr-mono text-base font-black" style={{ color: system === 'S1' ? 'var(--violet)' : 'var(--teal)' }}>
                {wExt > 0 ? `+${wExt.toFixed(0)} J` : '0 J'}
              </div>
            </div>
            <div className="rounded-xl p-2 text-center" style={{ background: 'var(--card2)' }}>
              <div className="text-[0.68rem] font-bold uppercase" style={{ color: 'var(--muted)' }}>ΔE_sys</div>
              <div className="scorr-mono text-base font-black" style={{ color: 'var(--ink)' }}>
                {deltaE > 0 ? `+${deltaE.toFixed(0)} J` : '0 J (Conserved)'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
        {system === 'S1'
          ? 'Watch: With Earth & ramp OUTSIDE S1, only K lives inside S1. Gravity (+100 J) beats friction (−35 J), so W_ext = ΔK = +65 J by the bottom!'
          : 'Watch: Put Earth & ramp INSIDE S2 and toggle nothing else — suddenly W_ext = 0 J and total energy (K + U_g + E_th = 100 J) stays constant the entire slide!'}
      </p>
    </div>
  )
}

/* ── DEMO 2: Interactive F(x) Signed-Area Scanner ─────────────────────────── */
function FxAreaScannerDemo() {
  // x in units of d, from 0.0 to 4.0 (step 0.1)
  const [xVal, setXVal] = useState(2.0)

  // Compute F(x) in units of F0 and cumulative signed area K(x) in units of F0*d
  function fAt(x: number): number {
    if (x <= 1) return x
    if (x <= 2) return 1
    return 1 - (x - 2) // drops linearly from +1 at x=2 to -1 at x=4 (0 at x=3)
  }

  function areaUpTo(x: number): number {
    let a = 0
    if (x <= 1) return 0.5 * x * x
    a += 0.5
    if (x <= 2) return a + (x - 1)
    a += 1.0
    // From 2 to x: integral of (1 - (u-2)) du = (x-2) - 0.5*(x-2)^2
    const dx = x - 2
    a += dx - 0.5 * dx * dx
    return a
  }

  const fNow = fAt(xVal)
  const kNow = areaUpTo(xVal) // in F0*d
  const vRel = Math.sqrt(Math.max(0, kNow / 2)) // fraction of v_max (v_max at K=2)

  // Map x in [0..4] to SVG x in [45..345], y in [-1..1] to [125..25] (zero at 75)
  const sx = (x: number) => 45 + x * 75
  const sy = (f: number) => 75 - f * 50

  // Build shaded polygon points up to xVal (separate positive and negative parts)
  const posX = Math.min(xVal, 3)
  const posPts: string[] = [`${sx(0)},75`]
  if (posX > 0) {
    if (posX <= 1) {
      posPts.push(`${sx(posX)},${sy(fAt(posX))}`, `${sx(posX)},75`)
    } else if (posX <= 2) {
      posPts.push(`${sx(1)},${sy(1)}`, `${sx(posX)},${sy(1)}`, `${sx(posX)},75`)
    } else {
      posPts.push(`${sx(1)},${sy(1)}`, `${sx(2)},${sy(1)}`, `${sx(posX)},${sy(fAt(posX))}`, `${sx(posX)},75`)
    }
  }

  const negPts =
    xVal > 3
      ? `${sx(3)},75 ${sx(xVal)},${sy(fAt(xVal))} ${sx(xVal)},75`
      : ''

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border p-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
        <svg viewBox="0 0 380 150" className="w-full max-h-[175px]">
          <polygon points={posPts.join(' ')} fill="var(--mint)" />
          {negPts && <polygon points={negPts} fill="var(--coral-soft)" />}

          <line x1="45" y1="75" x2="360" y2="75" stroke="var(--ink)" strokeWidth="2" />
          <line x1="45" y1="135" x2="45" y2="15" stroke="var(--ink)" strokeWidth="2" />
          <polyline
            points={`${sx(0)},75 ${sx(1)},25 ${sx(2)},25 ${sx(3)},75 ${sx(4)},125`}
            fill="none"
            stroke="var(--teal)"
            strokeWidth="3"
          />

          {/* Scanner line */}
          <line x1={sx(xVal)} y1="18" x2={sx(xVal)} y2="132" stroke="var(--amber)" strokeWidth="2.2" strokeDasharray="4 3" />
          <circle cx={sx(xVal)} cy={sy(fNow)} r="5.5" fill="var(--amber)" />

          {[1, 2, 3, 4].map((n) => (
            <text key={n} x={sx(n)} y="91" textAnchor="middle" fill="var(--muted)" fontSize="11" fontWeight="700">
              {n === 1 ? 'd' : `${n}d`}
            </text>
          ))}
          <text x="16" y="30" fill="var(--ink)" fontSize="11" fontWeight="700">+F₀</text>
          <text x="14" y="129" fill="var(--ink)" fontSize="11" fontWeight="700">−F₀</text>
        </svg>

        <label className="mt-2 block text-xs font-bold" style={{ color: 'var(--muted)' }}>
          Drag position <span className="scorr-mono" style={{ color: 'var(--ink)' }}>x = {xVal.toFixed(1)} d</span> (notice what happens between 2d → 3d → 4d!)
          <input
            type="range"
            min={0}
            max={4}
            step={0.1}
            value={xVal}
            onChange={(e) => setXVal(Number(e.target.value))}
            className="mt-1 w-full accent-[var(--amber)]"
          />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border p-3 text-center" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <div className="text-[0.68rem] font-bold uppercase" style={{ color: 'var(--muted)' }}>Force F(x)</div>
          <div className="scorr-mono text-base font-black" style={{ color: fNow >= 0 ? 'var(--teal)' : 'var(--coral)' }}>
            {fNow >= 0 ? `+${fNow.toFixed(2)}` : fNow.toFixed(2)} F₀
          </div>
        </div>
        <div className="rounded-xl border p-3 text-center" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <div className="text-[0.68rem] font-bold uppercase" style={{ color: 'var(--muted)' }}>Signed Area = K</div>
          <div className="scorr-mono text-base font-black" style={{ color: 'var(--violet)' }}>
            {kNow.toFixed(2)} F₀d
          </div>
        </div>
        <div className="rounded-xl border p-3 text-center" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <div className="text-[0.68rem] font-bold uppercase" style={{ color: 'var(--muted)' }}>Speed (% of Peak)</div>
          <div className="scorr-mono text-base font-black" style={{ color: 'var(--amber)' }}>
            {(vRel * 100).toFixed(0)}%
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── DEMO 3: Spring Compression + Ramp Angle + Friction Lab ───────────────── */
function SpringRampAngleDemo() {
  const [xRatio, setXRatio] = useState(1.0) // 1.0 to 2.0 (in units of x0)
  const [angleDeg, setAngleDeg] = useState(30) // 15 to 60 deg
  const [muK, setMuK] = useState(0) // 0 (smooth) or 0.25 (rough)

  const rad = (angleDeg * Math.PI) / 180
  const us = xRatio * xRatio // in units of U_s0 = ½ k x0^2
  // E_i = m g h (1 + mu_k / tan(theta)) => h / h_ref = us / (1 + muK / tan(rad))
  const hNorm = us / (1 + muK / Math.tan(rad))
  const dNorm = hNorm / Math.sin(rad)
  const heatShare = us > 0 ? ((us - hNorm) / us) * 100 : 0

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="rounded-xl border p-3 text-xs font-bold" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--muted)' }}>
          Compression: <span className="scorr-mono" style={{ color: 'var(--violet)' }}>{xRatio.toFixed(1)} x₀</span>
          <input
            type="range"
            min={1}
            max={2}
            step={0.1}
            value={xRatio}
            onChange={(e) => setXRatio(Number(e.target.value))}
            className="mt-1 w-full accent-[var(--violet)]"
          />
        </label>

        <label className="rounded-xl border p-3 text-xs font-bold" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--muted)' }}>
          Ramp Angle θ: <span className="scorr-mono" style={{ color: 'var(--teal)' }}>{angleDeg}°</span>
          <input
            type="range"
            min={15}
            max={60}
            step={5}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            className="mt-1 w-full accent-[var(--teal)]"
          />
        </label>

        <div className="flex flex-col justify-between rounded-xl border p-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>Surface Friction μ_k</span>
          <div className="mt-1.5 flex gap-1.5">
            <button
              type="button"
              onClick={() => setMuK(0)}
              className="min-h-[34px] flex-1 rounded-lg text-xs font-extrabold"
              style={{
                background: muK === 0 ? 'var(--teal)' : 'var(--card2)',
                color: muK === 0 ? '#ffffff' : 'var(--muted)',
              }}
            >
              Smooth (0)
            </button>
            <button
              type="button"
              onClick={() => setMuK(0.25)}
              className="min-h-[34px] flex-1 rounded-lg text-xs font-extrabold"
              style={{
                background: muK > 0 ? 'var(--coral)' : 'var(--card2)',
                color: muK > 0 ? '#ffffff' : 'var(--muted)',
              }}
            >
              Rough (0.25)
            </button>
          </div>
        </div>
      </div>

      {/* Live readout cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatBox label="Spring Energy U_s" value={`${us.toFixed(2)}×`} color="var(--violet)" />
        <StatBox label="Max Height h" value={`${hNorm.toFixed(2)} h₀`} color="var(--teal)" />
        <StatBox label="Ramp Distance D" value={`${dNorm.toFixed(2)} h₀`} color="var(--amber)" />
        <StatBox label="Lost to Heat" value={`${heatShare.toFixed(0)}%`} color="var(--coral)" />
      </div>

      <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
        {muK === 0
          ? 'Try sliding θ from 15° → 60° while Smooth: Max Height h NEVER changes, only Ramp Distance D shrinks! Now double compression to 2.0 x₀ — U_s and h quadruple (4×)!'
          : 'Now slide θ from 15° → 60° while Rough (μ_k = 0.25): Steeper ramp cuts heat loss dramatically, so Max Height h CLIMBS HIGHER!'}
      </p>
    </div>
  )
}

/* ── DEMO 4: Constant Power P₀ = F · v Dashboard ──────────────────────────── */
function ConstantPowerDemo() {
  const [speedMult, setSpeedMult] = useState(1.0) // 0.5x to 3.0x of v1
  const forceMult = 1 / speedMult
  const accelMult = 1 / speedMult

  return (
    <div className="space-y-4">
      <label className="block rounded-xl border p-3.5 text-xs font-bold" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--muted)' }}>
        Car Speed at Constant Power <span className="scorr-mono" style={{ color: 'var(--ink)' }}>P₀ = F·v = 1.00 P₀</span>:{' '}
        <span className="scorr-mono" style={{ color: 'var(--violet)' }}>v = {speedMult.toFixed(2)} v₁</span>
        <input
          type="range"
          min={0.5}
          max={3.0}
          step={0.25}
          value={speedMult}
          onChange={(e) => setSpeedMult(Number(e.target.value))}
          className="mt-1.5 w-full accent-[var(--violet)]"
        />
      </label>

      <div className="space-y-2.5 rounded-2xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
        <BarRow label={`Speed v (${speedMult.toFixed(2)} v₁)`} value={(speedMult / 3) * 100} max={100} color="var(--violet)" unit="%" />
        <BarRow label={`Net Force F = P₀/v (${forceMult.toFixed(2)} F₁)`} value={(forceMult / 2) * 100} max={100} color="var(--teal)" unit="%" />
        <BarRow label={`Acceleration a = P₀/(mv) (${accelMult.toFixed(2)} a₁)`} value={(accelMult / 2) * 100} max={100} color="var(--amber)" unit="%" />
        <BarRow label="Product P₀ = F · v (CONSTANT!)" value={50} max={100} color="var(--green)" unit="%" />
      </div>

      <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
        Slide speed from <span className="scorr-mono">1.00 v₁</span> to <span className="scorr-mono">2.00 v₁</span>: holding power constant cuts net force and acceleration in HALF (<span className="scorr-mono">0.50 a₁</span>).
      </p>
    </div>
  )
}

/* ── DEMO 5: Curved Ramp + Rough Patch + Spring Mass-Scaling & Double-Pass ── */
function RampRoughSpringDemo() {
  const [massMult, setMassMult] = useState<1 | 2>(1)
  const [hInMuL, setHInMuL] = useState(3.0) // H in multiples of μ_k L (2.0 to 5.0)

  const eInitial = massMult * hInMuL // in units of m g μ_k L
  const tollPerPass = massMult * 1.0
  const eSpring = Math.max(0, eInitial - tollPerPass)
  // x_max proportional to sqrt(eSpring) since k is fixed!
  const xBase = Math.sqrt(Math.max(0, 3.0 - 1.0)) // reference at m=1, H=3 μL
  const xRatio = xBase > 0 ? Math.sqrt(eSpring) / xBase : 0
  const hReturn = Math.max(0, hInMuL - 2.0) // m cancels on return height!

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border p-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>Puck Mass (Spring k is Fixed!)</span>
          <div className="mt-1.5 flex gap-2">
            <button
              type="button"
              onClick={() => setMassMult(1)}
              className="min-h-[38px] flex-1 rounded-lg text-xs font-extrabold"
              style={{
                background: massMult === 1 ? 'var(--teal)' : 'var(--card2)',
                color: massMult === 1 ? '#ffffff' : 'var(--muted)',
              }}
            >
              Mass m (1×)
            </button>
            <button
              type="button"
              onClick={() => setMassMult(2)}
              className="min-h-[38px] flex-1 rounded-lg text-xs font-extrabold"
              style={{
                background: massMult === 2 ? 'var(--violet)' : 'var(--card2)',
                color: massMult === 2 ? '#ffffff' : 'var(--muted)',
              }}
            >
              Mass 2m (2×)
            </button>
          </div>
        </div>

        <label className="rounded-xl border p-3 text-xs font-bold" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--muted)' }}>
          Initial Height H: <span className="scorr-mono" style={{ color: 'var(--teal)' }}>{hInMuL.toFixed(1)} μ_k L</span>
          <input
            type="range"
            min={2.0}
            max={5.0}
            step={0.5}
            value={hInMuL}
            onChange={(e) => setHInMuL(Number(e.target.value))}
            className="mt-1 w-full accent-[var(--teal)]"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatBox label="Start U_g" value={`${eInitial.toFixed(1)} units`} color="var(--teal)" />
        <StatBox label="Energy to Spring" value={`${eSpring.toFixed(1)} units`} color="var(--violet)" />
        <StatBox label="Spring x_max" value={`${xRatio.toFixed(2)}×`} color="var(--amber)" />
        <StatBox label="Return H (2 passes)" value={`${hReturn.toFixed(1)} μ_k L`} color="var(--coral)" />
      </div>

      <p className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
        Toggle <span className="scorr-mono">m → 2m</span> at <span className="scorr-mono">H = 3.0 μ_k L</span>: energy reaching the spring DOUBLES (2.0 → 4.0) so <span className="scorr-mono">x_max</span> jumps by <span className="scorr-mono">√2 ≈ 1.41×</span> — yet Return Height stays <span className="scorr-mono">1.0 μ_k L</span> after TWO passes across the rough patch!
      </p>
    </div>
  )
}

function BarRow({
  label,
  value,
  max,
  color,
  dimmed = false,
  unit = ' J',
}: {
  label: string
  value: number
  max: number
  color: string
  dimmed?: boolean
  unit?: string
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={dimmed ? 'opacity-45' : ''}>
      <div className="mb-1 flex items-center justify-between text-xs font-bold">
        <span style={{ color: 'var(--ink)' }}>{label}</span>
        <span className="scorr-mono" style={{ color: 'var(--muted)' }}>
          {dimmed ? '—' : `${value.toFixed(0)}${unit}`}
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full" style={{ background: 'var(--card2)' }}>
        <div
          className="h-full rounded-full transition-all duration-150"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl border p-3 text-center" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
      <div className="text-[0.68rem] font-bold uppercase" style={{ color: 'var(--muted)' }}>{label}</div>
      <div className="scorr-mono mt-0.5 text-base font-black" style={{ color }}>
        {value}
      </div>
    </div>
  )
}
