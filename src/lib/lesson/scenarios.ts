import type { SimStateSnapshot } from '@/components/lesson/simulation-tab'

export interface SimScenario {
  id: string
  simTypeOverride?: string
  predictQuestion: string
  predictOptions: string[]
  predictCorrectIndex: number
  instruction: string
  targetDescription: string
  checkSuccess: (state: SimStateSnapshot, history: SimStateSnapshot[]) => boolean
  takeaway: string
}

export function resolveSimType(
  apTopic: string | null,
  simType: string | null,
  subjectSlug?: string
): string | null {
  if (subjectSlug && subjectSlug !== 'ap-physics-1') return null
  if (simType) return simType
  if (apTopic === '1.A') return 'numberline'
  if (apTopic === '1.B') return 'velocity-graph'
  if (apTopic === '1.C') return 'acceleration-graph'
  if (apTopic === '1.D') return 'kinematic-equations'
  if (apTopic === '1.E') return 'projectile'
  if (apTopic === '3.1' || apTopic === '3.A') return 'kinetic-energy'
  if (apTopic === '3.2' || apTopic === '3.B') return 'work-force-angle'
  if (apTopic === '3.3' || apTopic === '3.C') return 'potential-energy'
  if (apTopic === '3.4' || apTopic === '3.D') return 'energy-conservation'
  return null
}

const UNIT_1_SCENARIOS: Record<string, SimScenario[]> = {
  '1.A': [
    {
      id: '1a-s1',
      predictQuestion: 'Walk 8 m east, then 8 m back west. What happens to displacement vs. distance?',
      predictOptions: ['Both 16 m', 'Displacement 0 m, distance 16 m', 'Both 0 m'],
      predictCorrectIndex: 1,
      instruction: 'Move the puck +8 m east from Start xᵢ, then back to Start xᵢ (Δx = 0 m).',
      targetDescription: 'Finish with displacement 0 m and distance ≥ 16 m',
      checkSuccess: (s) => Math.abs(s.displacement ?? 99) < 0.05 && (s.distance ?? 0) >= 15.9,
      takeaway: 'Distance adds every step; displacement only compares finish to start.',
    },
    {
      id: '1a-s2',
      predictQuestion: 'If you finish west of the origin, what sign does displacement have?',
      predictOptions: ['Positive (+)', 'Negative (−)', 'Zero'],
      predictCorrectIndex: 1,
      instruction: 'Move the puck to finish at displacement Δx = −3 m from your Start xᵢ.',
      targetDescription: 'Finish at displacement −3 m',
      checkSuccess: (s) => Math.abs((s.displacement ?? 0) - -3) < 0.1,
      takeaway: 'Negative displacement means you ended up in the negative (west) direction.',
    },
    {
      id: '1a-s3',
      predictQuestion: 'Can two different trips have the same displacement but different distances?',
      predictOptions: ['Yes — backtracking adds distance', 'No — same Δx means same distance'],
      predictCorrectIndex: 0,
      instruction: 'Go past +5 m from Start xᵢ (or west first) and finish at displacement Δx = +5 m.',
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
      simTypeOverride: 'relative-velocity',
      predictQuestion: 'Car A moves at +18 m/s and Bus B moves at +8 m/s. What is Car A’s velocity in Bus B’s frame?',
      predictOptions: ['+10 m/s', '+26 m/s', '−10 m/s'],
      predictCorrectIndex: 0,
      instruction: 'Switch to Object B’s frame and adjust v_A and v_B until v_A,rel B = +10 m/s.',
      targetDescription: 'Object B’s frame with v_A,rel B = +10 m/s',
      checkSuccess: (s) => s.frame === 'objectB' && s.vRel === 10,
      takeaway: 'In B’s reference frame, B is at rest and A moves at v_A − v_B.',
    },
    {
      id: '1b-s4',
      predictQuestion: 'In 6 seconds at constant velocity, how do you find displacement from a v–t graph?',
      predictOptions: ['Area under the v–t line (v × Δt)', 'Slope of the v–t line'],
      predictCorrectIndex: 0,
      instruction: 'Adjust velocity until the area under the v–t graph gives Δx = +30 m over 6 s.',
      targetDescription: 'Match area under v–t graph = +30 m',
      checkSuccess: (s) => Math.abs((s.displacement ?? 0) - 30) < 0.5,
      takeaway: 'The area under a velocity-time graph equals displacement: Δx = v × Δt.',
    },
  ],
  '1.C': [
    {
      id: '1c-s1',
      predictQuestion: 'To reach the highest final velocity, how should v₀ and a point?',
      predictOptions: ['Same direction', 'Opposite directions'],
      predictCorrectIndex: 0,
      instruction: 'Reach final velocity ≥ 30 m/s, then brake to v_f ≈ 0 m/s.',
      targetDescription: 'Reach v_f ≥ 30 m/s, then brake to 0 m/s',
      checkSuccess: (_s, h) =>
        h.some((x) => (x.finalVelocity ?? 0) >= 30) &&
        h.some((x) => Math.abs(x.finalVelocity ?? 99) <= 1),
      takeaway: 'Same-sign v and a speeds you up; opposite-sign brakes you to zero.',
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
      predictQuestion: 'You know v₀, v, and a, and need Δx. What is the clean two-step path?',
      predictOptions: ['Find t with v = v₀ + at, then Δx', 'Guess Δx without time'],
      predictCorrectIndex: 0,
      instruction: 'Pick v = v₀ + at first to find t, then switch to Δx = v₀t + ½at².',
      targetDescription: 'Use v = v₀ + at, then Δx = v₀t + ½at²',
      checkSuccess: (_s, h) =>
        h.some((x) => x.selectedEquation === 'no-dx') &&
        h.some((x) => x.selectedEquation === 'no-v'),
      takeaway: 'Two-step problems chain equations: solve for t first, then plug into Δx.',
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
      predictQuestion: 'Launch horizontally (0°) off a cliff. If you double horizontal speed, what happens to fall time?',
      predictOptions: ['Stays the same', 'Doubles'],
      predictCorrectIndex: 0,
      instruction: 'Set Angle = 0°, Cliff ≥ 10 m, then test two different speeds and watch Fall Time.',
      targetDescription: 'Angle 0°, Cliff ≥ 10 m, test 2 speeds',
      checkSuccess: (_s, h) => {
        const cliffHits = h.filter((x) => (x.angle ?? 99) === 0 && (x.cliffHeight ?? 0) >= 10)
        return cliffHits.length >= 2 && new Set(cliffHits.map((x) => x.speed)).size >= 2
      },
      takeaway: 'Horizontal and vertical motion are independent: speed changes range, not fall time!',
    },
  ],
}

const UNIT_2_SCENARIOS: Record<string, SimScenario> = {
  'center-of-mass': {
    id: 'center-of-mass-s1',
    predictQuestion: 'If you make mass m₂ much heavier than m₁, which way does the center of mass shift?',
    predictOptions: ['Toward m₂', 'Toward m₁', 'Stays in the middle'],
    predictCorrectIndex: 0,
    instruction: 'Make m₁ and m₂ unequal and shift x_cm past 4.0 m.',
    targetDescription: 'Shift x_cm ≥ 4.0 m with unequal masses',
    checkSuccess: (s) => (s.xcm ?? 0) >= 4.0 && s.m1 !== s.m2,
    takeaway: 'Center of mass always pulls closer to the heavier mass.',
  },
  'incline-fbd': {
    id: 'incline-fbd-s1',
    predictQuestion: 'As you tilt a ramp steeper (larger θ), what happens to normal force F_N?',
    predictOptions: ['Decreases (mg cos θ)', 'Increases (mg sin θ)'],
    predictCorrectIndex: 0,
    instruction: 'Steepen the ramp until F_N drops to half of weight (θ ≥ 60°).',
    targetDescription: 'Reach F_N ≤ 0.5 × F_g (θ ≥ 60°)',
    checkSuccess: (s) => (s.fg ?? 1) > 0 && (s.fn ?? 999) <= (s.fg ?? 0) * 0.51,
    takeaway: 'F_N = mg cos θ shrinks as θ grows, while mg sin θ pulls down the ramp.',
  },
  'third-law-push': {
    id: 'third-law-push-s1',
    predictQuestion: 'A heavy skater and a light skater push off each other. Who feels the larger force?',
    predictOptions: ['Both feel the exact same force', 'The lighter skater'],
    predictCorrectIndex: 0,
    instruction: 'Increase the push force to ≥ 40 N and compare a_A and a_B.',
    targetDescription: 'Set push force ≥ 40 N',
    checkSuccess: (s) => (s.force ?? 0) >= 40,
    takeaway: 'Third-law pairs are always equal in magnitude; smaller mass just gets larger acceleration.',
  },
  'atwood-machine': {
    id: 'atwood-machine-s1',
    predictQuestion: 'In an Atwood machine, when is acceleration zero?',
    predictOptions: ['When m₁ = m₂', 'When m₂ is twice m₁'],
    predictCorrectIndex: 0,
    instruction: 'Balance m₁ = m₂ for a = 0, then make them unequal to accelerate.',
    targetDescription: 'Hit a = 0 (m₁ = m₂) and a ≥ 2 m/s²',
    checkSuccess: (_s, h) =>
      h.some((x) => (x.accel ?? 99) === 0) && h.some((x) => (x.accel ?? 0) >= 2),
    takeaway: 'Net force is (m₂ − m₁)g, so balanced masses give a = 0.',
  },
  'circular-motion': {
    id: 'circular-motion-s1',
    predictQuestion: 'If you double the speed v on the same curve, what happens to centripetal force F_c?',
    predictOptions: ['Quadruples (4×)', 'Doubles (2×)'],
    predictCorrectIndex: 0,
    instruction: 'Increase speed to ≥ 24 m/s and watch F_c.',
    targetDescription: 'Reach speed ≥ 24 m/s',
    checkSuccess: (s) => (s.speed ?? 0) >= 24,
    takeaway: 'F_c = mv²/r depends on v², so doubling speed quadruples the required grip.',
  },
}

const UNIT_3_SCENARIOS: Record<string, SimScenario[]> = {
  '3.1': [
    {
      id: '3a-s1',
      predictQuestion: 'If you double an object’s speed, what happens to its kinetic energy?',
      predictOptions: ['Quadruples (4×)', 'Doubles (2×)'],
      predictCorrectIndex: 0,
      instruction: 'Adjust mass and speed until kinetic energy reaches at least 72 J.',
      targetDescription: 'Reach K ≥ 72 J',
      checkSuccess: (s) => (s.ke ?? 0) >= 72,
      takeaway: 'K = ½mv² grows with v², so doubling speed quadruples kinetic energy.',
    },
    {
      id: '3a-s2',
      predictQuestion: 'If velocity becomes negative (moving backward), what sign does kinetic energy have?',
      predictOptions: ['Positive (K ≥ 0)', 'Negative (K < 0)'],
      predictCorrectIndex: 0,
      instruction: 'Drag velocity to −5 m/s or slower and check the sign of K.',
      targetDescription: 'Test negative velocity (v ≤ −5 m/s) with K > 0',
      checkSuccess: (s) => (s.velocity ?? 0) <= -5 && (s.ke ?? 0) > 0,
      takeaway: 'Kinetic energy is a scalar proportional to v², so it is never negative.',
    },
    {
      id: '3a-s3',
      predictQuestion: 'Keep mass constant and double velocity from 4 m/s to 8 m/s. How does K change?',
      predictOptions: ['Increases by 4×', 'Increases by 2×'],
      predictCorrectIndex: 0,
      instruction: 'Set velocity to 4 m/s, then raise it to 8 m/s and compare K.',
      targetDescription: 'Compare v = 4 m/s and v = 8 m/s',
      checkSuccess: (_s, h) => h.some((x) => x.velocity === 4) && h.some((x) => x.velocity === 8),
      takeaway: 'Every 2× jump in speed produces a 4× jump in kinetic energy.',
    },
  ],
  '3.2': [
    {
      id: '3b-s1',
      predictQuestion: 'At what angle between force and displacement does a nonzero force do ZERO work?',
      predictOptions: ['90° (perpendicular)', '0° (parallel)', '180° (opposite)'],
      predictCorrectIndex: 0,
      instruction: 'Set θ = 90° to see zero work, then push θ past 90° to see negative work.',
      targetDescription: 'Hit W = 0 J (90°) and W < 0 J',
      checkSuccess: (_s, h) => h.some((x) => x.angle === 90) && h.some((x) => (x.work ?? 0) < 0),
      takeaway: 'Only the parallel component F cos θ does work; perpendicular forces do zero work.',
    },
    {
      id: '3b-s2',
      predictQuestion: 'When force and displacement point in the same direction (θ = 0°), how do you maximize work?',
      predictOptions: ['Increase F and d at θ = 0°', 'Increase θ toward 90°'],
      predictCorrectIndex: 0,
      instruction: 'Keep θ = 0° and adjust Force and Distance until W = +120 J.',
      targetDescription: 'Reach W = +120 J at θ = 0°',
      checkSuccess: (s) => s.angle === 0 && Math.abs((s.work ?? 0) - 120) < 0.5,
      takeaway: 'At θ = 0°, cos 0° = 1 so the entire force transfers energy along the motion.',
    },
    {
      id: '3b-s3',
      predictQuestion: 'At θ = 60°, what fraction of F × d goes into work?',
      predictOptions: ['Half (cos 60° = 0.5)', 'All of it'],
      predictCorrectIndex: 0,
      instruction: 'Set θ = 60° with Force ≥ 20 N and Distance ≥ 4 m and compare W to F × d.',
      targetDescription: 'θ = 60° with F ≥ 20 N and d ≥ 4 m',
      checkSuccess: (s) => s.angle === 60 && (s.force ?? 0) >= 20 && (s.distance ?? 0) >= 4,
      takeaway: 'At 60°, only 50% of the force is parallel to displacement.',
    },
  ],
  '3.3': [
    {
      id: '3c-s1',
      predictQuestion: 'If you compress a spring (x < 0) instead of stretching it, what sign is U_s?',
      predictOptions: ['Positive (U_s = ½kx² ≥ 0)', 'Negative'],
      predictCorrectIndex: 0,
      instruction: 'Switch to Spring mode and stretch or compress until U_s ≥ 18 J.',
      targetDescription: 'Spring mode with U_s ≥ 18 J',
      checkSuccess: (s) => s.peMode === 'spring' && (s.pe ?? 0) >= 18,
      takeaway: 'Because x is squared in ½kx², both stretching and compressing store positive energy.',
    },
    {
      id: '3c-s2',
      predictQuestion: 'Does compressing a spring by −0.30 m store negative or positive energy?',
      predictOptions: ['Positive (+18 J)', 'Negative (−18 J)'],
      predictCorrectIndex: 0,
      instruction: 'In Spring mode, drag displacement x to −0.25 m or less and observe U_s.',
      targetDescription: 'Compress spring to x ≤ −0.25 m',
      checkSuccess: (s) => s.peMode === 'spring' && (s.position ?? 0) <= -0.25,
      takeaway: 'Squaring negative compression gives positive elastic potential energy.',
    },
    {
      id: '3c-s3',
      predictQuestion: 'In the Block+Earth system, what happens to U_g as height y increases?',
      predictOptions: ['Increases linearly (U_g = mgy)', 'Increases with y²'],
      predictCorrectIndex: 0,
      instruction: 'Switch to Gravity mode and raise height y until U_g ≥ 120 J.',
      targetDescription: 'Gravity mode with U_g ≥ 120 J',
      checkSuccess: (s) => s.peMode === 'gravity' && (s.pe ?? 0) >= 120,
      takeaway: 'Gravitational potential energy near Earth grows linearly with height: ΔU_g = mgΔy.',
    },
  ],
  '3.4': [
    {
      id: '3d-s1',
      predictQuestion: 'When friction acts on a sliding sled, what happens to total mechanical energy K + U_g?',
      predictOptions: ['Decreases (dissipated as thermal energy)', 'Stays constant'],
      predictCorrectIndex: 0,
      instruction: 'Turn Friction ON and compare Bottom K_f with Initial U_i.',
      targetDescription: 'Observe K_f < U_i with Friction ON',
      checkSuccess: (s) => Boolean(s.friction) && (s.eMech ?? 999) < (s.eInit ?? 0),
      takeaway: 'Without friction K + U is conserved; with friction, W_f < 0 reduces mechanical energy.',
    },
    {
      id: '3d-s2',
      predictQuestion: 'On a frictionless ramp, how can you reach a higher speed at the bottom?',
      predictOptions: ['Start from a greater height h', 'Only by increasing mass'],
      predictCorrectIndex: 0,
      instruction: 'Keep Friction OFF and raise Start Height h until bottom speed reaches ≥ 12 m/s.',
      targetDescription: 'Friction OFF with bottom speed ≥ 12 m/s',
      checkSuccess: (s) => !s.friction && (s.finalVelocity ?? 0) >= 12,
      takeaway: 'With no friction, v = √(2gh) depends only on height h and g, not mass.',
    },
    {
      id: '3d-s3',
      predictQuestion: 'From the same height h = 6 m, compare Friction OFF vs Friction ON.',
      predictOptions: ['Friction ON reduces K_f by 24 J', 'Both give the same K_f'],
      predictCorrectIndex: 0,
      instruction: 'Set height h = 6 m and test both Friction OFF and Friction ON.',
      targetDescription: 'Test h = 6 m with Friction OFF and ON',
      checkSuccess: (_s, h) =>
        h.some((x) => x.eInit === 120 && !x.friction) &&
        h.some((x) => x.eInit === 120 && Boolean(x.friction)),
      takeaway: 'Friction removes a fixed thermal amount from mechanical energy.',
    },
  ],
}

export function getScenariosForLesson(
  apTopic: string | null,
  simType: string | null,
  subjectSlug?: string
): SimScenario[] {
  const resolved = resolveSimType(apTopic, simType, subjectSlug)
  if (!resolved) return []

  const isPhysics1 = !subjectSlug || subjectSlug === 'ap-physics-1'
  if (isPhysics1 && apTopic && UNIT_1_SCENARIOS[apTopic]) {
    return UNIT_1_SCENARIOS[apTopic]
  }
  if (isPhysics1 && apTopic && UNIT_3_SCENARIOS[apTopic]) {
    return UNIT_3_SCENARIOS[apTopic]
  }

  const bySim: Record<string, SimScenario[]> = isPhysics1
    ? {
        numberline: UNIT_1_SCENARIOS['1.A'],
        'velocity-graph': UNIT_1_SCENARIOS['1.B'],
        'acceleration-graph': UNIT_1_SCENARIOS['1.C'],
        'kinematic-equations': UNIT_1_SCENARIOS['1.D'],
        projectile: UNIT_1_SCENARIOS['1.E'],
        'kinetic-energy': UNIT_3_SCENARIOS['3.1'],
        'work-force-angle': UNIT_3_SCENARIOS['3.2'],
        'potential-energy': UNIT_3_SCENARIOS['3.3'],
        'energy-conservation': UNIT_3_SCENARIOS['3.4'],
      }
    : {}
  if (bySim[resolved]) return bySim[resolved]

  const unit2Scenario = isPhysics1 ? UNIT_2_SCENARIOS[resolved] : undefined
  if (unit2Scenario) {
    return [unit2Scenario]
  }

  return []
}
