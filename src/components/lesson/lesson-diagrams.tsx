'use client'

import React from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

export type DiagramKey =
  | 'number-line'
  | 'distance-displacement'
  | 'vector-addition-1d'
  | 'relative-velocity'
  | 'position-time-graph'
  | 'acceleration-cases'
  | 'projectile-arc'
  | 'system-boundary'
  | 'center-of-mass'
  | 'incline-fbd'
  | 'third-law-pairs'
  | 'atwood-machine'
  | 'friction-graph'
  | 'circular-motion'
  | 'universal-gravitation'
  | 'kinetic-energy'
  | 'work-angle'
  | 'potential-energy'
  | 'energy-bar-chart'

// ─── Trigger Detection ────────────────────────────────────────────────────────

export function getDiagramForSection(text: string): DiagramKey | null {
  const t = text.toLowerCase()
  if (/^position(\s*\(x\))?$/.test(t.trim())) return 'number-line'
  if (t.includes('distance') && t.includes('displacement')) return 'distance-displacement'
  if (t.includes('speeding') && t.includes('slowing')) return 'acceleration-cases'
  if (t.includes('setting up') && t.includes('projectile')) return 'projectile-arc'
  if ((t.includes('velocity') || t.includes('position')) && t.includes('graph')) return 'position-time-graph'
  if (t.includes('defining a system')) return 'system-boundary'
  if (t.includes('center of mass')) return 'center-of-mass'
  if (t.includes('inclined planes')) return 'incline-fbd'
  if (t.includes('classic ap trap') && t.includes('gravity')) return 'third-law-pairs'
  if (t.includes('atwood machine')) return 'atwood-machine'
  if (t.includes('friction') && (t.includes('f_s') || t.includes('static'))) return 'friction-graph'
  if (t.includes('uniform circular motion')) return 'circular-motion'
  return null
}

// ─── Wrapper ──────────────────────────────────────────────────────────────────

function Wrap({ caption, viewBox, children }: { caption: string; viewBox: string; children: React.ReactNode }) {
  return (
    <div style={{ margin: '16px 0 20px' }}>
      <div style={{ background: 'var(--card2)', borderRadius: '14px', padding: '12px', overflow: 'hidden', border: '1px solid var(--line)', color: 'var(--ink)' }}>
        <svg viewBox={viewBox} width="100%" style={{ display: 'block', maxWidth: '100%' }} role="img" aria-label={caption}>
          {children}
        </svg>
      </div>
      <p style={{ fontSize: '13px', color: 'var(--muted)', fontStyle: 'italic', textAlign: 'center', margin: '6px 0 0' }}>
        {caption}
      </p>
    </div>
  )
}

// ─── Arrow Helper ─────────────────────────────────────────────────────────────

function Arrow({ x1, y1, x2, y2, color, width = 2 }: { x1: number; y1: number; x2: number; y2: number; color: string; width?: number }) {
  const dx = x2 - x1; const dy = y2 - y1
  const len = Math.sqrt(dx * dx + dy * dy)
  const ux = dx / len; const uy = dy / len
  const hx = x2 - ux * 9; const hy = y2 - uy * 9
  const px = -uy * 4; const py = ux * 4
  return (
    <>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${hx + px},${hy + py} ${hx - px},${hy - py}`} fill={color} />
    </>
  )
}

// ─── DIAGRAM 1: Number Line ───────────────────────────────────────────────────

function NumberLineDiagram() {
  const yl = 130; const ox = 215; const u = 35
  const px = (n: number) => ox + n * u
  const ticks = [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8]

  return (
    <Wrap caption="Position on a number line — teal = positive (east), gray = negative (west)" viewBox="0 0 600 200">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Position (x) — Reference Frame</text>

      {/* Axis line */}
      <line x1="60" y1={yl} x2="548" y2={yl} stroke="#9CA3AF" strokeWidth="2" />
      <Arrow x1={540} y1={yl} x2={558} y2={yl} color="#9CA3AF" />
      <text x="565" y={yl + 4} fontSize="11" fill="#9CA3AF" fontStyle="italic">x</text>

      {/* Ticks + labels */}
      {ticks.map(n => (
        <g key={n}>
          <line x1={px(n)} y1={yl - 6} x2={px(n)} y2={yl + 6} stroke={n === 0 ? 'currentColor' : '#94A3B8'} strokeWidth={n === 0 ? 2 : 1} />
          <text x={px(n)} y={yl + 18} textAnchor="middle" fontSize="10" fill={n === 0 ? 'currentColor' : '#9CA3AF'}>{n}</text>
        </g>
      ))}
      <text x={px(0)} y={yl + 30} textAnchor="middle" fontSize="9" fill="#6B7280">Origin</text>

      {/* Person at +5 — teal */}
      <line x1={px(5)} y1={yl - 6} x2={px(5)} y2={95} stroke="#0D9488" strokeWidth="1.5" strokeDasharray="4,3" />
      <circle cx={px(5)} cy={84} r={11} style={{ fill: 'var(--mint)' }} stroke="#0D9488" strokeWidth="2" />
      <text x={px(5)} y={88} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0D9488">+5</text>
      <text x={px(5)} y={62} textAnchor="middle" fontSize="10" fontWeight="600" fill="#0D9488">x = +5 m</text>
      <text x={px(5)} y={74} textAnchor="middle" fontSize="9" fill="#0D9488">(east)</text>

      {/* Person at -3 — gray */}
      <line x1={px(-3)} y1={yl - 6} x2={px(-3)} y2={95} stroke="#6B7280" strokeWidth="1.5" strokeDasharray="4,3" />
      <circle cx={px(-3)} cy={84} r={11} fill="#F9FAFB" stroke="#6B7280" strokeWidth="2" />
      <text x={px(-3)} y={88} textAnchor="middle" fontSize="10" fontWeight="700" fill="#6B7280">−3</text>
      <text x={px(-3)} y={62} textAnchor="middle" fontSize="10" fontWeight="600" fill="#6B7280">x = −3 m</text>
      <text x={px(-3)} y={74} textAnchor="middle" fontSize="9" fill="#6B7280">(west)</text>

      {/* Positive direction label */}
      <text x="460" y={yl - 12} fontSize="9" fill="#0D9488" fontWeight="500">positive direction →</text>
    </Wrap>
  )
}

// ─── DIAGRAM 2: Distance vs Displacement ─────────────────────────────────────

function DistanceDisplacementDiagram() {
  return (
    <Wrap caption="Same journey — different measurements. Distance counts total path; displacement counts net change." viewBox="0 0 600 200">
      <text x="300" y="18" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Same journey — different measurements</text>

      {/* Left box */}
      <rect x="10" y="28" width="270" height="162" rx="10" style={{ fill: 'var(--coral-soft)' }} stroke="#F87171" strokeWidth="1" />
      <text x="145" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#F87171">DISTANCE</text>

      {/* Journey: 8m east then 3m back */}
      {/* Forward leg: (40,110)→(200,110) = 8 units (20px/unit) */}
      <Arrow x1={44} y1={105} x2={200} y2={105} color="#DC2626" width={2.5} />
      <text x="122" y={97} textAnchor="middle" fontSize="10" fontWeight="600" fill="#F87171">8 m →</text>

      {/* Return leg: (200,130)→(140,130) = 3 units */}
      <line x1={200} y1={105} x2={200} y2={128} stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3,2" />
      <Arrow x1={200} y1={128} x2={140} y2={128} color="#EF4444" width={2} />
      <text x="172" y={145} textAnchor="middle" fontSize="10" fill="#EF4444">← 3 m</text>

      {/* Start / End dots */}
      <circle cx={44} cy={105} r={5} fill="currentColor" />
      <text x={44} y={168} textAnchor="middle" fontSize="9" fill="#6B7280">Start</text>
      <circle cx={140} cy={128} r={5} fill="currentColor" />
      <text x={140} y={168} textAnchor="middle" fontSize="9" fill="#6B7280">Finish</text>

      <text x="145" y="183" textAnchor="middle" fontSize="11" fontWeight="700" fill="#F87171">Distance = 8 + 3 = 11 m</text>

      {/* Right box */}
      <rect x="320" y="28" width="270" height="162" rx="10" style={{ fill: 'var(--mint)' }} stroke="#2DD4BF" strokeWidth="1" />
      <text x="455" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">DISPLACEMENT</text>

      {/* Single straight arrow start→finish */}
      <circle cx={340} cy={120} r={5} fill="currentColor" />
      <Arrow x1={344} y1={120} x2={576} y2={120} color="#0D9488" width={3} />
      <circle cx={578} cy={120} r={5} fill="#0D9488" />
      <text x={340} y={145} fontSize="9" fill="#6B7280">Start</text>
      <text x={556} y={145} textAnchor="middle" fontSize="9" fill="#6B7280">Finish</text>
      <text x="458" y={108} textAnchor="middle" fontSize="10" fontWeight="600" fill="#0D9488">+5 m east</text>

      <text x="455" y="183" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">Displacement = +5 m</text>
    </Wrap>
  )
}

// ─── DIAGRAM 3: Position-Time Graph ──────────────────────────────────────────

function PositionTimeGraphDiagram() {
  // Axes: x from 60→560 (0→6s, 83.3px/s)  y from 170→20 (0→9m, 16.7px/m)
  const tx = (s: number) => 60 + s * 83.3
  const py = (m: number) => 170 - m * 16.7

  const seg1End = { x: tx(2), y: py(9) }      // (2s, 9m)
  const seg2End = { x: tx(4), y: py(9) }      // (4s, 9m)
  const seg3End = { x: tx(6), y: py(4) }      // (6s, 4m)

  return (
    <Wrap caption="Position-time graph: slope of each segment = velocity at that moment" viewBox="0 0 600 200">
      {/* Axes */}
      <Arrow x1={55} y1={170} x2={570} y2={170} color="currentColor" width={2} />
      <Arrow x1={60} y1={175} x2={60} y2={12} color="currentColor" width={2} />
      <text x="578" y="174" fontSize="11" fill="currentColor" fontStyle="italic">t (s)</text>
      <text x="44" y="14" fontSize="11" fill="currentColor" fontStyle="italic">x (m)</text>

      {/* Tick marks */}
      {[2, 4, 6].map(s => (
        <g key={s}>
          <line x1={tx(s)} y1={167} x2={tx(s)} y2={173} stroke="#9CA3AF" strokeWidth="1" />
          <text x={tx(s)} y={182} textAnchor="middle" fontSize="10" fill="#9CA3AF">{s}</text>
        </g>
      ))}
      {[3, 6, 9].map(m => (
        <g key={m}>
          <line x1={57} y1={py(m)} x2={63} y2={py(m)} stroke="#9CA3AF" strokeWidth="1" />
          <text x={52} y={py(m) + 4} textAnchor="end" fontSize="10" fill="#9CA3AF">{m}</text>
        </g>
      ))}

      {/* Faint grid */}
      {[2, 4, 6].map(s => <line key={s} x1={tx(s)} y1={20} x2={tx(s)} y2={170} style={{ stroke: 'var(--line)' }} strokeWidth="1" />)}
      {[3, 6, 9].map(m => <line key={m} x1={60} y1={py(m)} x2={560} y2={py(m)} style={{ stroke: 'var(--line)' }} strokeWidth="1" />)}

      {/* Data line */}
      <polyline
        points={`${tx(0)},${py(0)} ${seg1End.x},${seg1End.y} ${seg2End.x},${seg2End.y} ${seg3End.x},${seg3End.y}`}
        fill="none" stroke="#0D9488" strokeWidth="2.5" strokeLinejoin="round"
      />

      {/* Segment labels */}
      <text x="110" y={py(5)} textAnchor="middle" fontSize="9" fill="#0D9488" fontWeight="600">Moving</text>
      <text x="110" y={py(5) + 12} textAnchor="middle" fontSize="9" fill="#0D9488" fontWeight="600">right</text>
      <text x="110" y={py(5) + 24} textAnchor="middle" fontSize="9" fill="#9CA3AF">(v {'>'} 0)</text>

      <text x={tx(3)} y={py(9) - 12} textAnchor="middle" fontSize="9" fill="#6B7280" fontWeight="600">Stopped</text>
      <text x={tx(3)} y={py(9) - 2} textAnchor="middle" fontSize="9" fill="#9CA3AF">(v = 0)</text>

      <text x="500" y={py(6.5)} textAnchor="middle" fontSize="9" fill="#F87171" fontWeight="600">Moving</text>
      <text x="500" y={py(6.5) + 12} textAnchor="middle" fontSize="9" fill="#F87171" fontWeight="600">left</text>
      <text x="500" y={py(6.5) + 24} textAnchor="middle" fontSize="9" fill="#9CA3AF">(v {'<'} 0)</text>

      {/* Slope annotation */}
      <text x="90" y={py(7.5)} fontSize="9" fill="#0D9488" fontStyle="italic">slope = v</text>
    </Wrap>
  )
}

// ─── DIAGRAM 4: Acceleration Cases ───────────────────────────────────────────

function AccelerationCasesDiagram() {
  const TEAL = '#0D9488'; const ORANGE = '#F59E0B'
  const GREEN = '#16A34A'; const RED = '#DC2626'

  // Draw velocity + acceleration arrows for each case
  // centers: 75, 225, 375, 525  half-width: 50px
  const cases = [
    { cx: 75,  vDir: 1,  aDir: 1,  result: 'Speeding Up',  resultColor: GREEN, label: 'v → · a →' },
    { cx: 225, vDir: 1,  aDir: -1, result: 'Slowing Down', resultColor: RED,   label: 'v → · a ←' },
    { cx: 375, vDir: -1, aDir: -1, result: 'Speeding Up',  resultColor: GREEN, label: 'v ← · a ←' },
    { cx: 525, vDir: -1, aDir: 1,  result: 'Slowing Down', resultColor: RED,   label: 'v ← · a →' },
  ]

  return (
    <Wrap caption="When v and a point the same direction → speeding up. Opposite directions → slowing down." viewBox="0 0 600 200">
      <text x="300" y="18" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Velocity &amp; Acceleration Directions</text>

      {/* Dividers */}
      {[150, 300, 450].map(x => (
        <line key={x} x1={x} y1={25} x2={x} y2={185} stroke="#E5E7EB" strokeWidth="1" />
      ))}

      {cases.map(({ cx, vDir, aDir, result, resultColor, label }) => {
        const x1v = cx - vDir * 48, x2v = cx + vDir * 48
        const x1a = cx - aDir * 48, x2a = cx + aDir * 48
        return (
          <g key={cx}>
            {/* Case label */}
            <text x={cx} y="34" textAnchor="middle" fontSize="10" fill="#6B7280">{label}</text>

            {/* Velocity arrow (teal) */}
            <text x={cx - vDir * 54} y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill={TEAL}>v</text>
            <Arrow x1={x1v} y1={63} x2={x2v} y2={63} color={TEAL} width={2.5} />

            {/* Acceleration arrow (orange) */}
            <text x={cx - aDir * 54} y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill={ORANGE}>a</text>
            <Arrow x1={x1a} y1={95} x2={x2a} y2={95} color={ORANGE} width={2.5} />

            {/* Same / Opposite indicator */}
            <text x={cx} y="126" textAnchor="middle" fontSize="9" fill="#9CA3AF">
              {vDir === aDir ? '(same direction)' : '(opposite)'}
            </text>

            {/* Result badge */}
            <rect x={cx - 45} y="136" width="90" height="22" rx="5"
              style={{ fill: result === 'Speeding Up' ? 'var(--green-soft)' : 'var(--coral-soft)' }}
              stroke={resultColor} strokeWidth="1.5" />
            <text x={cx} y="151" textAnchor="middle" fontSize="11" fontWeight="700" fill={resultColor}>
              {result}
            </text>
          </g>
        )
      })}
    </Wrap>
  )
}

// ─── DIAGRAM 5: Projectile Arc ────────────────────────────────────────────────

function ProjectileArcDiagram() {
  const TEAL = '#0D9488'; const NAVY = '#0F172A'; const GRAY = '#9CA3AF'
  const lx = 85; const ly = 165   // launch point
  const rx = 555; const gy = 168  // landing x, ground y

  return (
    <Wrap caption="Projectile motion: horizontal velocity is constant; vertical velocity changes due to gravity." viewBox="0 0 600 200">
      {/* Ground line */}
      <line x1="55" y1={gy} x2={rx + 10} y2={gy} stroke={GRAY} strokeWidth="1.5" />
      {/* Y axis */}
      <Arrow x1={lx} y1={gy} x2={lx} y2={14} color={GRAY} width={1.5} />
      <text x={lx - 8} y="12" fontSize="10" fill={GRAY} fontStyle="italic">y</text>
      <text x={rx + 12} y={gy + 4} fontSize="10" fill={GRAY} fontStyle="italic">x</text>

      {/* Projectile arc (dashed cubic bezier) */}
      <path d={`M ${lx},${ly} C ${lx},28 ${rx},28 ${rx},${ly}`}
        fill="none" stroke="#0D9488" strokeWidth="2" strokeDasharray="6,4" strokeLinecap="round" />

      {/* Launch & landing dots */}
      <circle cx={lx} cy={ly} r={5} fill={NAVY} />
      <circle cx={rx} cy={ly} r={5} fill={NAVY} />
      <text x={lx} y={gy + 14} textAnchor="middle" fontSize="9" fill={GRAY}>Launch</text>
      <text x={rx} y={gy + 14} textAnchor="middle" fontSize="9" fill={GRAY}>Land</text>

      {/* v₀ diagonal arrow */}
      <Arrow x1={lx} y1={ly} x2={lx + 52} y2={ly - 42} color={NAVY} width={2} />
      <text x={lx + 60} y={ly - 44} fontSize="10" fontWeight="700" fill={NAVY}>v₀</text>

      {/* v₀ₓ horizontal component (teal) */}
      <Arrow x1={lx} y1={ly + 8} x2={lx + 52} y2={ly + 8} color={TEAL} width={2} />
      <text x={lx + 26} y={ly + 22} textAnchor="middle" fontSize="9" fill={TEAL} fontWeight="600">v₀cos θ</text>

      {/* v₀ᵧ vertical component (navy) */}
      <Arrow x1={lx - 14} y1={ly} x2={lx - 14} y2={ly - 42} color="#1D4ED8" width={2} />
      <text x={lx - 28} y={ly - 20} textAnchor="end" fontSize="9" fill="#1D4ED8" fontWeight="600">v₀sin θ</text>

      {/* θ angle arc */}
      <path d="M 105,165 A 20 20 0 0 0 94,148" fill="none" stroke={NAVY} strokeWidth="1.5" />
      <text x="112" y="158" fontSize="10" fontStyle="italic" fill={NAVY}>θ</text>

      {/* Peak label (approx midpoint of arc) */}
      <text x="320" y="26" textAnchor="middle" fontSize="9" fontWeight="600" fill="#6B7280">vᵧ = 0</text>
      <text x="320" y="38" textAnchor="middle" fontSize="9" fill="#9CA3AF">vₓ = const</text>
      <Arrow x1={295} y1={42} x2={345} y2={42} color={TEAL} width={1.5} />

      {/* Gravity arrow mid-flight */}
      <Arrow x1={230} y1={95} x2={230} y2={140} color="#EF4444" width={2} />
      <text x="238" y="120" fontSize="9" fill="#EF4444" fontWeight="600">g = 9.8 m/s²</text>
      <text x="238" y="132" fontSize="9" fill="#EF4444">↓</text>
    </Wrap>
  )
}

// ─── DIAGRAM 6: System Boundary ──────────────────────────────────────────────

function SystemBoundaryDiagram() {
  return (
    <Wrap caption="Choosing (Block A + Block B) as your system makes tension an internal force that cancels out" viewBox="0 0 600 180">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">System Boundary: Internal vs External Forces</text>

      {/* Floor */}
      <line x1="60" y1="138" x2="540" y2="138" stroke="#9CA3AF" strokeWidth="2" />

      {/* Dashed system boundary */}
      <rect x="110" y="54" width="310" height="76" rx="14" style={{ fill: 'var(--mint)' }} stroke="#0D9488" strokeWidth="2" strokeDasharray="6,4" />
      <text x="265" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0D9488">SYSTEM = Block A + Block B + Rope</text>

      {/* Block A */}
      <rect x="135" y="78" width="66" height="44" rx="6" fill="#1E293B" />
      <text x="168" y="105" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">A</text>

      {/* Rope + internal tensions */}
      <line x1="201" y1="100" x2="325" y2="100" stroke="#6B7280" strokeWidth="2" />
      <Arrow x1={201} y1={90} x2={245} y2={90} color="#9CA3AF" width={2} />
      <Arrow x1={325} y1={110} x2={281} y2={110} color="#9CA3AF" width={2} />
      <text x="263" y="82" textAnchor="middle" fontSize="9" fontWeight="600" fill="#6B7280">T (internal — cancels!)</text>

      {/* Block B */}
      <rect x="325" y="78" width="66" height="44" rx="6" fill="#1E293B" />
      <text x="358" y="105" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">B</text>

      {/* External pull */}
      <Arrow x1={391} y1={100} x2={495} y2={100} color="#0D9488" width={3} />
      <text x="455" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">F_ext (Pull)</text>
    </Wrap>
  )
}

// ─── DIAGRAM 7: Center of Mass ───────────────────────────────────────────────

function CenterOfMassDiagram() {
  return (
    <Wrap caption="Center of mass lies closer to the heavier mass (4.0 m is 3× closer to 6.0 kg than to 2.0 kg)" viewBox="0 0 600 180">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Center of Mass (x_cm)</text>

      {/* Axis */}
      <line x1="70" y1="115" x2="530" y2="115" stroke="#9CA3AF" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5, 6].map((n) => {
        const x = 100 + n * 65
        return (
          <g key={n}>
            <line x1={x} y1="110" x2={x} y2="120" stroke="#6B7280" strokeWidth="1.5" />
            <text x={x} y="135" textAnchor="middle" fontSize="10" fill="#6B7280">{n} m</text>
          </g>
        )
      })}

      {/* 2 kg mass at x = 1 */}
      <circle cx={165} cy={92} r={14} fill="#334155" />
      <text x={165} y={96} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">2 kg</text>

      {/* 6 kg mass at x = 5 */}
      <circle cx={425} cy={84} r={22} fill="#1E293B" />
      <text x={425} y={88} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">6 kg</text>

      {/* Center of mass triangle at x = 4 */}
      <polygon points="360,115 351,132 369,132" fill="#0D9488" />
      <text x="360" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">x_cm = 4.0 m</text>
    </Wrap>
  )
}

// ─── DIAGRAM 8: Inclined Plane FBD ───────────────────────────────────────────

function InclineFbdDiagram() {
  return (
    <Wrap caption="On an incline of angle θ, tilt your axes: mg sin θ pulls down the ramp, mg cos θ balances F_N" viewBox="0 0 600 220">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Inclined Plane Free-Body Diagram</text>

      {/* Ramp triangle */}
      <polygon points="100,185 480,185 100,65" style={{ fill: 'var(--card2)' }} stroke="#94A3B8" strokeWidth="2" />
      <text x="415" y="177" fontSize="11" fontWeight="600" fill="#475569">θ</text>

      {/* Block on ramp */}
      <g transform="translate(260, 115) rotate(17.5)">
        <rect x="-26" y="-32" width="52" height="32" rx="4" fill="#1E293B" />
        <text x="0" y="-12" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">m</text>
        {/* Normal force perpendicular to ramp */}
        <Arrow x1={0} y1={-16} x2={0} y2={-78} color="#0D9488" width={2.5} />
        <text x="10" y="-70" fontSize="10" fontWeight="700" fill="#0D9488">F_N</text>
        {/* mg cos θ */}
        <Arrow x1={0} y1={-16} x2={0} y2={48} color="#6B7280" width={1.8} />
        <text x="8" y="45" fontSize="9" fontWeight="600" fill="#6B7280">mg cos θ</text>
        {/* mg sin θ down ramp */}
        <Arrow x1={0} y1={-16} x2={65} y2={-16} color="#0D9488" width={2} />
        <text x="68" y="-12" fontSize="9" fontWeight="700" fill="#0D9488">mg sin θ</text>
      </g>

      {/* True vertical gravity */}
      <Arrow x1={265} y1={100} x2={265} y2={176} color="#EF4444" width={2.5} />
      <text x="275" y="174" fontSize="10" fontWeight="700" fill="#EF4444">F_g = mg</text>
    </Wrap>
  )
}

// ─── DIAGRAM 9: Newton's Third Law Pairs ─────────────────────────────────────

function ThirdLawPairsDiagram() {
  return (
    <Wrap caption="Third-law pairs act on DIFFERENT objects (book pushes table ↔ table pushes book)" viewBox="0 0 600 190">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Newton&apos;s Third Law Pairs vs Balanced Forces</text>

      {/* Table */}
      <rect x="130" y="120" width="340" height="18" rx="4" fill="#CBD5E1" />
      <text x="300" y="133" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">Table</text>

      {/* Book */}
      <rect x="245" y="76" width="110" height="36" rx="6" fill="#1E293B" />
      <text x="300" y="98" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Book</text>

      {/* Pair: Table on Book (up) and Book on Table (down) */}
      <Arrow x1={275} y1={94} x2={275} y2={42} color="#0D9488" width={2.5} />
      <text x="266" y="48" textAnchor="end" fontSize="9" fontWeight="700" fill="#0D9488">F_N (Table on Book)</text>

      <Arrow x1={325} y1={120} x2={325} y2={170} color="#0D9488" width={2.5} />
      <text x="334" y="166" fontSize="9" fontWeight="700" fill="#0D9488">F_N (Book on Table)</text>

      {/* Gravity on book */}
      <Arrow x1={225} y1={94} x2={225} y2={150} color="#EF4444" width={2} />
      <text x="215" y="152" textAnchor="end" fontSize="9" fontWeight="600" fill="#EF4444">F_g (Earth on Book)</text>
    </Wrap>
  )
}

// ─── DIAGRAM 10: Atwood Machine ──────────────────────────────────────────────

function AtwoodMachineDiagram() {
  return (
    <Wrap caption="Atwood machine: both blocks share the same acceleration magnitude a and tension T" viewBox="0 0 600 220">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Atwood Machine</text>

      {/* Ceiling & pulley */}
      <line x1="250" y1="36" x2="350" y2="36" stroke="#64748B" strokeWidth="3" />
      <line x1="300" y1="36" x2="300" y2="62" stroke="#64748B" strokeWidth="2.5" />
      <circle cx="300" cy="64" r="22" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />

      {/* String */}
      <line x1="278" y1="64" x2="278" y2="128" stroke="#475569" strokeWidth="2" />
      <line x1="322" y1="64" x2="322" y2="145" stroke="#475569" strokeWidth="2" />

      {/* m1 (lighter, left) */}
      <rect x="256" y="128" width="44" height="36" rx="5" fill="#1E293B" />
      <text x="278" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">m₁</text>
      <Arrow x1={278} y1={128} x2={278} y2={92} color="#0D9488" width={2} />
      <text x="268" y="102" textAnchor="end" fontSize="9" fontWeight="700" fill="#0D9488">T</text>
      <Arrow x1={278} y1={164} x2={278} y2={198} color="#EF4444" width={2} />
      <text x="268" y="196" textAnchor="end" fontSize="9" fontWeight="600" fill="#EF4444">m₁g</text>
      <Arrow x1={225} y1={160} x2={225} y2={125} color="#1D4ED8" width={2} />
      <text x="217" y="146" textAnchor="end" fontSize="9" fontWeight="700" fill="#1D4ED8">a ↑</text>

      {/* m2 (heavier, right) */}
      <rect x="300" y="145" width="44" height="44" rx="5" fill="#1E293B" />
      <text x="322" y="171" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">m₂</text>
      <Arrow x1={322} y1={145} x2={322} y2={108} color="#0D9488" width={2} />
      <text x="332" y="118" fontSize="9" fontWeight="700" fill="#0D9488">T</text>
      <Arrow x1={322} y1={189} x2={322} y2={215} color="#EF4444" width={2} />
      <text x="332" y="213" fontSize="9" fontWeight="600" fill="#EF4444">m₂g</text>
      <Arrow x1={375} y1={145} x2={375} y2={182} color="#1D4ED8" width={2} />
      <text x="383" y="168" fontSize="9" fontWeight="700" fill="#1D4ED8">a ↓</text>
    </Wrap>
  )
}

// ─── DIAGRAM 11: Static vs Kinetic Friction Graph ─────────────────────────────

function FrictionGraphDiagram() {
  return (
    <Wrap caption="Static friction matches applied force up to μ_s F_N, then drops to constant kinetic friction μ_k F_N" viewBox="0 0 600 200">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Friction Force vs Applied Force</text>

      {/* Axes */}
      <Arrow x1={90} y1={165} x2={520} y2={165} color="#64748B" width={1.8} />
      <Arrow x1={90} y1={165} x2={90} y2={35} color="#64748B" width={1.8} />
      <text x="526" y="169" fontSize="10" fill="#64748B">F_applied</text>
      <text x="82" y="34" textAnchor="end" fontSize="10" fill="#64748B">f</text>

      {/* Static ramp -> drop -> kinetic plateau */}
      <polyline points="90,165 260,55 260,92 485,92" fill="none" stroke="#0D9488" strokeWidth="3" strokeLinejoin="round" />

      {/* Dashed divider */}
      <line x1="260" y1="55" x2="260" y2="165" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4,4" />
      <text x="175" y="150" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">Static (at rest)</text>
      <text x="375" y="150" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">Kinetic (sliding)</text>

      {/* Peak & plateau labels */}
      <circle cx="260" cy="55" r="4" fill="#EF4444" />
      <text x="268" y="52" fontSize="10" fontWeight="700" fill="#EF4444">f_s,max = μ_s F_N</text>
      <text x="375" y="82" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0D9488">f_k = μ_k F_N</text>
    </Wrap>
  )
}

// ─── DIAGRAM 12: Uniform Circular Motion ─────────────────────────────────────

function CircularMotionDiagram() {
  return (
    <Wrap caption="In uniform circular motion, velocity is tangent to the circle while a_c and ΣF point radially inward" viewBox="0 0 600 210">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Uniform Circular Motion</text>

      {/* Circle path */}
      <circle cx="300" cy="115" r="68" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6,4" />
      <circle cx="300" cy="115" r="4" fill="#64748B" />
      <text x="300" y="132" textAnchor="middle" fontSize="9" fill="#64748B">Center</text>

      {/* Object at top */}
      <circle cx="300" cy="47" r="8" fill="#1E293B" />
      {/* Velocity tangent right */}
      <Arrow x1={308} y1={47} x2={382} y2={47} color="#1D4ED8" width={2.5} />
      <text x="388" y="51" fontSize="10" fontWeight="700" fill="#1D4ED8">v (tangent)</text>
      {/* Centripetal acceleration inward */}
      <Arrow x1={300} y1={55} x2={300} y2={102} color="#0D9488" width={2.5} />
      <text x="310" y="86" fontSize="10" fontWeight="700" fill="#0D9488">a_c, ΣF_radial</text>

      {/* Object at right */}
      <circle cx="368" cy="115" r="8" fill="#1E293B" />
      {/* Velocity tangent down */}
      <Arrow x1={368} y1={123} x2={368} y2={188} color="#1D4ED8" width={2.5} />
      <text x="378" y="185" fontSize="10" fontWeight="700" fill="#1D4ED8">v</text>
      {/* Centripetal inward left */}
      <Arrow x1={360} y1={115} x2={314} y2={115} color="#0D9488" width={2.5} />
    </Wrap>
  )
}

// ─── DIAGRAM 13: 1D Vector Addition ───────────────────────────────────────────

function VectorAddition1dDiagram() {
  return (
    <Wrap caption="1D vector addition places the tail of vector B at the tip of vector A; the resultant runs from start to finish" viewBox="0 0 600 185">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Tip-to-Tail 1D Vector Addition</text>
      <line x1="60" y1="128" x2="540" y2="128" stroke="#94A3B8" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
        const x = 100 + n * 50
        return (
          <g key={n}>
            <line x1={x} y1="123" x2={x} y2="133" stroke="#64748B" strokeWidth="1.5" />
            <text x={x} y="148" textAnchor="middle" fontSize="10" fill="#64748B">{n} m</text>
          </g>
        )
      })}
      {/* Vector A: 0 -> +7 */}
      <Arrow x1={100} y1={56} x2={450} y2={56} color="#0D9488" width={3} />
      <text x="275" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">A = +7 m (east)</text>
      {/* Vector B: +7 -> +3 */}
      <Arrow x1={450} y1={82} x2={250} y2={82} color="#EF4444" width={3} />
      <text x="350" y="73" textAnchor="middle" fontSize="11" fontWeight="700" fill="#EF4444">B = −4 m (west)</text>
      {/* Resultant R: 0 -> +3 */}
      <Arrow x1={100} y1={108} x2={250} y2={108} color="#6366F1" width={3.5} />
      <text x="175" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6366F1">R = +3 m</text>
    </Wrap>
  )
}

// ─── DIAGRAM 14: Relative Velocity ────────────────────────────────────────────

function RelativeVelocityDiagram() {
  return (
    <Wrap caption="From B's frame, object A's relative velocity is v_AB = v_A − v_B" viewBox="0 0 600 190">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Relative Velocity in Two Frames</text>
      {/* Object A */}
      <rect x="85" y="46" width="84" height="34" rx="8" fill="#0D9488" />
      <text x="127" y="67" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Car A</text>
      <Arrow x1={174} y1={63} x2={340} y2={63} color="#0D9488" width={3} />
      <text x="257" y="53" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">v_A = +18 m/s</text>
      {/* Object B */}
      <rect x="85" y="100" width="84" height="34" rx="8" fill="#6366F1" />
      <text x="127" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Bus B</text>
      <Arrow x1={174} y1={117} x2={240} y2={117} color="#6366F1" width={3} />
      <text x="252" y="112" textAnchor="start" fontSize="11" fontWeight="700" fill="#6366F1">v_B = +5 m/s</text>
      {/* Relative readout */}
      <rect x="115" y="146" width="370" height="30" rx="8" fill="rgba(45,212,191,0.12)" stroke="#0D9488" strokeWidth="1" />
      <text x="300" y="165" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">
        v_A relative to B = v_A − v_B = 18 − 5 = +13 m/s
      </text>
    </Wrap>
  )
}

// ─── DIAGRAM 15: Universal Gravitation ────────────────────────────────────────

function UniversalGravitationDiagram() {
  return (
    <Wrap caption="Newton's Law of Universal Gravitation: equal & opposite attraction proportional to 1/r²" viewBox="0 0 600 190">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Universal Gravitation (F_g = G m₁ m₂ / r²)</text>
      {/* Mass 1 */}
      <circle cx="150" cy="90" r="30" fill="#0D9488" />
      <text x="150" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">m₁</text>
      {/* Mass 2 */}
      <circle cx="450" cy="90" r="22" fill="#6366F1" />
      <text x="450" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">m₂</text>
      {/* Equal and opposite force arrows */}
      <Arrow x1={186} y1={90} x2={252} y2={90} color="#EF4444" width={3} />
      <text x="218" y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill="#EF4444">F_g</text>
      <Arrow x1={422} y1={90} x2={356} y2={90} color="#EF4444" width={3} />
      <text x="388" y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill="#EF4444">F_g</text>
      {/* Center-to-center distance r */}
      <line x1="150" y1="138" x2="450" y2="138" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4,3" />
      <circle cx="150" cy="138" r="3" fill="#64748B" />
      <circle cx="450" cy="138" r="3" fill="#64748B" />
      <text x="300" y="154" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">center-to-center distance r (2r → F/4)</text>
    </Wrap>
  )
}

// ─── DIAGRAM 16: Kinetic Energy (v^2 scaling) ────────────────────────────────

function KineticEnergyDiagram() {
  return (
    <Wrap caption="Translational kinetic energy K = ½mv² is a non-negative scalar that scales with v²" viewBox="0 0 600 185">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Kinetic Energy: Speed Scaling (m = 2 kg)</text>
      {/* v = 2 m/s */}
      <rect x="70" y="48" width="90" height="32" rx="8" fill="#0D9488" />
      <text x="115" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">v = 2 m/s</text>
      <rect x="180" y="54" width="60" height="20" rx="6" fill="rgba(13,148,136,0.22)" stroke="#0D9488" strokeWidth="1.5" />
      <text x="252" y="68" textAnchor="start" fontSize="11" fontWeight="700" fill="#0D9488">K = 4 J (1×)</text>
      {/* v = 4 m/s */}
      <rect x="70" y="102" width="90" height="32" rx="8" fill="#6366F1" />
      <text x="115" y="122" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">v = 4 m/s</text>
      <rect x="180" y="108" width="240" height="20" rx="6" fill="rgba(99,102,241,0.25)" stroke="#6366F1" strokeWidth="1.5" />
      <text x="432" y="122" textAnchor="start" fontSize="11" fontWeight="700" fill="#6366F1">K = 16 J (4×)</text>
      <text x="300" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">Doubling speed (2v) quadruples kinetic energy (4K); reversing v keeps K positive</text>
    </Wrap>
  )
}

// ─── DIAGRAM 17: Work at an Angle ─────────────────────────────────────────────

function WorkAngleDiagram() {
  return (
    <Wrap caption="Only the force component parallel to displacement (F cos θ) does work: W = Fd cos θ" viewBox="0 0 600 190">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Work by a Force at Angle θ (W = F d cos θ)</text>
      <line x1="60" y1="138" x2="540" y2="138" stroke="#94A3B8" strokeWidth="2" />
      <rect x="110" y="98" width="66" height="40" rx="6" fill="#0D9488" />
      <text x="143" y="122" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">m</text>
      {/* Force at angle */}
      <Arrow x1={176} y1={108} x2={276} y2={54} color="#EF4444" width={3} />
      <text x="234" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#EF4444">F</text>
      {/* Parallel component */}
      <Arrow x1={176} y1={108} x2={276} y2={108} color="#6366F1" width={2.5} />
      <text x="255" y="123" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6366F1">F cos θ</text>
      <text x="214" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">θ</text>
      {/* Displacement */}
      <Arrow x1={176} y1={156} x2={440} y2={156} color="#0D9488" width={3} />
      <text x="308" y="172" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">displacement d</text>
    </Wrap>
  )
}

// ─── DIAGRAM 18: Potential Energy (Gravity & Spring) ──────────────────────────

function PotentialEnergyDiagram() {
  return (
    <Wrap caption="Potential energy belongs to a system: ΔU_g = mgΔy (object+Earth) and U_s = ½kx² (block+spring)" viewBox="0 0 600 190">
      <text x="150" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D9488">Object + Earth: ΔU_g = mgΔy</text>
      <line x1="60" y1="150" x2="240" y2="150" stroke="#94A3B8" strokeWidth="2" />
      <text x="248" y="154" fontSize="10" fill="#64748B">y = 0</text>
      <circle cx="150" cy="68" r="16" fill="#0D9488" />
      <text x="150" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">m</text>
      <line x1="150" y1="86" x2="150" y2="148" stroke="#0D9488" strokeWidth="1.5" strokeDasharray="4,3" />
      <text x="166" y="120" fontSize="10" fontWeight="700" fill="#0D9488">Δy</text>

      <line x1="300" y1="20" x2="300" y2="170" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="450" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6366F1">Block + Spring: U_s = ½kx²</text>
      <line x1="330" y1="145" x2="560" y2="145" stroke="#94A3B8" strokeWidth="2" />
      <polyline points="340,120 356,105 372,135 388,105 404,135 420,105 436,120" fill="none" stroke="#6366F1" strokeWidth="2.5" />
      <rect x="436" y="100" width="44" height="44" rx="6" fill="#6366F1" />
      <text x="458" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">m</text>
      <text x="458" y="164" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6366F1">x = stretch or compression (U_s ≥ 0)</text>
    </Wrap>
  )
}

// ─── DIAGRAM 19: Energy Bar Chart (Conservation of Energy) ─────────────────────

function EnergyBarChartDiagram() {
  return (
    <Wrap caption="Without friction, K + U_g stays constant as height converts into speed" viewBox="0 0 600 190">
      <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">Mechanical Energy Bar Chart (E = K + U_g)</text>
      {/* Top of ramp */}
      <text x="150" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">Top (v = 0, h = max)</text>
      <rect x="95" y="135" width="35" height="5" fill="#0D9488" />
      <text x="112" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0D9488">K=0</text>
      <rect x="145" y="55" width="35" height="85" rx="4" fill="#6366F1" />
      <text x="162" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6366F1">U_g</text>
      <rect x="195" y="55" width="35" height="85" rx="4" fill="#F59E0B" />
      <text x="212" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#F59E0B">E</text>

      {/* Bottom of ramp */}
      <text x="440" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">Bottom (h = 0, v = √2gh)</text>
      <rect x="385" y="55" width="35" height="85" rx="4" fill="#0D9488" />
      <text x="402" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0D9488">K</text>
      <rect x="435" y="135" width="35" height="5" fill="#6366F1" />
      <text x="452" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6366F1">U_g=0</text>
      <rect x="485" y="55" width="35" height="85" rx="4" fill="#F59E0B" />
      <text x="502" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#F59E0B">E</text>
    </Wrap>
  )
}

// ─── Public Dispatcher ────────────────────────────────────────────────────────

export function LessonDiagram({ id }: { id: DiagramKey }) {
  switch (id) {
    case 'number-line':           return <NumberLineDiagram />
    case 'distance-displacement': return <DistanceDisplacementDiagram />
    case 'vector-addition-1d':    return <VectorAddition1dDiagram />
    case 'relative-velocity':     return <RelativeVelocityDiagram />
    case 'position-time-graph':   return <PositionTimeGraphDiagram />
    case 'acceleration-cases':    return <AccelerationCasesDiagram />
    case 'projectile-arc':        return <ProjectileArcDiagram />
    case 'system-boundary':       return <SystemBoundaryDiagram />
    case 'center-of-mass':        return <CenterOfMassDiagram />
    case 'incline-fbd':           return <InclineFbdDiagram />
    case 'third-law-pairs':       return <ThirdLawPairsDiagram />
    case 'atwood-machine':        return <AtwoodMachineDiagram />
    case 'friction-graph':        return <FrictionGraphDiagram />
    case 'circular-motion':       return <CircularMotionDiagram />
    case 'universal-gravitation': return <UniversalGravitationDiagram />
    case 'kinetic-energy':        return <KineticEnergyDiagram />
    case 'work-angle':            return <WorkAngleDiagram />
    case 'potential-energy':      return <PotentialEnergyDiagram />
    case 'energy-bar-chart':      return <EnergyBarChartDiagram />
    default:                      return null
  }
}
