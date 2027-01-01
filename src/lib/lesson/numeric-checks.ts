/**
 * Server-only numeric answer key for "Try It" & Numeric Practice Sets.
 * NEVER import this file in any `'use client'` component.
 */
export interface NumericAnswerKey {
  expectedValue: number
  tolerance: number
  expectedDirection?: string
  explanation: string
  mistakeType: string
}

export const NUMERIC_ANSWER_KEYS: Record<string, NumericAnswerKey> = {
  // 1.A — Position, Displacement & Distance + 1D Vector Addition
  '1a-disp': {
    expectedValue: 5,
    tolerance: 0.1,
    expectedDirection: 'west',
    explanation: 'Δx = x_f − x_i = (−2 m) − (+3 m) = −5 m, which is 5 m west.',
    mistakeType: 'Displacement sign & direction: subtract initial from final (x_f − x_i)',
  },
  '1a-vec1d': {
    expectedValue: 6,
    tolerance: 0.1,
    expectedDirection: 'east',
    explanation: 'Net displacement = +11 m + (−5 m) = +6 m (6 m east).',
    mistakeType: '1D vector addition: opposite-direction vectors subtract',
  },
  '1a-dist': {
    expectedValue: 16,
    tolerance: 0.1,
    explanation: 'Distance adds every leg regardless of direction: 11 m + 5 m = 16 m.',
    mistakeType: 'Distance vs displacement: distance never subtracts backtracking',
  },

  // 1.B — Velocity, Speed & Relative Velocity
  '1b-avgv': {
    expectedValue: 4,
    tolerance: 0.15,
    expectedDirection: 'east',
    explanation: 'v_avg = Δx / Δt = (+24 m) / (6.0 s) = +4.0 m/s east.',
    mistakeType: 'Average velocity uses Δx / Δt with sign/direction',
  },
  '1b-relv': {
    expectedValue: 13,
    tolerance: 0.2,
    expectedDirection: 'east',
    explanation: 'v_A,rel B = v_A − v_B = 18 m/s − 5 m/s = +13 m/s east.',
    mistakeType: 'Relative velocity: subtract the observer frame velocity (v_A − v_B)',
  },

  // 1.C — Acceleration
  '1c-acc': {
    expectedValue: 3,
    tolerance: 0.15,
    expectedDirection: 'west',
    explanation: 'a = (v_f − v_i)/t = (6 − 18)/4 = −3.0 m/s² (3.0 m/s² west while moving east).',
    mistakeType: 'Slowing down means acceleration points opposite to velocity',
  },

  // 1.D — Kinematic Equations
  '1d-notime': {
    expectedValue: 16,
    tolerance: 0.2,
    explanation: 'Use v² = v₀² + 2aΔx: 0 = 12² + 2(−4.5)Δx → Δx = 144 / 9 = 16 m.',
    mistakeType: 'Kinematic equation choice: use v² = v₀² + 2aΔx when time is missing',
  },

  // 1.E — Projectile Motion
  '1e-cliff': {
    expectedValue: 24,
    tolerance: 0.5,
    explanation: 'Fall time t = √(2h/g) = √(2·20/10) = 2.0 s, so range x = v_x · t = 12 · 2.0 = 24 m.',
    mistakeType: 'Projectile independence: vertical height sets fall time, horizontal speed sets range',
  },

  // 2.1 — Systems & Center of Mass
  '2a-xcm': {
    expectedValue: 4.5,
    tolerance: 0.15,
    explanation: 'x_cm = (2·1 + 6·5.67? wait: (2·0 + 6·6)/(2+6) = 36/8 = 4.5 m).',
    mistakeType: 'Center of mass weighted average: Σ(m·x)/Σm pulls toward heavier mass',
  },

  // 2.2 — Forces & FBDs
  '2b-incline': {
    expectedValue: 25,
    tolerance: 0.6,
    explanation: 'F_parallel = mg sin(30°) = 5 · 10 · 0.5 = 25 N down the ramp.',
    mistakeType: 'Incline component: parallel force is mg sin θ, normal force is mg cos θ',
  },

  // 2.3 — Newton's Third Law
  '2c-pair': {
    expectedValue: 45,
    tolerance: 0.1,
    expectedDirection: 'left',
    explanation: 'By Newton’s Third Law, the wall pushes back with equal magnitude (45 N) in the opposite direction (left).',
    mistakeType: 'Newton Third Law: reaction force has equal magnitude even when masses differ',
  },

  // 2.4 — Newton's First & Second Laws
  '2d-atwood': {
    expectedValue: 2.5,
    tolerance: 0.15,
    explanation: 'a = (m₂ − m₁)g / (m₁ + m₂) = (5 − 3)(10) / (5 + 3) = 20 / 8 = 2.5 m/s².',
    mistakeType: 'Atwood system acceleration divides net force by total mass (m₁ + m₂)',
  },

  // 2.5 — Friction, Springs & Circular Motion
  '2e-circ': {
    expectedValue: 4000,
    tolerance: 50,
    explanation: 'F_c = m v² / r = 1000 · 20² / 100 = 4000 N inward.',
    mistakeType: 'Centripetal force scales with v²: F_c = mv²/r',
  },

  // 2.6 — Universal Gravitation
  '2f-grav': {
    expectedValue: 25,
    tolerance: 0.5,
    explanation: 'Doubling distance (r → 2r) cuts gravitational force by 1/2² = 1/4: 100 N / 4 = 25 N.',
    mistakeType: 'Inverse-square law: doubling separation divides gravitational force by 4',
  },

  // 3.1 — Translational Kinetic Energy
  '3a-ke': {
    expectedValue: 72,
    tolerance: 0.5,
    explanation: 'K = ½ m v² = 0.5 × 4 × 6² = 2 × 36 = 72 J.',
    mistakeType: 'Forgot to square v or dropped ½ in K = ½mv²',
  },
  'ap-physics-1-3a-scale': {
    expectedValue: 16,
    tolerance: 0.2,
    explanation: 'ΔK = ½ m (v_f² − v_i²) = 0.5 × 1.0 × (6.0² − 2.0²) = 0.5 × (36 − 4) = 16 J.',
    mistakeType: 'Computed ½m(v_f − v_i)² instead of ½m(v_f² − v_i²)',
  },

  // 3.2 — Work
  '3b-work': {
    expectedValue: 60,
    tolerance: 0.5,
    explanation: 'W = F d cos θ = 30 × 4 × cos 60° = 120 × 0.5 = 60 J.',
    mistakeType: 'Multiplied F × d without cos θ in W = Fd cos θ',
  },
  'ap-physics-1-3b-wet': {
    expectedValue: 30,
    tolerance: 0.5,
    explanation: 'Area under the triangular F–x graph is W = ½ × base × height = ½ × 5.0 × 12 = 30 J.',
    mistakeType: 'Used rectangle area F_max × d instead of triangle area ½ F_max × d',
  },

  // 3.3 — Potential Energy
  '3c-pe': {
    expectedValue: 16,
    tolerance: 0.5,
    explanation: 'U_s = ½ k x² = 0.5 × 800 × (0.20)² = 400 × 0.04 = 16 J.',
    mistakeType: 'Forgot to square x or dropped ½ in U_s = ½kx²',
  },
  'ap-physics-1-3c-ug': {
    expectedValue: 50,
    tolerance: 0.5,
    explanation: 'ΔU_g = m g (y_f − y_i) = 2.0 × 10 × (3.5 − 1.0) = 20 × 2.5 = 50 J.',
    mistakeType: 'Used final height 3.5 m instead of Δy = y_f − y_i = 2.5 m',
  },

  // 3.4 — Conservation of Energy & Power
  '3d-power': {
    expectedValue: 400,
    tolerance: 5,
    explanation: 'P = W / Δt = (m g h) / Δt = (40 × 10 × 5) / 5 = 2000 / 5 = 400 W.',
    mistakeType: 'Forgot to divide work by Δt when calculating power',
  },
  'ap-physics-1-3d-fric': {
    expectedValue: 30,
    tolerance: 0.5,
    explanation: 'Initial potential energy U_i = 2.0 × 10 × 5.0 = 100 J. Final K_f = 70 J, so friction dissipated 100 − 70 = 30 J.',
    mistakeType: 'Confused remaining kinetic energy with energy dissipated by friction',
  },
}
