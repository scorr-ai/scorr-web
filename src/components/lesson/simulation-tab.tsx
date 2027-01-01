'use client'

import { useEffect, useRef, useState } from 'react'

export interface SimStateSnapshot {
  type: string
  position?: number
  displacement?: number
  distance?: number
  velocity?: number
  v0?: number
  accel?: number
  time?: number
  finalVelocity?: number
  angle?: number
  speed?: number
  cliffHeight?: number
  timeOfFlight?: number
  range?: number
  vx?: number
  selectedEquation?: string
  xcm?: number
  m1?: number
  m2?: number
  fn?: number
  fg?: number
  force?: number
  aA?: number
  aB?: number
  fc?: number
  ac?: number
  vA?: number
  vB?: number
  vRel?: number
  frame?: 'ground' | 'objectB'
  interacted?: boolean
  ke?: number
  work?: number
  pe?: number
  peMode?: 'gravity' | 'spring'
  friction?: boolean
  eMech?: number
  eInit?: number
}

interface NumberLineState {
  position: number
  displacement: number
  distance: number
}

interface SimulationTabProps {
  simType: string | null
  lessonTitle: string
  onNumberLineChange?: (state: NumberLineState) => void
  onSimStateChange?: (state: SimStateSnapshot) => void
  numberLineStartPos?: number
  onNumberLineStartPosChange?: (startPos: number) => void
}

export function SimulationTab({
  simType,
  lessonTitle,
  onNumberLineChange,
  onSimStateChange,
  numberLineStartPos,
  onNumberLineStartPosChange,
}: SimulationTabProps) {
  if (!simType) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
        <div className="text-5xl">⚗️</div>
        <h3 className="font-semibold text-[var(--ink)]">Simulation coming soon</h3>
        <p className="text-sm text-[var(--muted)] max-w-xs">
          An interactive simulation for &ldquo;{lessonTitle}&rdquo; is in development.
          Continue to the quick checks to test your understanding.
        </p>
      </div>
    )
  }

  if (simType === 'numberline') {
    return (
      <NumberLineSim
        onChange={onNumberLineChange}
        onSimStateChange={onSimStateChange}
        controlledStartPos={numberLineStartPos}
        onStartPosChange={onNumberLineStartPosChange}
      />
    )
  }
  if (simType === 'velocity-graph') return <VelocityGraphSim onSimStateChange={onSimStateChange} />
  if (simType === 'relative-velocity') return <RelativeVelocitySim onSimStateChange={onSimStateChange} />
  if (simType === 'acceleration-graph') return <AccelerationGraphSim onSimStateChange={onSimStateChange} />
  if (simType === 'kinematic-equations') return <KinematicEquationsSim onSimStateChange={onSimStateChange} />
  if (simType === 'projectile') return <ProjectileSim onSimStateChange={onSimStateChange} />
  if (simType === 'center-of-mass') return <CenterOfMassSim onSimStateChange={onSimStateChange} />
  if (simType === 'incline-fbd') return <InclineFbdSim onSimStateChange={onSimStateChange} />
  if (simType === 'third-law-push') return <ThirdLawPushSim onSimStateChange={onSimStateChange} />
  if (simType === 'atwood-machine') return <AtwoodMachineSim onSimStateChange={onSimStateChange} />
  if (simType === 'circular-motion') return <CircularMotionSim onSimStateChange={onSimStateChange} />
  if (simType === 'kinetic-energy') return <KineticEnergySim onSimStateChange={onSimStateChange} />
  if (simType === 'work-force-angle') return <WorkForceAngleSim onSimStateChange={onSimStateChange} />
  if (simType === 'potential-energy') return <PotentialEnergySim onSimStateChange={onSimStateChange} />
  if (simType === 'energy-conservation') return <EnergyConservationSim onSimStateChange={onSimStateChange} />

  return (
    <div className="flex items-center justify-center h-full text-[var(--muted)] text-sm">
      Simulation &ldquo;{simType}&rdquo; not yet implemented.
    </div>
  )
}

// ─── Number Line Simulation ───────────────────────────────────────────────────
function NumberLineSim({
  onChange,
  onSimStateChange,
  controlledStartPos,
  onStartPosChange,
}: {
  onChange?: (state: NumberLineState) => void
  onSimStateChange?: (state: SimStateSnapshot) => void
  controlledStartPos?: number
  onStartPosChange?: (startPos: number) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const initialStart = controlledStartPos ?? 0
  const [internalStartPos, setInternalStartPos] = useState(initialStart)
  const startPos = controlledStartPos ?? internalStartPos
  const [position, setPosition] = useState(initialStart)
  const [distance, setDistance] = useState(0)
  const prevPos = useRef(initialStart)
  const totalDist = useRef(0)

  useEffect(() => {
    onSimStateChange?.({
      type: 'numberline',
      position,
      displacement: position - startPos,
      distance,
    })
  }, [position, startPos, distance, onSimStateChange])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width = canvas.offsetWidth
    const H = canvas.height = canvas.offsetHeight
    const midY = H / 2
    const left = 40, right = W - 40
    const range = 20 // -10 to +10
    const pixPerUnit = (right - left) / range

    const toPixel = (x: number) => left + (x + 10) * pixPerUnit

    ctx.clearRect(0, 0, W, H)

    // Axis line
    ctx.beginPath()
    ctx.moveTo(left, midY)
    ctx.lineTo(right, midY)
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 2
    ctx.stroke()

    // Tick marks and labels
    for (let x = -10; x <= 10; x += 2) {
      const px = toPixel(x)
      ctx.beginPath()
      ctx.moveTo(px, midY - 8)
      ctx.lineTo(px, midY + 8)
      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.fillStyle = '#94a3b8'
      ctx.font = '11px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(String(x), px, midY + 22)
    }
    ctx.fillText('x (m)', right + 20, midY + 4)

    // Fixed Start marker at x_i = startPos
    const startPx = toPixel(startPos)
    ctx.save()
    ctx.setLineDash([4, 3])
    ctx.beginPath()
    ctx.moveTo(startPx, midY - 22)
    ctx.lineTo(startPx, midY + 14)
    ctx.strokeStyle = '#6366f1'
    ctx.lineWidth = 1.8
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = '#6366f1'
    ctx.font = 'bold 9px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`START (${startPos >= 0 ? '+' : ''}${startPos})`, startPx, midY + 34)

    // Displacement arrow
    const curPx = toPixel(position)
    if (Math.abs(curPx - startPx) > 2) {
      ctx.beginPath()
      ctx.moveTo(startPx, midY - 30)
      ctx.lineTo(curPx, midY - 30)
      ctx.strokeStyle = '#6366f1'
      ctx.lineWidth = 2.5
      ctx.stroke()
      // Arrowhead
      const dir = curPx > startPx ? 1 : -1
      ctx.beginPath()
      ctx.moveTo(curPx, midY - 30)
      ctx.lineTo(curPx - dir * 8, midY - 36)
      ctx.lineTo(curPx - dir * 8, midY - 24)
      ctx.fillStyle = '#6366f1'
      ctx.fill()
      ctx.fillStyle = '#6366f1'
      ctx.font = 'bold 11px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`Δx = ${(position - startPos).toFixed(1)} m`, (startPx + curPx) / 2, midY - 42)
    }

    // Moving object puck (violet with crisp ring — distinct from teal slider)
    const puckPx = toPixel(position)
    ctx.beginPath()
    ctx.arc(puckPx, midY, 15, 0, Math.PI * 2)
    ctx.fillStyle = '#5b4bd6'
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = '#ffffff'
    ctx.stroke()
    ctx.fillStyle = 'white'
    ctx.font = 'bold 10px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(position.toFixed(0), puckPx, midY + 3.5)

  }, [position, startPos])

  const handleStartPosChange = (nextStart: number) => {
    if (onStartPosChange) {
      onStartPosChange(nextStart)
    } else {
      setInternalStartPos(nextStart)
    }
    setPosition(nextStart)
    prevPos.current = nextStart
    totalDist.current = 0
    setDistance(0)
    onChange?.({
      position: nextStart,
      displacement: 0,
      distance: 0,
    })
    onSimStateChange?.({
      type: 'numberline',
      position: nextStart,
      displacement: 0,
      distance: 0,
      interacted: true,
    })
  }

  const updatePosition = (newPos: number) => {
    const clamped = Math.max(-10, Math.min(10, Math.round(newPos * 2) / 2))
    if (clamped === prevPos.current) return
    const delta = Math.abs(clamped - prevPos.current)
    totalDist.current += delta
    prevPos.current = clamped
    setDistance(totalDist.current)
    setPosition(clamped)
    onChange?.({
      position: clamped,
      displacement: clamped - startPos,
      distance: totalDist.current,
    })
    onSimStateChange?.({
      type: 'numberline',
      position: clamped,
      displacement: clamped - startPos,
      distance: totalDist.current,
      interacted: true,
    })
  }

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    updatePosition(Number(e.target.value))
  }

  const draggingCanvas = useRef(false)
  const pointerToPosition = (clientX: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const left = 40
    const right = rect.width - 40
    const ratio = (clientX - rect.left - left) / Math.max(1, right - left)
    updatePosition(ratio * 20 - 10)
  }

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-[var(--ink)] text-sm">Number Line: Position vs Displacement</h3>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Drag the <span className="font-bold text-[var(--violet)]">violet puck</span> on the track or use the{' '}
            <span className="font-bold text-[var(--teal)]">teal slider</span> below.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Starting position x_i">
          <span className="text-[0.72rem] font-bold text-[var(--muted)]">Start x_i:</span>
          {[-6, -3, 0, 3, 6].map((preset) => {
            const active = startPos === preset
            return (
              <button
                key={preset}
                type="button"
                onClick={() => handleStartPosChange(preset)}
                className="scorr-mono min-h-[44px] min-w-[44px] rounded-xl px-3 text-xs font-extrabold transition-colors"
                style={{
                  background: active ? 'var(--violet)' : 'var(--card2)',
                  color: active ? '#fff' : 'var(--ink)',
                  border: `1px solid ${active ? 'var(--violet)' : 'var(--line)'}`,
                }}
              >
                {preset > 0 ? `+${preset}` : preset} m
              </button>
            )
          })}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          draggingCanvas.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          pointerToPosition(e.clientX)
        }}
        onPointerMove={(e) => {
          if (draggingCanvas.current) pointerToPosition(e.clientX)
        }}
        onPointerUp={() => {
          draggingCanvas.current = false
        }}
        onPointerCancel={() => {
          draggingCanvas.current = false
        }}
        className="w-full h-32 rounded-xl bg-[var(--card2)] border border-[var(--line)] cursor-grab active:cursor-grabbing touch-none"
      />

      <div className="rounded-xl border border-[var(--line)] bg-[var(--card2)] px-3.5 py-2.5 space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[var(--teal)]">Control slider (drag me)</span>
          <span className="scorr-mono text-[var(--ink)]">x = {position.toFixed(1)} m</span>
        </div>
        <input
          type="range"
          min="-10"
          max="10"
          step="0.5"
          value={position}
          onChange={handleSlider}
          aria-label="Position slider in meters from -10 to 10"
          className="w-full accent-teal-600 cursor-pointer"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: 'Position (x_f)',
            value: `${position >= 0 ? '+' : ''}${position.toFixed(1)} m`,
            sub: `Start x_i = ${startPos >= 0 ? '+' : ''}${startPos.toFixed(1)} m`,
            color: 'text-[var(--teal)]',
          },
          {
            label: 'Displacement (Δx)',
            value: `${position - startPos >= 0 ? '+' : ''}${(position - startPos).toFixed(1)} m`,
            sub: 'x_f − x_i',
            color: 'text-[var(--violet)]',
          },
          {
            label: 'Distance',
            value: `${distance.toFixed(1)} m`,
            sub: 'Total path walked',
            color: 'text-[var(--amber)]',
          },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="bg-[var(--card2)] rounded-xl p-3 text-center border border-[var(--line)]">
            <p className="text-xs text-[var(--muted)] mb-1">{label}</p>
            <p className={`font-bold text-sm ${color}`}>{value}</p>
            <p className="text-[0.7rem] text-[var(--muted)] mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-[var(--muted)] bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
        💡 Notice: when you move right then left, <strong>distance keeps increasing</strong> but displacement can return to 0.
      </p>
    </div>
  )
}

// ─── Relative Velocity Simulation ─────────────────────────────────────────────
function RelativeVelocitySim({
  onSimStateChange,
}: {
  onSimStateChange?: (state: SimStateSnapshot) => void
}) {
  const [vA, setVA] = useState(18)
  const [vB, setVB] = useState(5)
  const [frame, setFrame] = useState<'ground' | 'objectB'>('ground')

  const vRel = vA - vB
  const dispA = frame === 'ground' ? vA : vRel
  const dispB = frame === 'ground' ? vB : 0

  useEffect(() => {
    onSimStateChange?.({
      type: 'relative-velocity',
      vA,
      vB,
      vRel,
      frame,
    })
  }, [vA, vB, vRel, frame, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-[var(--ink)] text-sm">Relative Velocity Lab</h3>
          <p className="text-xs text-[var(--muted)]">
            Switch frames to see Object A from Object B&apos;s perspective.
          </p>
        </div>
        <div className="flex gap-1.5" role="group" aria-label="Reference frame">
          {(['ground', 'objectB'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFrame(f)}
              className="min-h-[36px] rounded-full px-3 py-1 text-xs font-extrabold"
              style={
                frame === f
                  ? { background: 'var(--teal)', color: '#fff' }
                  : { background: 'var(--card)', color: 'var(--ink)', border: '1px solid var(--line)' }
              }
            >
              {f === 'ground' ? 'Ground frame' : "Object B's frame"}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 360 110" className="w-full rounded-xl bg-[var(--card2)] border border-[var(--line)]">
        <rect x="40" y="20" width="58" height="26" rx="6" fill="#0d9488" />
        <text x="69" y="37" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">Obj A</text>
        <line x1="104" y1="33" x2={Math.max(50, Math.min(340, 104 + dispA * 6))} y2="33" stroke="#0d9488" strokeWidth="3" />
        <text x="110" y="16" fontSize="10" fontWeight="700" fill="#0d9488">
          v_A = {dispA >= 0 ? `+${dispA}` : dispA} m/s
        </text>

        <rect x="40" y="64" width="58" height="26" rx="6" fill="#6366f1" />
        <text x="69" y="81" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">Obj B</text>
        <line x1="104" y1="77" x2={Math.max(50, Math.min(340, 104 + dispB * 6))} y2="77" stroke="#6366f1" strokeWidth="3" />
        <text x="110" y="102" fontSize="10" fontWeight="700" fill="#6366f1">
          v_B = {dispB >= 0 ? `+${dispB}` : dispB} m/s {frame === 'objectB' ? '(at rest in own frame)' : ''}
        </text>
      </svg>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[var(--muted)]">Ground v_A: {vA} m/s</label>
          <input type="range" min="-10" max="25" value={vA} onChange={(e) => setVA(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Ground v_B: {vB} m/s</label>
          <input type="range" min="-10" max="25" value={vB} onChange={(e) => setVB(Number(e.target.value))} className="w-full accent-indigo-500" />
        </div>
      </div>

      <div className="rounded-xl bg-[var(--card2)] border border-[var(--line)] px-3 py-2 text-center">
        <span className="scorr-mono text-xs font-extrabold" style={{ color: 'var(--teal)' }}>
          v_A,rel B = v_A − v_B = {vRel >= 0 ? `+${vRel}` : vRel} m/s
        </span>
      </div>
    </div>
  )
}

// ─── Velocity Graph Simulation ────────────────────────────────────────────────
function VelocityGraphSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [velocity, setVelocity] = useState(2)
  useEffect(() => {
    onSimStateChange?.({
      type: 'velocity-graph',
      velocity,
      time: 6,
      displacement: velocity * 6,
    })
  }, [velocity, onSimStateChange])
  const time = 6

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Velocity-Time Graph (Δt = 6 s)</h3>
        <p className="text-xs text-[var(--muted)] mt-0.5">Adjust velocity over a 6 s trip and observe the x-t and v-t graphs.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 flex-1">
        {/* x-t graph */}
        <div className="bg-[var(--card2)] border border-[var(--line)] rounded-xl p-3 flex flex-col">
          <p className="text-xs font-medium text-[var(--muted)] mb-2">Position vs Time (x-t)</p>
          <svg viewBox="0 0 120 80" className="flex-1">
            <line x1="10" y1="70" x2="110" y2="70" stroke="#cbd5e1" strokeWidth="1.5"/>
            <line x1="10" y1="10" x2="10" y2="70" stroke="#cbd5e1" strokeWidth="1.5"/>
            <text x="112" y="73" fontSize="7" fill="#94a3b8">t</text>
            <text x="8" y="8" fontSize="7" fill="#94a3b8">x</text>
            <text x="8" y="78" fontSize="6" fill="#94a3b8">0</text>
            <text x="102" y="78" fontSize="6" fill="#94a3b8">6 s</text>
            <line
              x1="10" y1="70"
              x2="110" y2={70 - Math.min((velocity / 15) * 55, 55)}
              stroke="#0d9488" strokeWidth="2.5"
            />
          </svg>
          <p className="text-xs text-center text-[var(--muted)] mt-1">slope = v = {velocity} m/s</p>
        </div>

        {/* v-t graph */}
        <div className="bg-[var(--card2)] border border-[var(--line)] rounded-xl p-3 flex flex-col">
          <p className="text-xs font-medium text-[var(--muted)] mb-2">Velocity vs Time (v-t)</p>
          <svg viewBox="0 0 120 80" className="flex-1">
            <line x1="10" y1="70" x2="110" y2="70" stroke="#cbd5e1" strokeWidth="1.5"/>
            <line x1="10" y1="10" x2="10" y2="70" stroke="#cbd5e1" strokeWidth="1.5"/>
            <text x="112" y="73" fontSize="7" fill="#94a3b8">t</text>
            <text x="8" y="8" fontSize="7" fill="#94a3b8">v</text>
            <text x="8" y="78" fontSize="6" fill="#94a3b8">0</text>
            <text x="102" y="78" fontSize="6" fill="#94a3b8">6 s</text>
            {/* horizontal line = constant velocity */}
            <line
              x1="10" y1={70 - Math.min((velocity / 15) * 55, 55)}
              x2="110" y2={70 - Math.min((velocity / 15) * 55, 55)}
              stroke="#6366f1" strokeWidth="2.5"
            />
            {/* shaded area = displacement */}
            <rect
              x="10"
              y={70 - Math.min((velocity / 15) * 55, 55)}
              width="100"
              height={Math.min((velocity / 15) * 55, 55)}
              fill="#6366f1" fillOpacity="0.15"
            />
          </svg>
          <p className="text-xs text-center text-[var(--muted)] mt-1">area = Δx = {velocity * time} m</p>
        </div>
      </div>

      <div>
        <label className="text-xs text-[var(--muted)] font-medium">Velocity: {velocity} m/s</label>
        <input
          type="range" min="-10" max="15" step="1" value={velocity}
          onChange={e => setVelocity(Number(e.target.value))}
          className="w-full mt-1 accent-teal-600"
        />
      </div>

      <p className="text-xs text-[var(--muted)] bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2">
        💡 The <span className="text-[var(--violet)] font-medium">shaded area</span> under the v-t graph equals displacement: Δx = v × Δt = ({velocity} m/s) × ({time} s) = {velocity * time} m.
      </p>
    </div>
  )
}

// ─── Acceleration Graph Simulation ───────────────────────────────────────────
function AccelerationGraphSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [v0, setV0] = useState(0)
  const [accel, setAccel] = useState(2)
  useEffect(() => {
    onSimStateChange?.({
      type: 'acceleration-graph',
      v0,
      accel,
      time: 4,
      finalVelocity: v0 + accel * 4,
    })
  }, [v0, accel, onSimStateChange])
  const t = 4
  const vf = v0 + accel * t

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Acceleration & Velocity</h3>
        <p className="text-xs text-[var(--muted)]">Adjust initial velocity and acceleration to see how velocity changes.</p>
      </div>

      <div className="bg-[var(--card2)] border border-[var(--line)] rounded-xl p-3">
        <p className="text-xs font-medium text-[var(--muted)] mb-2">Velocity vs Time (v-t)</p>
        <svg viewBox="0 0 220 100" className="w-full">
          <line x1="20" y1="80" x2="200" y2="80" stroke="#cbd5e1" strokeWidth="1.5"/>
          <line x1="20" y1="10" x2="20" y2="80" stroke="#cbd5e1" strokeWidth="1.5"/>
          <line x1="20" y1="45" x2="200" y2="45" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4"/>
          <text x="202" y="83" fontSize="7" fill="#94a3b8">t(s)</text>
          <text x="18" y="8" fontSize="7" fill="#94a3b8">v</text>
          <text x="14" y="48" fontSize="7" fill="#94a3b8">0</text>

          {/* v-t line */}
          {(() => {
            const yStart = 45 - Math.max(-35, Math.min(35, (v0 / 15) * 35))
            const yEnd = 45 - Math.max(-35, Math.min(35, (vf / 15) * 35))
            return (
              <>
                <line x1="20" y1={yStart} x2="200" y2={yEnd} stroke="#6366f1" strokeWidth="2.5"/>
                <circle cx="20" cy={yStart} r="4" fill="#6366f1"/>
                <circle cx="200" cy={yEnd} r="4" fill="#0d9488"/>
                <text x="8" y={yStart + 3} fontSize="7" fill="#6366f1">{v0}</text>
                <text x="203" y={yEnd + 3} fontSize="7" fill="#0d9488">{vf.toFixed(1)}</text>
              </>
            )
          })()}
          <text x="105" y="95" fontSize="7" fill="#94a3b8" textAnchor="middle">0 → {t} s</text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        {[
          { label: 'Initial velocity v₀', value: `${v0} m/s`, color: 'text-[var(--violet)]' },
          { label: 'Acceleration a', value: `${accel} m/s²`, color: accel >= 0 ? 'text-green-600' : 'text-red-500' },
          { label: `Final velocity (t=${t}s)`, value: `${vf.toFixed(1)} m/s`, color: 'text-[var(--teal)]' },
          { label: 'Speeding up?', value: (v0 >= 0 && vf > v0) || (v0 < 0 && vf < v0) ? 'Yes' : 'No', color: 'text-[var(--ink)]' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
            <p className="text-xs text-[var(--muted)]">{label}</p>
            <p className={`font-bold text-sm ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[var(--muted)]">v₀: {v0} m/s</label>
          <input type="range" min="-15" max="15" value={v0} onChange={e => setV0(Number(e.target.value))} className="w-full accent-indigo-500"/>
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">a: {accel} m/s²</label>
          <input type="range" min="-5" max="5" step="0.5" value={accel} onChange={e => setAccel(Number(e.target.value))} className="w-full accent-teal-600"/>
        </div>
      </div>
    </div>
  )
}

// ─── Projectile Motion Simulation ────────────────────────────────────────────
function ProjectileSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [angle, setAngle] = useState(30)
  const [speed, setSpeed] = useState(20)
  const [cliffHeight, setCliffHeight] = useState(0)
  const [interacted, setInteracted] = useState(false)
  const g = 9.8

  const rad = (angle * Math.PI) / 180
  const v0x = speed * Math.cos(rad)
  const v0y = speed * Math.sin(rad)
  const timeOfFlight = (v0y + Math.sqrt(v0y * v0y + 2 * g * cliffHeight)) / g
  const maxHeight = cliffHeight + (v0y * v0y) / (2 * g)
  const range = v0x * timeOfFlight

  useEffect(() => {
    onSimStateChange?.({
      type: 'projectile',
      angle,
      speed,
      cliffHeight,
      timeOfFlight,
      range,
      vx: v0x,
      interacted,
    })
  }, [angle, speed, cliffHeight, timeOfFlight, range, v0x, interacted, onSimStateChange])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width = canvas.offsetWidth
    const H = canvas.height = canvas.offsetHeight
    const pad = 30
    const maxRange = 60 // m, scale
    const maxH = 20    // m, scale

    const toX = (x: number) => pad + (x / maxRange) * (W - 2 * pad)
    const toY = (y: number) => H - pad - (y / maxH) * (H - 2 * pad)

    ctx.clearRect(0, 0, W, H)

    // Ground
    ctx.beginPath()
    ctx.moveTo(pad, toY(0))
    ctx.lineTo(W - pad, toY(0))
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke()

    // Trajectory
    ctx.beginPath()
    ctx.moveTo(toX(0), toY(0))
    let first = true
    for (let t = 0; t <= timeOfFlight; t += timeOfFlight / 80) {
      const x = v0x * t
      const y = v0y * t - 0.5 * g * t * t
      if (x > maxRange || y > maxH * 1.1) continue
      if (first) { ctx.moveTo(toX(x), toY(Math.max(0, y))); first = false }
      else ctx.lineTo(toX(x), toY(Math.max(0, y)))
    }
    ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke()

    // Peak marker
    const timePeak = v0y / g
    const xPeak = v0x * timePeak
    const yPeak = maxHeight
    if (xPeak <= maxRange && yPeak <= maxH) {
      ctx.beginPath()
      ctx.arc(toX(xPeak), toY(yPeak), 5, 0, Math.PI * 2)
      ctx.fillStyle = '#f59e0b'; ctx.fill()
      ctx.fillStyle = '#78350f'; ctx.font = '10px sans-serif'
      ctx.fillText(`h=${yPeak.toFixed(1)}m`, toX(xPeak) + 7, toY(yPeak))
    }

    // Launch point
    ctx.beginPath()
    ctx.arc(toX(0), toY(0), 6, 0, Math.PI * 2)
    ctx.fillStyle = '#0d9488'; ctx.fill()

    // Landing point
    const xLand = Math.min(range, maxRange)
    ctx.beginPath()
    ctx.arc(toX(xLand), toY(0), 5, 0, Math.PI * 2)
    ctx.fillStyle = '#ef4444'; ctx.fill()

    // Labels
    ctx.fillStyle = '#94a3b8'; ctx.font = '10px sans-serif'
    ctx.fillText('0', pad - 6, toY(0) + 14)
    ctx.fillText(`R=${range.toFixed(1)}m`, toX(xLand) - 20, toY(0) + 14)

  }, [angle, speed, v0x, v0y, timeOfFlight, maxHeight, range])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Projectile Motion Simulator</h3>
        <p className="text-xs text-[var(--muted)]">Adjust launch angle and speed. Watch how the trajectory changes.</p>
      </div>

      <canvas ref={canvasRef} className="w-full h-36 rounded-xl bg-[var(--card2)] border border-[var(--line)]"/>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-[var(--muted)]">Angle: {angle}°</label>
          <input type="range" min="0" max="85" value={angle} onChange={e => { setAngle(Number(e.target.value)); setInteracted(true) }} className="w-full accent-indigo-500"/>
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Speed: {speed} m/s</label>
          <input type="range" min="5" max="30" value={speed} onChange={e => { setSpeed(Number(e.target.value)); setInteracted(true) }} className="w-full accent-teal-600"/>
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Cliff: {cliffHeight} m</label>
          <input type="range" min="0" max="20" value={cliffHeight} onChange={e => { setCliffHeight(Number(e.target.value)); setInteracted(true) }} className="w-full accent-amber-500"/>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
        {[
          { label: 'Max Height', value: `${maxHeight.toFixed(1)} m` },
          { label: 'Fall / Flight Time', value: `${timeOfFlight.toFixed(2)} s` },
          { label: 'Range', value: `${range.toFixed(1)} m` },
          { label: 'Apex vₓ', value: `${v0x.toFixed(1)} m/s ≠ 0` },
          { label: 'Apex vᵧ', value: '0.0 m/s' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
            <p className="text-xs text-[var(--muted)]">{label}</p>
            <p className="font-bold text-sm text-[var(--ink)]">{value}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-[var(--muted)] bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2">
        💡 Try 45° for maximum range. Try 30° and 60° — they give the <strong>same range</strong>!
      </p>
    </div>
  )
}

// ─── Unit 2 Sim 1: Center of Mass ─────────────────────────────────────────────
function CenterOfMassSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [m1, setM1] = useState(4)
  const [m2, setM2] = useState(4)
  const [x1, setX1] = useState(1)
  const [x2, setX2] = useState(5)

  const xcm = (m1 * x1 + m2 * x2) / (m1 + m2)
  useEffect(() => {
    onSimStateChange?.({ type: 'center-of-mass', m1, m2, xcm })
  }, [m1, m2, xcm, onSimStateChange])
  const toSvgX = (x: number) => 40 + (x / 6) * 280

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4 overflow-y-auto">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Center of Mass Explorer</h3>
        <p className="text-xs text-[var(--muted)]">Adjust masses and positions to see where the system balances.</p>
      </div>

      <svg viewBox="0 0 360 120" className="w-full rounded-xl bg-[var(--card2)] border border-[var(--line)]">
        <line x1="40" y1="78" x2="320" y2="78" stroke="#94a3b8" strokeWidth="2" />
        {[0, 1, 2, 3, 4, 5, 6].map(t => (
          <g key={t}>
            <line x1={toSvgX(t)} y1="74" x2={toSvgX(t)} y2="82" stroke="#64748b" strokeWidth="1.5" />
            <text x={toSvgX(t)} y="95" textAnchor="middle" fontSize="9" fill="#64748b">{t}m</text>
          </g>
        ))}
        <circle cx={toSvgX(x1)} cy="56" r={8 + m1 * 1.4} fill="#334155" />
        <text x={toSvgX(x1)} y="59" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">{m1}kg</text>
        <circle cx={toSvgX(x2)} cy="56" r={8 + m2 * 1.4} fill="#1e293b" />
        <text x={toSvgX(x2)} y="59" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">{m2}kg</text>
        <polygon points={`${toSvgX(xcm)},78 ${toSvgX(xcm) - 7},92 ${toSvgX(xcm) + 7},92`} fill="#0d9488" />
        <text x={toSvgX(xcm)} y="110" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0d9488">
          x_cm = {xcm.toFixed(2)} m
        </text>
      </svg>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[var(--muted)]">m₁: {m1} kg</label>
          <input type="range" min="1" max="10" value={m1} onChange={e => setM1(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">m₂: {m2} kg</label>
          <input type="range" min="1" max="10" value={m2} onChange={e => setM2(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">x₁: {x1} m</label>
          <input type="range" min="0" max="6" step="0.5" value={x1} onChange={e => setX1(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">x₂: {x2} m</label>
          <input type="range" min="0" max="6" step="0.5" value={x2} onChange={e => setX2(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
      </div>

      <p className="text-xs text-[var(--muted)] bg-teal-50 border border-teal-100 rounded-lg px-3 py-2">
        💡 Notice x_cm always pulls closer to the heavier mass! Set m₁ = m₂ to see it land at the exact midpoint.
      </p>
    </div>
  )
}

// ─── Unit 2 Sim 2: Inclined Plane FBD ─────────────────────────────────────────
function InclineFbdSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [angle, setAngle] = useState(30)
  const [mass, setMass] = useState(5)
  const g = 10
  const rad = (angle * Math.PI) / 180
  const fg = mass * g
  const fn = fg * Math.cos(rad)
  const fpar = fg * Math.sin(rad)

  useEffect(() => {
    onSimStateChange?.({ type: 'incline-fbd', angle, fn, fg })
  }, [angle, fn, fg, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4 overflow-y-auto">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Inclined Plane FBD Simulator</h3>
        <p className="text-xs text-[var(--muted)]">Change the ramp angle θ and mass to see how F_N and mg sin θ trade off.</p>
      </div>

      <svg viewBox="0 0 360 150" className="w-full rounded-xl bg-[var(--card2)] border border-[var(--line)]">
        <polygon points={`60,130 300,130 60,${130 - Math.min(95, Math.tan(rad) * 140)}`} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
        <text x="255" y="124" fontSize="10" fontWeight="600" fill="#475569">θ = {angle}°</text>
        <g transform={`translate(170, ${130 - Math.min(48, Math.tan(rad) * 70)}) rotate(${angle * 0.6})`}>
          <rect x="-18" y="-22" width="36" height="22" rx="4" fill="#1e293b" />
          <text x="0" y="-8" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">{mass}kg</text>
          <line x1="0" y1="-11" x2="0" y2={-11 - Math.max(16, fn * 0.45)} stroke="#0d9488" strokeWidth="2.5" />
          <line x1="0" y1="-11" x2={Math.max(14, fpar * 0.45)} y2="-11" stroke="#4f46e5" strokeWidth="2.5" />
        </g>
        <line x1="170" y1="88" x2="170" y2="142" stroke="#ef4444" strokeWidth="2" />
      </svg>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[var(--muted)]">Angle θ: {angle}°</label>
          <input type="range" min="5" max="75" value={angle} onChange={e => setAngle(Number(e.target.value))} className="w-full accent-indigo-500" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Mass m: {mass} kg</label>
          <input type="range" min="1" max="15" value={mass} onChange={e => setMass(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'Weight (mg)', value: `${fg.toFixed(0)} N`, cls: 'text-red-600' },
          { label: 'Normal (mg cos θ)', value: `${fn.toFixed(1)} N`, cls: 'text-[var(--teal)]' },
          { label: 'Down Ramp (mg sin θ)', value: `${fpar.toFixed(1)} N`, cls: 'text-[var(--violet)]' },
        ].map(({ label, value, cls }) => (
          <div key={label} className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
            <p className="text-[11px] text-[var(--muted)]">{label}</p>
            <p className={`font-bold text-sm ${cls}`}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Unit 2 Sim 3: Newton's Third Law Push ────────────────────────────────────
function ThirdLawPushSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [mA, setMA] = useState(4)
  const [mB, setMB] = useState(2)
  const [force, setForce] = useState(24)

  const aA = force / mA
  const aB = force / mB

  useEffect(() => {
    onSimStateChange?.({ type: 'third-law-push', force, aA, aB })
  }, [force, aA, aB, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4 overflow-y-auto">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Newton&apos;s Third Law: Equal Forces, Different Accelerations</h3>
        <p className="text-xs text-[var(--muted)]">Two skaters push off each other on frictionless ice.</p>
      </div>

      <svg viewBox="0 0 360 115" className="w-full rounded-xl bg-[var(--card2)] border border-[var(--line)]">
        <line x1="20" y1="90" x2="340" y2="90" stroke="#cbd5e1" strokeWidth="2" />
        <rect x="95" y="48" width="44" height="38" rx="6" fill="#1e293b" />
        <text x="117" y="71" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">A: {mA}kg</text>
        <line x1="95" y1="67" x2={95 - Math.min(60, force)} y2="67" stroke="#0d9488" strokeWidth="3" />
        <text x="45" y="55" fontSize="9" fontWeight="700" fill="#0d9488">F_BonA = {force}N</text>

        <rect x="221" y="48" width="44" height="38" rx="6" fill="#334155" />
        <text x="243" y="71" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">B: {mB}kg</text>
        <line x1="265" y1="67" x2={265 + Math.min(60, force)} y2="67" stroke="#0d9488" strokeWidth="3" />
        <text x="275" y="55" fontSize="9" fontWeight="700" fill="#0d9488">F_AonB = {force}N</text>
      </svg>

      <div className="space-y-2.5">
        <div>
          <label className="text-xs text-[var(--muted)]">Mass A: {mA} kg</label>
          <input type="range" min="1" max="10" value={mA} onChange={e => setMA(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Mass B: {mB} kg</label>
          <input type="range" min="1" max="10" value={mB} onChange={e => setMB(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Push Force: {force} N</label>
          <input type="range" min="10" max="60" step="2" value={force} onChange={e => setForce(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
          <p className="text-xs text-[var(--muted)]">Acceleration A (F/m_A)</p>
          <p className="font-bold text-sm text-[var(--teal)]">{aA.toFixed(1)} m/s² left</p>
        </div>
        <div className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
          <p className="text-xs text-[var(--muted)]">Acceleration B (F/m_B)</p>
          <p className="font-bold text-sm text-[var(--violet)]">{aB.toFixed(1)} m/s² right</p>
        </div>
      </div>
    </div>
  )
}

// ─── Unit 2 Sim 4: Atwood Machine ─────────────────────────────────────────────
function AtwoodMachineSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [m1, setM1] = useState(4)
  const [m2, setM2] = useState(5)
  const g = 10
  const accel = Math.abs(m2 - m1) * g / (m1 + m2)
  const tension = (2 * m1 * m2 * g) / (m1 + m2)
  const heavier = m2 > m1 ? 'm₂ moves down' : m1 > m2 ? 'm₁ moves down' : 'Balanced (a = 0)'

  useEffect(() => {
    onSimStateChange?.({ type: 'atwood-machine', m1, m2, accel })
  }, [m1, m2, accel, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4 overflow-y-auto">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Atwood Machine Simulator</h3>
        <p className="text-xs text-[var(--muted)]">Adjust m₁ and m₂ to see how acceleration and tension respond (g = 10 m/s²).</p>
      </div>

      <svg viewBox="0 0 360 135" className="w-full rounded-xl bg-[var(--card2)] border border-[var(--line)]">
        <line x1="140" y1="15" x2="220" y2="15" stroke="#64748b" strokeWidth="3" />
        <line x1="180" y1="15" x2="180" y2="38" stroke="#64748b" strokeWidth="2" />
        <circle cx="180" cy="40" r="16" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        <line x1="164" y1="40" x2="164" y2="85" stroke="#475569" strokeWidth="2" />
        <line x1="196" y1="40" x2="196" y2="85" stroke="#475569" strokeWidth="2" />
        <rect x="146" y="85" width="36" height="32" rx="4" fill="#1e293b" />
        <text x="164" y="105" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">m₁={m1}</text>
        <rect x="178" y="85" width="36" height="32" rx="4" fill="#334155" />
        <text x="196" y="105" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">m₂={m2}</text>
        <text x="180" y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0d9488">{heavier}</text>
      </svg>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[var(--muted)]">m₁: {m1} kg</label>
          <input type="range" min="1" max="10" value={m1} onChange={e => setM1(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">m₂: {m2} kg</label>
          <input type="range" min="1" max="10" value={m2} onChange={e => setM2(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
          <p className="text-xs text-[var(--muted)]">Acceleration (a)</p>
          <p className="font-bold text-sm text-[var(--violet)]">{accel.toFixed(2)} m/s²</p>
        </div>
        <div className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
          <p className="text-xs text-[var(--muted)]">String Tension (T)</p>
          <p className="font-bold text-sm text-[var(--teal)]">{tension.toFixed(1)} N</p>
        </div>
      </div>
    </div>
  )
}

// ─── Unit 2 Sim 5: Uniform Circular Motion ────────────────────────────────────
function CircularMotionSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [speed, setSpeed] = useState(12)
  const [radius, setRadius] = useState(40)
  const [mass, setMass] = useState(1000)

  const ac = (speed * speed) / radius
  const fc = mass * ac
  const minMu = ac / 10

  useEffect(() => {
    onSimStateChange?.({ type: 'circular-motion', speed, fc, ac })
  }, [speed, fc, ac, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4 overflow-y-auto">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Uniform Circular Motion & Curve Grip</h3>
        <p className="text-xs text-[var(--muted)]">Explore how speed v and turn radius r affect centripetal force F_c = mv²/r.</p>
      </div>

      <svg viewBox="0 0 360 120" className="w-full rounded-xl bg-[var(--card2)] border border-[var(--line)]">
        <circle cx="180" cy="62" r="44" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5,4" />
        <circle cx="180" cy="62" r="3" fill="#64748b" />
        <circle cx="180" cy="18" r="7" fill="#1e293b" />
        <line x1="187" y1="18" x2={187 + Math.min(70, speed * 2.5)} y2="18" stroke="#4f46e5" strokeWidth="2.5" />
        <text x="235" y="15" fontSize="9" fontWeight="700" fill="#4f46e5">v = {speed} m/s</text>
        <line x1="180" y1="25" x2="180" y2="54" stroke="#0d9488" strokeWidth="2.5" />
        <text x="190" y="46" fontSize="9" fontWeight="700" fill="#0d9488">a_c = {ac.toFixed(1)} m/s²</text>
      </svg>

      <div className="space-y-2">
        <div>
          <label className="text-xs text-[var(--muted)]">Speed v: {speed} m/s</label>
          <input type="range" min="4" max="30" value={speed} onChange={e => setSpeed(Number(e.target.value))} className="w-full accent-indigo-500" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Turn Radius r: {radius} m</label>
          <input type="range" min="10" max="100" step="5" value={radius} onChange={e => setRadius(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Mass m: {mass} kg</label>
          <input type="range" min="500" max="2000" step="100" value={mass} onChange={e => setMass(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
          <p className="text-[11px] text-[var(--muted)]">a_c (v²/r)</p>
          <p className="font-bold text-sm text-[var(--violet)]">{ac.toFixed(2)} m/s²</p>
        </div>
        <div className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
          <p className="text-[11px] text-[var(--muted)]">F_c (mv²/r)</p>
          <p className="font-bold text-sm text-[var(--teal)]">{fc.toFixed(0)} N</p>
        </div>
        <div className="bg-[var(--card2)] rounded-xl p-2.5 border border-[var(--line)]">
          <p className="text-[11px] text-[var(--muted)]">Min μ_s (flat)</p>
          <p className="font-bold text-sm text-[var(--ink)]">{minMu.toFixed(2)}</p>
        </div>
      </div>
    </div>
  )
}


// ─── Unit 1D Sim: Kinematic Equations ────────────────────────────────────────
const KINEMATIC_EQUATIONS = [
  { id: 'no-dx', label: 'v = v₀ + at', missing: 'Δx' },
  { id: 'no-v', label: 'Δx = v₀t + ½at²', missing: 'v' },
  { id: 'no-t', label: 'v² = v₀² + 2aΔx', missing: 't' },
  { id: 'no-a', label: 'Δx = ½(v₀ + v)t', missing: 'a' },
]

function KinematicEquationsSim({
  onSimStateChange,
}: {
  onSimStateChange?: (state: SimStateSnapshot) => void
}) {
  const [selectedEq, setSelectedEq] = useState('no-vf')
  const [v0, setV0] = useState(4)
  const [accel, setAccel] = useState(2)
  const [time, setTime] = useState(4)

  const vf = v0 + accel * time
  const dx = v0 * time + 0.5 * accel * time * time

  useEffect(() => {
    onSimStateChange?.({
      type: 'kinematic-equations',
      selectedEquation: selectedEq,
      v0,
      accel,
      time,
      finalVelocity: vf,
      displacement: dx,
    })
  }, [selectedEq, v0, accel, time, vf, dx, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4 overflow-y-auto">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">
          Kinematic Equations Picker &amp; Motion Lab
        </h3>
        <p className="text-xs text-[var(--muted)]">
          Pick the equation that matches what&apos;s missing, then adjust v₀, a, and t.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {KINEMATIC_EQUATIONS.map((eq) => {
          const active = selectedEq === eq.id
          return (
            <button
              key={eq.id}
              type="button"
              onClick={() => setSelectedEq(eq.id)}
              className="min-h-[44px] rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors"
              style={{
                background: active ? 'var(--mint)' : 'var(--card)',
                border: `1.5px solid ${active ? 'var(--teal-bright)' : 'var(--line)'}`,
                color: 'var(--ink)',
              }}
            >
              <span className="scorr-mono block text-sm">{eq.label}</span>
              <span className="text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
                Missing: {eq.missing}
              </span>
            </button>
          )
        })}
      </div>

      <div className="space-y-2">
        <div>
          <label className="text-xs text-[var(--muted)]">Initial velocity v₀: {v0} m/s</label>
          <input
            type="range"
            min="-10"
            max="20"
            value={v0}
            onChange={(e) => setV0(Number(e.target.value))}
            aria-label="Initial velocity"
            className="w-full accent-teal-600"
          />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Acceleration a: {accel} m/s²</label>
          <input
            type="range"
            min="-5"
            max="5"
            step="0.5"
            value={accel}
            onChange={(e) => setAccel(Number(e.target.value))}
            aria-label="Acceleration"
            className="w-full accent-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs text-[var(--muted)]">Time t: {time} s</label>
          <input
            type="range"
            min="1"
            max="10"
            value={time}
            onChange={(e) => setTime(Number(e.target.value))}
            aria-label="Time in seconds"
            className="w-full accent-teal-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl p-2.5" style={{ background: 'var(--card)', border: '1px solid var(--line)' }}>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>Final Velocity (v)</p>
          <p className="scorr-mono font-bold text-sm" style={{ color: 'var(--teal)' }}>
            {vf.toFixed(1)} m/s
          </p>
        </div>
        <div className="rounded-xl p-2.5" style={{ background: 'var(--card)', border: '1px solid var(--line)' }}>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>Displacement (Δx)</p>
          <p className="scorr-mono font-bold text-sm" style={{ color: 'var(--violet)' }}>
            {dx.toFixed(1)} m
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Unit 3.1: Kinetic Energy Simulation ─────────────────────────────────────
function KineticEnergySim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [mass, setMass] = useState(2)
  const [velocity, setVelocity] = useState(3)
  const ke = 0.5 * mass * velocity * velocity

  useEffect(() => {
    onSimStateChange?.({ type: 'kinetic-energy', m1: mass, velocity, ke })
  }, [mass, velocity, ke, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Translational Kinetic Energy (K = ½mv²)</h3>
        <p className="text-xs text-[var(--muted)] mt-0.5">Adjust mass and velocity (including negative direction) and watch K.</p>
      </div>
      <div className="space-y-3 rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
        <div className="flex items-center justify-between text-xs font-bold">
          <span>Kinetic Energy K</span>
          <span className="scorr-mono text-base font-extrabold" style={{ color: 'var(--teal)' }}>{ke.toFixed(1)} J</span>
        </div>
        <div className="h-5 overflow-hidden rounded-full" style={{ background: 'var(--card2)' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.min(100, (ke / 200) * 100)}%`, background: 'var(--teal-bright)' }}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs font-semibold text-[var(--muted)]">
          Mass: <b className="text-[var(--ink)]">{mass} kg</b>
          <input type="range" min="1" max="8" step="1" value={mass} onChange={(e) => setMass(Number(e.target.value))} className="w-full mt-1 accent-teal-600" />
        </label>
        <label className="text-xs font-semibold text-[var(--muted)]">
          Velocity: <b className="text-[var(--ink)]">{velocity} m/s</b>
          <input type="range" min="-10" max="10" step="1" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full mt-1 accent-teal-600" />
        </label>
      </div>
    </div>
  )
}

// ─── Unit 3.2: Work & Angle Simulation ───────────────────────────────────────
function WorkForceAngleSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [force, setForce] = useState(20)
  const [distance, setDistance] = useState(4)
  const [angle, setAngle] = useState(0)
  const work = Math.round(force * distance * Math.cos((angle * Math.PI) / 180) * 10) / 10

  useEffect(() => {
    onSimStateChange?.({ type: 'work-force-angle', force, distance, angle, work })
  }, [force, distance, angle, work, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div>
        <h3 className="font-semibold text-[var(--ink)] text-sm">Work by a Constant Force (W = Fd cos θ)</h3>
        <p className="text-xs text-[var(--muted)] mt-0.5">Change the angle θ between force and displacement.</p>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl p-3 border border-[var(--line)] bg-[var(--card)]">
          <p className="text-xs text-[var(--muted)]">cos θ</p>
          <p className="scorr-mono font-bold text-sm">{Math.cos((angle * Math.PI) / 180).toFixed(2)}</p>
        </div>
        <div className="rounded-xl p-3 border border-[var(--line)] bg-[var(--card)]">
          <p className="text-xs text-[var(--muted)]">F∥ = F cos θ</p>
          <p className="scorr-mono font-bold text-sm">{(force * Math.cos((angle * Math.PI) / 180)).toFixed(1)} N</p>
        </div>
        <div className="rounded-xl p-3 border border-[var(--line)] bg-[var(--card)]">
          <p className="text-xs text-[var(--muted)]">Work W</p>
          <p className="scorr-mono font-bold text-sm" style={{ color: work > 0 ? 'var(--green)' : work < 0 ? 'var(--coral)' : 'var(--muted)' }}>
            {work > 0 ? `+${work}` : work} J
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <label className="text-xs font-semibold text-[var(--muted)]">
          Force: <b className="text-[var(--ink)]">{force} N</b>
          <input type="range" min="5" max="40" step="5" value={force} onChange={(e) => setForce(Number(e.target.value))} className="w-full mt-1 accent-teal-600" />
        </label>
        <label className="text-xs font-semibold text-[var(--muted)]">
          Distance: <b className="text-[var(--ink)]">{distance} m</b>
          <input type="range" min="1" max="10" step="1" value={distance} onChange={(e) => setDistance(Number(e.target.value))} className="w-full mt-1 accent-teal-600" />
        </label>
        <label className="text-xs font-semibold text-[var(--muted)]">
          Angle θ: <b className="text-[var(--ink)]">{angle}°</b>
          <input type="range" min="0" max="180" step="15" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full mt-1 accent-teal-600" />
        </label>
      </div>
    </div>
  )
}

// ─── Unit 3.3: Potential Energy Simulation ───────────────────────────────────
function PotentialEnergySim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [peMode, setPeMode] = useState<'gravity' | 'spring'>('gravity')
  const [height, setHeight] = useState(2)
  const [stretch, setStretch] = useState(0.1)
  const pe = peMode === 'gravity' ? 2 * 10 * height : 0.5 * 400 * stretch * stretch

  useEffect(() => {
    onSimStateChange?.({ type: 'potential-energy', peMode, pe, position: stretch })
  }, [peMode, pe, stretch, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-[var(--ink)] text-sm">Potential Energy Systems</h3>
          <p className="text-xs text-[var(--muted)]">Compare Block+Earth (mgy) and Block+Spring (½kx²).</p>
        </div>
        <div className="flex gap-1.5">
          {(['gravity', 'spring'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPeMode(m)}
              className="min-h-[36px] rounded-full px-3 text-xs font-extrabold capitalize"
              style={peMode === m ? { background: 'var(--teal)', color: '#fff' } : { background: 'var(--card)', border: '1px solid var(--line)' }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 text-center">
        <p className="text-xs text-[var(--muted)]">{peMode === 'gravity' ? 'U_g = m g y (m = 2 kg, g = 10 m/s²)' : 'U_s = ½ k x² (k = 400 N/m)'}</p>
        <p className="scorr-mono mt-1 text-2xl font-extrabold" style={{ color: 'var(--violet)' }}>{pe.toFixed(1)} J</p>
      </div>
      {peMode === 'gravity' ? (
        <label className="text-xs font-semibold text-[var(--muted)]">
          Height y: <b className="text-[var(--ink)]">{height} m</b>
          <input type="range" min="0" max="8" step="0.5" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full mt-1 accent-teal-600" />
        </label>
      ) : (
        <label className="text-xs font-semibold text-[var(--muted)]">
          Displacement x: <b className="text-[var(--ink)]">{stretch.toFixed(2)} m</b>
          <input type="range" min="-0.4" max="0.4" step="0.05" value={stretch} onChange={(e) => setStretch(Number(e.target.value))} className="w-full mt-1 accent-teal-600" />
        </label>
      )}
    </div>
  )
}

// ─── Unit 3.4: Conservation of Energy Simulation ─────────────────────────────
function EnergyConservationSim({ onSimStateChange }: { onSimStateChange?: (state: SimStateSnapshot) => void }) {
  const [height, setHeight] = useState(4)
  const [friction, setFriction] = useState(false)
  const eInit = 2 * 10 * height
  const eLost = friction ? Math.min(eInit, 24) : 0
  const eMech = eInit - eLost
  const vBottom = Math.sqrt(eMech)

  useEffect(() => {
    onSimStateChange?.({ type: 'energy-conservation', friction, eInit, eMech, finalVelocity: vBottom })
  }, [friction, eInit, eMech, vBottom, onSimStateChange])

  return (
    <div className="flex flex-col h-full px-4 py-4 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-[var(--ink)] text-sm">Ramp Energy Conservation (m = 2 kg, g = 10 m/s²)</h3>
          <p className="text-xs text-[var(--muted)]">Release from height h and toggle ramp friction.</p>
        </div>
        <button
          type="button"
          onClick={() => setFriction((f) => !f)}
          className="min-h-[36px] rounded-full px-3 text-xs font-extrabold"
          style={friction ? { background: 'var(--amber-soft)', color: 'var(--amber)', border: '1px solid var(--amber)' } : { background: 'var(--mint)', color: 'var(--teal)' }}
        >
          Friction: {friction ? 'ON (−24 J)' : 'OFF'}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl p-3 border border-[var(--line)] bg-[var(--card)]">
          <p className="text-xs text-[var(--muted)]">Initial U_i</p>
          <p className="scorr-mono font-bold text-sm" style={{ color: 'var(--violet)' }}>{eInit.toFixed(0)} J</p>
        </div>
        <div className="rounded-xl p-3 border border-[var(--line)] bg-[var(--card)]">
          <p className="text-xs text-[var(--muted)]">Bottom K_f</p>
          <p className="scorr-mono font-bold text-sm" style={{ color: 'var(--teal)' }}>{eMech.toFixed(0)} J</p>
        </div>
        <div className="rounded-xl p-3 border border-[var(--line)] bg-[var(--card)]">
          <p className="text-xs text-[var(--muted)]">Bottom Speed</p>
          <p className="scorr-mono font-bold text-sm">{vBottom.toFixed(1)} m/s</p>
        </div>
      </div>
      <label className="text-xs font-semibold text-[var(--muted)]">
        Start Height h: <b className="text-[var(--ink)]">{height} m</b>
        <input type="range" min="2" max="10" step="1" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full mt-1 accent-teal-600" />
      </label>
    </div>
  )
}
