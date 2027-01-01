import type { DiagramKey } from '@/components/lesson/lesson-diagrams'
import { normalizeApTopicKey } from './learn-and-try'

export interface CheckpointQuestionPrompt {
  id: string
  kind: 'numeric' | 'trap' | 'graph'
  skillLabel: string
  question: string
  /** Present for trap / graph multiple-choice questions */
  options?: string[]
  /** Present for numeric questions */
  unit?: string
  directionOptions?: string[]
  /** Optional SVG diagram for graph/diagram questions */
  diagram?: DiagramKey
}

const CHECKPOINT_PROMPTS_BY_TOPIC: Record<string, CheckpointQuestionPrompt[]> = {
  '1.A': [
    {
      id: 'cp-1a-num',
      kind: 'numeric',
      skillLabel: 'Compute displacement Δx = xf − xi with direction',
      question: 'A cyclist starts at x_i = +4 m and rides to x_f = −5 m. What is the displacement?',
      unit: 'm',
      directionOptions: ['east (+)', 'west (−)'],
    },
    {
      id: 'cp-1a-trap',
      kind: 'trap',
      skillLabel: 'Distinguish distance vs. displacement on a round trip',
      question: 'You jog 120 m north and then 120 m back south to your starting bench. Which statement is true?',
      options: [
        'Distance is 0 m and displacement is 240 m',
        'Distance is 240 m and displacement is 0 m',
        'Both distance and displacement are 240 m',
      ],
    },
    {
      id: 'cp-1a-graph',
      kind: 'graph',
      skillLabel: 'Read vector addition on a 1D number line',
      question: 'Looking at the 1D vector addition model, when two displacements point in opposite directions, how do you find the net displacement?',
      diagram: 'vector-addition-1d',
      options: [
        'Add their magnitudes and keep the positive sign',
        'Subtract the smaller magnitude from the larger and keep the larger vector’s direction',
        'Multiply their magnitudes together',
      ],
    },
  ],
  '1.B': [
    {
      id: 'cp-1b-num',
      kind: 'numeric',
      skillLabel: 'Compute relative velocity between two moving objects',
      question: 'Train A moves east at +24 m/s and Train B moves east at +15 m/s. What is Train A’s speed relative to Train B?',
      unit: 'm/s',
      directionOptions: ['east (+)', 'west (−)'],
    },
    {
      id: 'cp-1b-trap',
      kind: 'trap',
      skillLabel: 'Distinguish negative velocity from negative speed',
      question: 'A drone flies west at 12 m/s (taking east as positive). What are its velocity and speed?',
      options: [
        'Velocity = −12 m/s, speed = +12 m/s',
        'Velocity = −12 m/s, speed = −12 m/s',
        'Velocity = +12 m/s, speed = +12 m/s',
      ],
    },
    {
      id: 'cp-1b-graph',
      kind: 'graph',
      skillLabel: 'Find displacement from area under a v–t graph',
      question: 'On a velocity-time graph, a cart maintains v = +4 m/s from t = 0 s to t = 5 s. What does the shaded area represent?',
      diagram: 'position-time-graph',
      options: [
        'Acceleration of 0.8 m/s²',
        'Displacement of +20 m',
        'Final velocity of 20 m/s',
      ],
    },
  ],
  '1.C': [
    {
      id: 'cp-1c-num',
      kind: 'numeric',
      skillLabel: 'Calculate acceleration from Δv / Δt',
      question: 'A sprinter speeds up from 2 m/s to 10 m/s in 4 s. What is the magnitude of the acceleration?',
      unit: 'm/s²',
    },
    {
      id: 'cp-1c-trap',
      kind: 'trap',
      skillLabel: 'Recognize slowing down when v and a have opposite signs',
      question: 'A car moves west (v < 0) while accelerating east (a > 0). What is happening to the car’s speed?',
      options: [
        'Speeding up because a > 0',
        'Slowing down because v and a point in opposite directions',
        'Moving at constant speed',
      ],
    },
    {
      id: 'cp-1c-graph',
      kind: 'graph',
      skillLabel: 'Interpret slope of a v–t graph at turnaround',
      question: 'When a ball tossed straight up passes its highest point, its v–t line crosses v = 0 with a constant negative slope. What is its acceleration at the peak?',
      diagram: 'acceleration-cases',
      options: [
        'Zero, because v = 0',
        'Negative (−g), equal to the slope of the v–t line',
        'Positive, because it is about to fall',
      ],
    },
  ],
  '1.D': [
    {
      id: 'cp-1d-num',
      kind: 'numeric',
      skillLabel: 'Solve constant-acceleration motion without time',
      question: 'A sled starts from rest and accelerates at 2 m/s² over 9 m. What is its final speed?',
      unit: 'm/s',
    },
    {
      id: 'cp-1d-trap',
      kind: 'trap',
      skillLabel: 'Choose the kinematic equation missing the unknown',
      question: 'You know v₀, v, and a, and need Δx (time t is not given). Which equation solves this in one step?',
      options: [
        'v = v₀ + at',
        'Δx = v₀t + ½at²',
        'v² = v₀² + 2aΔx',
      ],
    },
  ],
  '1.E': [
    {
      id: 'cp-1e-num',
      kind: 'numeric',
      skillLabel: 'Calculate horizontal range at constant vx',
      question: 'A marble rolls off a table with horizontal speed 4 m/s and lands 0.5 s later. How far horizontally from the table edge does it land?',
      unit: 'm',
    },
    {
      id: 'cp-1e-trap',
      kind: 'trap',
      skillLabel: 'Avoid the apex-velocity-is-zero trap',
      question: 'At the very top of a projectile’s arc (launched at 50°), which velocity component is zero?',
      diagram: 'projectile-arc',
      options: [
        'Only v_y = 0; v_x remains constant and nonzero',
        'Both v_x = 0 and v_y = 0',
        'Only v_x = 0; v_y is maximum',
      ],
    },
  ],
  '2.1': [
    {
      id: 'cp-21-num',
      kind: 'numeric',
      skillLabel: 'Compute center of mass of a two-mass system',
      question: 'A 2 kg block is at x = 0 m and a 4 kg block is at x = 6 m. Where is the center of mass x_cm?',
      unit: 'm',
    },
    {
      id: 'cp-21-trap',
      kind: 'trap',
      skillLabel: 'Distinguish internal vs. external forces on a system',
      question: 'Two carts push apart with an internal spring on a frictionless track. What happens to the velocity of the system’s center of mass?',
      options: [
        'It accelerates toward the lighter cart',
        'It stays unchanged because internal forces cancel for the system',
        'It always doubles',
      ],
    },
  ],
  '2.2': [
    {
      id: 'cp-22-num',
      kind: 'numeric',
      skillLabel: 'Find normal force on a flat surface',
      question: 'A 5 kg crate rests on a flat floor (g = 10 m/s²). What is the normal force on the crate?',
      unit: 'N',
    },
    {
      id: 'cp-22-trap',
      kind: 'trap',
      skillLabel: 'Resolve weight into incline components without drawing ma',
      question: 'On a frictionless ramp tilted at angle θ, which component of gravity pulls the block down the ramp?',
      diagram: 'incline-fbd',
      options: [
        'mg cos θ',
        'mg sin θ',
        'mg tan θ',
      ],
    },
  ],
  '2.3': [
    {
      id: 'cp-23-num',
      kind: 'numeric',
      skillLabel: 'Apply equal-and-opposite action-reaction forces',
      question: 'A 90 kg skater pushes a 45 kg skater with 60 N of force. What magnitude of force does the 45 kg skater exert back?',
      unit: 'N',
    },
    {
      id: 'cp-23-trap',
      kind: 'trap',
      skillLabel: 'Explain why Third-Law pairs do not cancel',
      question: 'Why don’t Newton’s Third Law force pairs cancel each other out to prevent all motion?',
      options: [
        'One force is always slightly larger than the other',
        'They act on two different objects, not on the same FBD',
        'They only exist when objects are stationary',
      ],
    },
  ],
  '2.4': [
    {
      id: 'cp-24-num',
      kind: 'numeric',
      skillLabel: 'Compute acceleration from net force ΣF / m',
      question: 'A 3 kg sled experiences +18 N forward and 6 N of friction backward. What is its acceleration?',
      unit: 'm/s²',
    },
    {
      id: 'cp-24-trap',
      kind: 'trap',
      skillLabel: 'Separate force from velocity (no force needed for constant v)',
      question: 'A puck glides across frictionless ice at a constant 8 m/s. What is the net horizontal force on the puck?',
      options: [
        '8 N forward',
        '0 N, because constant velocity means zero acceleration',
        'Depends on its mass',
      ],
    },
  ],
  '2.5': [
    {
      id: 'cp-25-num',
      kind: 'numeric',
      skillLabel: 'Calculate centripetal acceleration v² / r',
      question: 'A go-kart rounds a flat curve of radius 20 m at 10 m/s. What is its centripetal acceleration?',
      unit: 'm/s²',
    },
    {
      id: 'cp-25-trap',
      kind: 'trap',
      skillLabel: 'Remember centripetal force is net inward real forces',
      question: 'When drawing a free-body diagram for a car turning on a flat road, should you draw a separate outward "centrifugal force" arrow?',
      options: [
        'Yes, to balance inward friction',
        'No — centripetal force is the net inward sum of real forces (like static friction)',
        'Only if the car is speeding up',
      ],
    },
  ],
  '2.6': [
    {
      id: 'cp-26-num',
      kind: 'numeric',
      skillLabel: 'Apply inverse-square law to gravitational force',
      question: 'Two satellites attract each other with 36 N of gravity at distance d. If their center-to-center distance triples to 3d, what is the new gravitational force?',
      unit: 'N',
    },
    {
      id: 'cp-26-trap',
      kind: 'trap',
      skillLabel: 'Use center-to-center distance r = R + h',
      question: 'A probe orbits at altitude h = R above a planet of radius R. What distance r goes into g = GM / r²?',
      diagram: 'universal-gravitation',
      options: [
        'r = R',
        'r = 2R',
        'r = R / 2',
      ],
    },
  ],
  '3.1': [
    {
      id: 'cp-31-num',
      kind: 'numeric',
      skillLabel: 'Calculate kinetic energy K = ½mv²',
      question: 'A 2.0 kg ball moves at 7.0 m/s. What is its kinetic energy?',
      unit: 'J',
    },
    {
      id: 'cp-31-trap',
      kind: 'trap',
      skillLabel: 'Remember K is a non-negative scalar',
      question: 'A cart reverses from +4 m/s to −4 m/s. How does its kinetic energy change?',
      diagram: 'kinetic-energy',
      options: [
        'It becomes negative',
        'It stays unchanged because K = ½mv² ≥ 0',
        'It drops to zero',
      ],
    },
  ],
  '3.2': [
    {
      id: 'cp-32-num',
      kind: 'numeric',
      skillLabel: 'Compute work W = Fd cos θ',
      question: 'A 10 N force pushes a box 5.0 m in the exact direction of motion (θ = 0°). How much work is done?',
      unit: 'J',
    },
    {
      id: 'cp-32-trap',
      kind: 'trap',
      skillLabel: 'Identify zero work for perpendicular forces',
      question: 'A block slides across a flat floor. How much work does the upward normal force do?',
      diagram: 'work-angle',
      options: [
        'Positive work',
        'Zero work (θ = 90°)',
        'Negative work',
      ],
    },
  ],
  '3.3': [
    {
      id: 'cp-33-num',
      kind: 'numeric',
      skillLabel: 'Calculate gravitational potential energy ΔU_g = mgΔy',
      question: 'A 4.0 kg backpack is lifted 3.0 m higher (g = 10 m/s²). What is ΔU_g?',
      unit: 'J',
    },
    {
      id: 'cp-33-trap',
      kind: 'trap',
      skillLabel: 'Distinguish single-object vs. multi-object systems for U',
      question: 'When a spring is compressed by −x, is its elastic potential energy U_s negative?',
      diagram: 'potential-energy',
      options: [
        'Yes, because x is negative',
        'No — U_s = ½kx² is always positive for any nonzero compression or stretch',
        'Only if k is negative',
      ],
    },
  ],
  '3.4': [
    {
      id: 'cp-34-num',
      kind: 'numeric',
      skillLabel: 'Find speed from conservation of energy v = √(2gh)',
      question: 'A sled starts from rest at height 5.0 m on a frictionless hill (g = 10 m/s²). What is its speed at the bottom?',
      unit: 'm/s',
    },
    {
      id: 'cp-34-trap',
      kind: 'trap',
      skillLabel: 'Separate Work from Power',
      question: 'Two identical crates are lifted to the same height h, but Motor A takes half the time of Motor B. Which statement is true?',
      diagram: 'energy-bar-chart',
      options: [
        'Motor A does twice the work and delivers twice the power',
        'Both do the same work, and Motor A delivers twice the power',
        'Motor A does half the work',
      ],
    },
  ],
}

export function getCheckpointQuestionsForLesson(
  apTopic: string | null,
  subjectSlug: string
): CheckpointQuestionPrompt[] {
  if (subjectSlug !== 'ap-physics-1' || !apTopic) return []
  const key = normalizeApTopicKey(apTopic)
  return key ? CHECKPOINT_PROMPTS_BY_TOPIC[key] ?? [] : []
}
