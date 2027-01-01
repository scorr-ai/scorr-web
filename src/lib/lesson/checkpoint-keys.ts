/**
 * Server-only answer keys for Confidence Checkpoint questions.
 * NEVER import this file in Client Components.
 */
export interface CheckpointAnswerKey {
  kind: 'numeric' | 'trap' | 'graph'
  /** For numeric questions */
  expectedValue?: number
  tolerance?: number
  expectedDirection?: string
  /** For MCQ trap / graph questions */
  correctIndex?: number
  explanation: string
  mistakeType: string
}

export const CHECKPOINT_KEYS: Record<string, CheckpointAnswerKey> = {
  'cp-1a-num': {
    kind: 'numeric',
    expectedValue: 9,
    tolerance: 0.1,
    expectedDirection: 'west (−)',
    explanation: 'Δx = x_f − x_i = −5 − (+4) = −9 m, which is 9 m west.',
    mistakeType: 'Displacement sign/subtraction error (Δx = xf − xi)',
  },
  'cp-1a-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Distance adds every meter walked (120 + 120 = 240 m), while displacement is 0 m because you returned to start.',
    mistakeType: 'Confused distance with displacement on a round trip',
  },
  'cp-1a-graph': {
    kind: 'graph',
    correctIndex: 1,
    explanation: 'Opposite-direction 1D vectors partially cancel: subtract magnitudes and keep the larger vector’s direction.',
    mistakeType: '1D opposite-direction vector addition error',
  },
  'cp-1b-num': {
    kind: 'numeric',
    expectedValue: 9,
    tolerance: 0.1,
    expectedDirection: 'east (+)',
    explanation: 'v_A,rel B = v_A − v_B = 24 − 15 = +9 m/s east.',
    mistakeType: 'Relative velocity subtraction error (added instead of subtracted)',
  },
  'cp-1b-trap': {
    kind: 'trap',
    correctIndex: 0,
    explanation: 'Velocity carries direction (−12 m/s), while speed is always non-negative (+12 m/s).',
    mistakeType: 'Negative speed misconception',
  },
  'cp-1b-graph': {
    kind: 'graph',
    correctIndex: 1,
    explanation: 'Area under a v–t graph equals displacement: Δx = (+4 m/s)(5 s) = +20 m.',
    mistakeType: 'Confused v–t area (displacement) with slope (acceleration)',
  },
  'cp-1c-num': {
    kind: 'numeric',
    expectedValue: 2,
    tolerance: 0.05,
    explanation: 'a = Δv / Δt = (10 − 2) / 4 = 2 m/s².',
    mistakeType: 'Acceleration Δv/Δt calculation error',
  },
  'cp-1c-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'When velocity and acceleration have opposite signs, the object slows down.',
    mistakeType: 'Opposite-sign v and a speeding-up trap',
  },
  'cp-1c-graph': {
    kind: 'graph',
    correctIndex: 1,
    explanation: 'At the peak v = 0, but the slope of v(t) is still −g ≠ 0.',
    mistakeType: 'Apex acceleration = 0 trap',
  },
  'cp-1d-num': {
    kind: 'numeric',
    expectedValue: 6,
    tolerance: 0.1,
    explanation: 'v² = v₀² + 2aΔx = 0 + 2(2)(9) = 36, so v = 6 m/s.',
    mistakeType: 'Forgot square root in v² = v₀² + 2aΔx',
  },
  'cp-1d-trap': {
    kind: 'trap',
    correctIndex: 2,
    explanation: 'v² = v₀² + 2aΔx is the only kinematic equation without time t.',
    mistakeType: 'Kinematic equation selection without time',
  },
  'cp-1e-num': {
    kind: 'numeric',
    expectedValue: 2,
    tolerance: 0.05,
    explanation: 'Horizontal motion has constant vx: Δx = v_x · t = 4 × 0.5 = 2 m.',
    mistakeType: 'Projectile horizontal range Δx = vx·t error',
  },
  'cp-1e-trap': {
    kind: 'trap',
    correctIndex: 0,
    explanation: 'At the apex v_y = 0, while horizontal velocity v_x stays constant and nonzero.',
    mistakeType: 'Projectile apex velocity = 0 trap',
  },
  'cp-21-num': {
    kind: 'numeric',
    expectedValue: 4,
    tolerance: 0.1,
    explanation: 'x_cm = (2·0 + 4·6) / (2 + 4) = 24 / 6 = 4 m.',
    mistakeType: 'Center-of-mass weighted average error',
  },
  'cp-21-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Internal forces come in Third-Law pairs within the system and do not change v_cm.',
    mistakeType: 'Internal forces accelerating system COM trap',
  },
  'cp-22-num': {
    kind: 'numeric',
    expectedValue: 50,
    tolerance: 0.5,
    explanation: 'On a horizontal floor with no vertical acceleration, F_N = mg = 5 × 10 = 50 N.',
    mistakeType: 'Normal force F_N = mg calculation error',
  },
  'cp-22-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Parallel to the incline is mg sin θ; perpendicular (normal) is mg cos θ.',
    mistakeType: 'Swapped sin θ and cos θ on an incline',
  },
  'cp-23-num': {
    kind: 'numeric',
    expectedValue: 60,
    tolerance: 0.5,
    explanation: 'By Newton’s Third Law, action-reaction forces always have equal magnitude (60 N).',
    mistakeType: 'Thought unequal masses feel unequal Third-Law forces',
  },
  'cp-23-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Third-Law pairs act on different objects, so they never appear on the same FBD.',
    mistakeType: 'Third-Law forces cancel misconception',
  },
  'cp-24-num': {
    kind: 'numeric',
    expectedValue: 4,
    tolerance: 0.1,
    explanation: 'ΣF = 18 − 6 = 12 N, so a = ΣF / m = 12 / 3 = 4 m/s².',
    mistakeType: 'Newton Second Law ΣF = ma net force error',
  },
  'cp-24-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Constant velocity means zero acceleration, so ΣF = ma = 0 N.',
    mistakeType: 'Thought motion requires a net force (Aristotelian trap)',
  },
  'cp-25-num': {
    kind: 'numeric',
    expectedValue: 5,
    tolerance: 0.1,
    explanation: 'a_c = v² / r = 10² / 20 = 100 / 20 = 5 m/s².',
    mistakeType: 'Centripetal acceleration a_c = v²/r error',
  },
  'cp-25-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Never draw centrifugal or F_c as a separate force; centripetal force is the net inward sum of real forces.',
    mistakeType: 'Centrifugal force FBD trap',
  },
  'cp-26-num': {
    kind: 'numeric',
    expectedValue: 4,
    tolerance: 0.1,
    explanation: 'By the inverse-square law (1/3² = 1/9), F_new = 36 / 9 = 4 N.',
    mistakeType: 'Linear distance scaling instead of inverse-square (1/r²)',
  },
  'cp-26-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Always measure center-to-center distance: r = R + h = R + R = 2R.',
    mistakeType: 'Altitude trap: used h instead of R + h',
  },
  'cp-31-num': {
    kind: 'numeric',
    expectedValue: 49,
    tolerance: 0.5,
    explanation: 'K = ½ m v² = 0.5 × 2.0 × 7.0² = 49 J.',
    mistakeType: 'Kinetic energy K = ½mv² calculation error',
  },
  'cp-31-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Kinetic energy is a scalar proportional to v², so reversing direction leaves K unchanged.',
    mistakeType: 'Negative kinetic energy misconception',
  },
  'cp-32-num': {
    kind: 'numeric',
    expectedValue: 50,
    tolerance: 0.5,
    explanation: 'W = F d cos 0° = 10 × 5.0 × 1 = 50 J.',
    mistakeType: 'Work W = Fd cos θ calculation error',
  },
  'cp-32-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Normal force is perpendicular (90°) to horizontal displacement, so cos 90° = 0 and W = 0.',
    mistakeType: 'Thought perpendicular normal force does work',
  },
  'cp-33-num': {
    kind: 'numeric',
    expectedValue: 120,
    tolerance: 1,
    explanation: 'ΔU_g = m g Δy = 4.0 × 10 × 3.0 = 120 J.',
    mistakeType: 'Gravitational potential energy ΔU_g = mgΔy error',
  },
  'cp-33-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Because x is squared in U_s = ½kx², both compression and stretch store positive energy.',
    mistakeType: 'Thought compressed spring has negative potential energy',
  },
  'cp-34-num': {
    kind: 'numeric',
    expectedValue: 10,
    tolerance: 0.2,
    explanation: 'mgh = ½mv² → v = √(2gh) = √(2 × 10 × 5.0) = 10 m/s.',
    mistakeType: 'Conservation of energy v = sqrt(2gh) error',
  },
  'cp-34-trap': {
    kind: 'trap',
    correctIndex: 1,
    explanation: 'Both lift the same mass by the same height (same work mgh), but half the time means twice the power (P = W/Δt).',
    mistakeType: 'Confused work with power',
  },
}
