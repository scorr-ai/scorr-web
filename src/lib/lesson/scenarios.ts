import type { SimStateSnapshot } from '@/components/lesson/simulation-tab'

export interface SimScenario {
  id: string
  predictQuestion: string
  predictOptions: string[]
  predictCorrectIndex: number
  instruction: string
  targetDescription: string
  checkSuccess: (state: SimStateSnapshot, history: SimStateSnapshot[]) => boolean
  takeaway: string
}

export function resolveSimType(apTopic: string | null, simType: string | null): string | null {
  if (simType) return simType
  if (apTopic === '1.A') return 'numberline'
  if (apTopic === '1.B') return 'velocity-graph'
  if (apTopic === '1.C') return 'acceleration-graph'
  if (apTopic === '1.D') return 'kinematic-equations'
  if (apTopic === '1.E') return 'projectile'
  return null
}

const UNIT_1_SCENARIOS: Record<string, SimScenario[]> = {
  '1.A': [
    {
      id: '1a-s1',
      predictQuestion: 'Walk 8 m east, then 8 m back west. What happens to displacement vs. distance?',
      predictOptions: ['Both 16 m', 'Displacement 0 m, distance 16 m', 'Both 0 m'],
      predictCorrectIndex: 1,
      instruction: 'Drag the ball to +8 m, then back to 0 m.',
      targetDescription: 'Finish with displacement 0 m and distance ≥ 16 m',
      checkSuccess: (s) => Math.abs(s.displacement ?? 99) < 0.05 && (s.distance ?? 0) >= 15.9,
      takeaway: 'Distance adds every step; displacement only compares finish to start.',
    },
    {
      id: '1a-s2',
      predictQuestion: 'If you finish west of the origin, what sign does displacement have?',
      predictOptions: ['Positive (+)', 'Negative (−)', 'Zero'],
      predictCorrectIndex: 1,
      instruction: 'Move the ball to finish at x = −3 m.',
      targetDescription: 'Finish at displacement −3 m',
      checkSuccess: (s) => Math.abs((s.displacement ?? 0) - -3) < 0.1,
      takeaway: 'Negative displacement means you ended up in the negative (west) direction.',
    },
    {
      id: '1a-s3',
      predictQuestion: 'Can two different trips have the same displacement but different distances?',
      predictOptions: ['Yes — backtracking adds distance', 'No — same Δx means same distance'],
      predictCorrectIndex: 0,
      instruction: 'Go past +5 m (or west first) and finish at +5 m.',
      targetDescription: 'Finish at displacement +5 m with distance ≥ 11 m',
      checkSuccess: (s) => Math.abs((s.displacement ?? 0) - 5) < 0.1 && (s.distance ?? 0) >= 10.9,
      takeaway: 'Many paths can share the same Δx while having very different distances.',
    },
  ],
  '1.B': [
    {
      id: '1b-s1',
      predictQuestion: 'On a position-time graph, what does a steeper slope mean?',
      predictOptions: ['Greater speed', 'Smaller speed', 'Zero acceleration'],
      predictCorrectIndex: 0,
      instruction: 'Set a high velocity, then set velocity to 0 m/s.',
      targetDescription: 'Try velocity ≥ 8 m/s and also 0 m/s',
      checkSuccess: (_s, h) => h.some((x) => (x.velocity ?? 0) >= 8) && h.some((x) => (x.velocity ?? 99) === 0),
      takeaway: 'Slope of x(t) equals velocity; flat (zero slope) means at rest.',
    },
    {
      id: '1b-s2',
      predictQuestion: 'When velocity is negative, what happens to position and speed?',
      predictOptions: ['Position decreases, speed stays positive', 'Both become negative'],
      predictCorrectIndex: 0,
      instruction: 'Drag velocity below 0 m/s and watch the x(t) slope.',
      targetDescription: 'Set a negative velocity (v ≤ −4 m/s)',
      checkSuccess: (s) => (s.velocity ?? 0) <= -4,
      takeaway: 'Negative velocity means moving in the negative direction; speed is |v| ≥ 0.',
    },
    {
      id: '1b-s3',
      predictQuestion: 'How do you find displacement from a velocity-time graph?',
      predictOptions: ['Area under the v–t graph', 'Slope of the v–t graph'],
      predictCorrectIndex: 0,
      instruction: 'Adjust velocity so displacement over 5 s hits +25 m.',
      targetDescription: 'Hit displacement = +25 m (v = +5 m/s over 5 s)',
      checkSuccess: (s) => Math.abs((s.displacement ?? 0) - 25) < 1,
      takeaway: 'Area under v(t) gives displacement Δx = v · Δt.',
    },
  ],
  '1.C': [
    {
      id: '1c-s1',
      predictQuestion: 'To reach the highest final velocity, how should v₀ and a point?',
      predictOptions: ['Same direction', 'Opposite directions'],
      predictCorrectIndex: 0,
      instruction: 'Set positive v₀ and positive acceleration, then try a = 0.',
      targetDescription: 'Reach final velocity ≥ 30 m/s',
      checkSuccess: (s) => (s.finalVelocity ?? 0) >= 30,
      takeaway: 'Same-sign v and a means speeding up.',
    },
    {
      id: '1c-s2',
      predictQuestion: 'If v₀ is positive and a is negative, what is the object doing at first?',
      predictOptions: ['Slowing down', 'Speeding up'],
      predictCorrectIndex: 0,
      instruction: 'Set v₀ > 0 and a < 0.',
      targetDescription: 'Set v₀ ≥ 10 m/s and a ≤ −2 m/s²',
      checkSuccess: (s) => (s.v0 ?? 0) >= 10 && (s.accel ?? 0) <= -2,
      takeaway: 'Opposite signs of v and a always mean slowing down.',
    },
    {
      id: '1c-s3',
      predictQuestion: 'When an object reverses direction, does acceleration become zero?',
      predictOptions: ['No — a stays constant while v crosses 0', 'Yes — a is 0 at the turnaround'],
      predictCorrectIndex: 0,
      instruction: 'Adjust v₀ and a so final velocity becomes negative.',
      targetDescription: 'Make final velocity cross zero (v_f < 0 while v₀ > 0)',
      checkSuccess: (s) => (s.v0 ?? 0) > 0 && (s.finalVelocity ?? 0) < 0,
      takeaway: 'At the turnaround instant v = 0, but acceleration is still nonzero!',
    },
  ],
  '1.D': [
    {
      id: '1d-s1',
      predictQuestion: 'Time t is NOT given in the problem. Which kinematic equation survives?',
      predictOptions: ['v² = v₀² + 2aΔx', 'Δx = v₀t + ½at²'],
      predictCorrectIndex: 0,
      instruction: 'Select the timeless equation in the picker.',
      targetDescription: 'Select v² = v₀² + 2aΔx (Missing: t)',
      checkSuccess: (s) => s.selectedEquation === 'no-t',
      takeaway: 'When time is missing, v² = v₀² + 2aΔx is your fastest tool.',
    },
    {
      id: '1d-s2',
      predictQuestion: 'Displacement Δx is NOT given. Which equation fits?',
      predictOptions: ['v = v₀ + at', 'v² = v₀² + 2aΔx'],
      predictCorrectIndex: 0,
      instruction: 'Select the equation without Δx.',
      targetDescription: 'Select v = v₀ + at (Missing: Δx)',
      checkSuccess: (s) => s.selectedEquation === 'no-dx',
      takeaway: 'v = v₀ + at connects velocity, acceleration, and time without Δx.',
    },
    {
      id: '1d-s3',
      predictQuestion: 'If you know v₀, a, and t, how does Δx change when you double t from rest?',
      predictOptions: ['Doubles (2×)', 'Quadruples (4×)'],
      predictCorrectIndex: 1,
      instruction: 'Set v₀ = 0, a = 2 m/s², and t = 6 s.',
      targetDescription: 'Achieve Δx ≥ 36 m with v₀ = 0',
      checkSuccess: (s) => (s.v0 ?? 1) === 0 && (s.displacement ?? 0) >= 36,
      takeaway: 'From rest, Δx = ½at² grows with t² — doubling time quadruples distance.',
    },
  ],
  '1.E': [
    {
      id: '1e-s1',
      predictQuestion: 'Same launch speed: which angle gives the longest range on level ground?',
      predictOptions: ['30°', '45°', '60°'],
      predictCorrectIndex: 1,
      instruction: 'Try 30°, 45°, and 60° at the same speed.',
      targetDescription: 'Test 45° and compare with 30° or 60°',
      checkSuccess: (_s, h) => h.some((x) => x.angle === 45) && h.some((x) => x.angle !== 45),
      takeaway: '45° maximizes range; complementary angles like 30° and 60° tie.',
    },
    {
      id: '1e-s2',
      predictQuestion: 'At the very top of its arc, what is the ball’s horizontal velocity vₓ?',
      predictOptions: ['Zero', 'Equal to v₀ cos θ (nonzero)'],
      predictCorrectIndex: 1,
      instruction: 'Launch at 60° and check vₓ.',
      targetDescription: 'Observe nonzero vₓ at angle 60°',
      checkSuccess: (s) => s.angle === 60 && (s.vx ?? 0) > 0,
      takeaway: 'Apex trap: v_y = 0 at the peak, but vₓ never stops!',
    },
    {
      id: '1e-s3',
      predictQuestion: 'If you increase launch speed, what happens to range?',
      predictOptions: ['Increases', 'Stays the same'],
      predictCorrectIndex: 0,
      instruction: 'Increase speed to ≥ 25 m/s.',
      targetDescription: 'Reach range ≥ 50 m',
      checkSuccess: (s) => (s.range ?? 0) >= 50,
      takeaway: 'Faster horizontal speed covers more ground during the flight.',
    },
  ],
}

const UNIT_2_SINGLE_CHALLENGE: Record<string, string> = {
  'center-of-mass': 'Balance the system with unequal masses and watch x_cm shift.',
  'incline-fbd': 'Find the angle where normal force F_N drops to half the weight.',
  'third-law-push': 'Push harder and watch both forces grow equally.',
  'atwood-machine': 'Make the system barely accelerate, then speed it up.',
  'circular-motion': 'Double the speed and watch centripetal force F_c quadruple.',
}

export function getScenariosForLesson(
  apTopic: string | null,
  simType: string | null
): SimScenario[] {
  const resolved = resolveSimType(apTopic, simType)
  if (!resolved) return []

  if (apTopic && UNIT_1_SCENARIOS[apTopic]) {
    return UNIT_1_SCENARIOS[apTopic]
  }

  const bySim: Record<string, SimScenario[]> = {
    numberline: UNIT_1_SCENARIOS['1.A'],
    'velocity-graph': UNIT_1_SCENARIOS['1.B'],
    'acceleration-graph': UNIT_1_SCENARIOS['1.C'],
    'kinematic-equations': UNIT_1_SCENARIOS['1.D'],
    projectile: UNIT_1_SCENARIOS['1.E'],
  }
  if (bySim[resolved]) return bySim[resolved]

  const unit2Copy = UNIT_2_SINGLE_CHALLENGE[resolved]
  if (unit2Copy) {
    return [
      {
        id: `${resolved}-s1`,
        predictQuestion: 'Before adjusting the sliders, predict what happens when you change the main parameter.',
        predictOptions: ['It changes proportionally', 'It stays constant'],
        predictCorrectIndex: 0,
        instruction: unit2Copy,
        targetDescription: unit2Copy,
        checkSuccess: () => true,
        takeaway: 'Nice exploration — keep these relationships in mind for the quick checks.',
      },
    ]
  }

  return []
}
