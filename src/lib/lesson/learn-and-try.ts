import type { DiagramKey } from '@/components/lesson/lesson-diagrams'

export interface WorkedExampleStep {
  label: string
  text: string
}

export interface NumericTryItPrompt {
  numericId: string
  question: string
  unit: string
  directionOptions?: string[]
  hints: [string, string]
}

export interface LearnTryBite {
  id: string
  title: string
  skillLabel: string
  diagram: DiagramKey
  summary: string
  workedExample: {
    prompt: string
    steps: WorkedExampleStep[]
  }
  tryIt: NumericTryItPrompt
}

export const AP_STANDARDS_BY_TOPIC: Record<string, string> = {
  '1.A': 'CED Topic 1.1–1.2 · Scalars, Vectors & Displacement',
  '1.B': 'CED Topic 1.2 · Velocity, Representations & Relative Motion',
  '1.C': 'CED Topic 1.3 · Acceleration & Velocity-Time Graphs',
  '1.D': 'CED Topic 1.3 · Constant-Acceleration Equations',
  '1.E': 'CED Topic 1.5 · 2D Motion & Projectiles',
  '2.1': 'CED Topic 2.1 · Systems & Center of Mass',
  '2.2': 'CED Topic 2.2 · Forces & Free-Body Diagrams',
  '2.3': 'CED Topic 2.3 · Newton’s Third Law',
  '2.4': 'CED Topic 2.4–2.5 · Newton’s First & Second Laws',
  '2.5': 'CED Topic 2.7–2.9 · Friction, Springs & Circular Motion',
  '2.6': 'CED Topic 2.6 · Gravitational Force',
  '3.1': 'CED Topic 3.1 · Translational Kinetic Energy',
  '3.2': 'CED Topic 3.2 · Work & Work-Energy Theorem',
  '3.3': 'CED Topic 3.3 · Potential Energy',
  '3.4': 'CED Topic 3.4–3.5 · Conservation of Energy & Power',
}

export const LEARN_TRY_BITES_BY_TOPIC: Record<string, LearnTryBite[]> = {
  '1.A': [
    {
      id: '1a-b1',
      title: 'Position & Displacement (Δx = x_f − x_i)',
      skillLabel: 'Calculate 1D displacement with sign and direction',
      diagram: 'distance-displacement',
      summary:
        'Position x locates an object relative to a chosen origin. Distance d is a scalar that adds every meter traveled. Displacement Δx = x_f − x_i is a vector pointing straight from start to finish — its sign gives direction.',
      workedExample: {
        prompt: 'A cyclist rides from x_i = +4 m to x_f = −2 m.',
        steps: [
          { label: 'Given', text: 'x_i = +4 m, x_f = −2 m' },
          { label: 'Equation', text: 'Δx = x_f − x_i' },
          { label: 'Substitute', text: 'Δx = (−2 m) − (+4 m) = −6 m' },
          { label: 'Answer', text: '6 m west (negative direction)' },
        ],
      },
      tryIt: {
        numericId: '1a-disp',
        question: 'A runner starts at x_i = +3 m and finishes at x_f = −2 m. What is the displacement?',
        unit: 'm',
        directionOptions: ['east', 'west'],
        hints: [
          'Always subtract initial position from final position: Δx = x_f − x_i.',
          '(−2) − (+3) = −5 m. Negative means west!',
        ],
      },
    },
    {
      id: '1a-b2',
      title: '1D Vector Addition & Scalars vs Vectors',
      skillLabel: 'Add 1D displacement vectors tip-to-tail',
      diagram: 'vector-addition-1d',
      summary:
        'Vectors have magnitude and direction; scalars have magnitude only. To add 1D vectors, assign + to one direction (east) and − to the opposite (west), then sum the signed numbers. Perpendicular vectors (north + east) use a² + b² = c².',
      workedExample: {
        prompt: 'Walk +7 m east, then 4 m west.',
        steps: [
          { label: 'Given', text: 'A = +7 m, B = −4 m' },
          { label: 'Equation', text: 'R = A + B' },
          { label: 'Substitute', text: 'R = (+7 m) + (−4 m) = +3 m' },
          { label: 'Answer', text: '3 m east (while total distance = 11 m)' },
        ],
      },
      tryIt: {
        numericId: '1a-vec1d',
        question: 'A drone flies 11 m east, then 5 m west. Find the magnitude and direction of its net displacement.',
        unit: 'm',
        directionOptions: ['east', 'west'],
        hints: [
          'Assign east = + and west = −, then add +11 + (−5).',
          '11 − 5 = 6 m in the east direction.',
        ],
      },
    },
  ],
  '1.B': [
    {
      id: '1b-b1',
      title: 'Average Velocity vs Average Speed',
      skillLabel: 'Distinguish velocity (Δx/Δt) from speed (d/Δt)',
      diagram: 'position-time-graph',
      summary:
        'Average velocity v_avg = Δx / Δt uses displacement and carries direction; on an x–t graph it is the slope. Average speed = total distance / Δt is always ≥ 0. Area under a v–t graph equals displacement.',
      workedExample: {
        prompt: 'A cart moves from x = +2 m to x = +20 m in 3.0 s.',
        steps: [
          { label: 'Given', text: 'Δx = +18 m, Δt = 3.0 s' },
          { label: 'Equation', text: 'v_avg = Δx / Δt' },
          { label: 'Substitute', text: 'v_avg = (+18 m) / (3.0 s)' },
          { label: 'Answer', text: '6.0 m/s east' },
        ],
      },
      tryIt: {
        numericId: '1b-avgv',
        question: 'A scooter has displacement Δx = +24 m east in 6.0 s. What is its average velocity?',
        unit: 'm/s',
        directionOptions: ['east', 'west'],
        hints: [
          'Use v_avg = Δx / Δt.',
          '24 / 6.0 = 4.0 m/s east.',
        ],
      },
    },
    {
      id: '1b-b2',
      title: 'Relative Velocity (Frames of Reference)',
      skillLabel: 'Compute velocity of A relative to moving observer B',
      diagram: 'relative-velocity',
      summary:
        'Velocity depends on the observer’s reference frame. If object A moves at v_A and observer B moves at v_B (both measured from the ground), A’s velocity in B’s frame is v_AB = v_A − v_B.',
      workedExample: {
        prompt: 'A train moves east at 22 m/s while a car in the next lane moves east at 15 m/s.',
        steps: [
          { label: 'Given', text: 'v_train = +22 m/s, v_car = +15 m/s' },
          { label: 'Equation', text: 'v_train,car = v_train − v_car' },
          { label: 'Substitute', text: 'v_train,car = (+22) − (+15) = +7 m/s' },
          { label: 'Answer', text: '7 m/s east relative to the car' },
        ],
      },
      tryIt: {
        numericId: '1b-relv',
        question: 'Car A travels east at 18 m/s and Bus B travels east at 5 m/s. What is Car A’s velocity relative to Bus B?',
        unit: 'm/s',
        directionOptions: ['east', 'west'],
        hints: [
          'Subtract the observer’s velocity: v_A,rel B = v_A − v_B.',
          '18 − 5 = 13 m/s east.',
        ],
      },
    },
  ],
  '1.C': [
    {
      id: '1c-b1',
      title: 'Acceleration & Direction Signs',
      skillLabel: 'Determine speeding up vs slowing down from v and a signs',
      diagram: 'acceleration-cases',
      summary:
        'Acceleration a = Δv / Δt is the rate of change of velocity (slope of v–t graph). Same sign for v and a means speeding up; opposite signs mean slowing down. Negative acceleration does NOT always mean slowing down!',
      workedExample: {
        prompt: 'A bike moving east slows from +14 m/s to +2 m/s in 3.0 s.',
        steps: [
          { label: 'Given', text: 'v_i = +14 m/s, v_f = +2 m/s, Δt = 3.0 s' },
          { label: 'Equation', text: 'a = (v_f − v_i) / Δt' },
          { label: 'Substitute', text: 'a = (2 − 14) / 3.0 = −4.0 m/s²' },
          { label: 'Answer', text: '4.0 m/s² west (opposite velocity)' },
        ],
      },
      tryIt: {
        numericId: '1c-acc',
        question: 'A car moving east slows from 18 m/s to 6 m/s in 4.0 s. What is its acceleration?',
        unit: 'm/s²',
        directionOptions: ['east', 'west'],
        hints: [
          'a = (v_f − v_i) / Δt = (6 − 18) / 4.0.',
          '−12 / 4.0 = −3.0 m/s², so 3.0 m/s² west.',
        ],
      },
    },
  ],
  '1.D': [
    {
      id: '1d-b1',
      title: 'Choosing the Missing-Variable Equation',
      skillLabel: 'Select and solve constant-acceleration equations',
      diagram: 'position-time-graph',
      summary:
        'All four kinematic equations assume constant acceleration. List your 3 knowns, identify which variable is missing (not given and not asked for), and pick the unique equation without that variable.',
      workedExample: {
        prompt: 'A sled starts at +10 m/s and brakes at −2.5 m/s² until it stops. How far does it slide?',
        steps: [
          { label: 'Given', text: 'v₀ = +10 m/s, v = 0, a = −2.5 m/s² (missing: t)' },
          { label: 'Equation', text: 'v² = v₀² + 2aΔx' },
          { label: 'Substitute', text: '0 = 10² + 2(−2.5)Δx → 5Δx = 100' },
          { label: 'Answer', text: 'Δx = 20 m forward' },
        ],
      },
      tryIt: {
        numericId: '1d-notime',
        question: 'A car starts at 12 m/s and brakes at −4.5 m/s² until stopping (v = 0). Find its stopping distance Δx.',
        unit: 'm',
        hints: [
          'Time t is missing, so use v² = v₀² + 2aΔx.',
          '0 = 144 − 9Δx → Δx = 144 / 9 = 16 m.',
        ],
      },
    },
  ],
  '1.E': [
    {
      id: '1e-b1',
      title: 'Horizontal & Vertical Independence',
      skillLabel: 'Solve 2D projectile range using vertical fall time',
      diagram: 'projectile-arc',
      summary:
        'In projectile motion (no air resistance), horizontal velocity v_x stays constant (a_x = 0) while vertical motion has constant acceleration g downward. At the apex, v_y = 0, but v_x ≠ 0!',
      workedExample: {
        prompt: 'A ball rolls horizontally off a 5.0 m ledge at 8.0 m/s (use g = 10 m/s²). Find range.',
        steps: [
          { label: 'Given', text: 'h = 5.0 m, v_x = 8.0 m/s, v₀_y = 0, g = 10 m/s²' },
          { label: 'Equation', text: 'h = ½gt² and Δx = v_x · t' },
          { label: 'Substitute', text: 't = √(2·5/10) = 1.0 s → Δx = 8.0 · 1.0' },
          { label: 'Answer', text: '8.0 m horizontally' },
        ],
      },
      tryIt: {
        numericId: '1e-cliff',
        question: 'A marble rolls horizontally off a 20 m cliff at 12 m/s (use g = 10 m/s²). How far from the base does it land?',
        unit: 'm',
        hints: [
          'First find fall time from vertical height: t = √(2h/g) = √(40/10) = 2.0 s.',
          'Range = v_x · t = 12 × 2.0 = 24 m.',
        ],
      },
    },
  ],
  '2.1': [
    {
      id: '2a-b1',
      title: 'Systems & Center of Mass',
      skillLabel: 'Compute weighted center-of-mass position x_cm',
      diagram: 'center-of-mass',
      summary:
        'A system’s internal forces cancel in pairs; only external net force accelerates the center of mass (a_cm = ΣF_ext / m_sys). The center of mass x_cm = Σ(m_i x_i) / Σm_i always sits closer to the heavier object.',
      workedExample: {
        prompt: 'A 3 kg mass sits at x = 0 m and a 1 kg mass sits at x = 8 m.',
        steps: [
          { label: 'Given', text: 'm₁ = 3 kg at x₁ = 0 m; m₂ = 1 kg at x₂ = 8 m' },
          { label: 'Equation', text: 'x_cm = (m₁x₁ + m₂x₂) / (m₁ + m₂)' },
          { label: 'Substitute', text: 'x_cm = (3·0 + 1·8) / (3 + 1) = 8 / 4' },
          { label: 'Answer', text: 'x_cm = 2.0 m' },
        ],
      },
      tryIt: {
        numericId: '2a-xcm',
        question: 'A 2 kg block is at x = 0 m and a 6 kg block is at x = 6.0 m. Find x_cm.',
        unit: 'm',
        hints: [
          'Use x_cm = (m₁x₁ + m₂x₂) / (m₁ + m₂).',
          '(0 + 36) / 8 = 4.5 m.',
        ],
      },
    },
  ],
  '2.2': [
    {
      id: '2b-b1',
      title: 'Free-Body Diagrams & Inclines',
      skillLabel: 'Resolve weight on an inclined plane into mg sin θ and mg cos θ',
      diagram: 'incline-fbd',
      summary:
        'An FBD draws only real forces acting ON the object (never draw ma or velocity). On an incline of angle θ, tilt your axes: F_g∥ = mg sin θ pulls down the ramp, while F_N = mg cos θ balances the perpendicular axis.',
      workedExample: {
        prompt: 'A 4 kg block sits on a frictionless 30° ramp (g = 10 m/s²). Find F_g∥.',
        steps: [
          { label: 'Given', text: 'm = 4 kg, θ = 30°, g = 10 m/s²' },
          { label: 'Equation', text: 'F_g∥ = mg sin θ' },
          { label: 'Substitute', text: 'F_g∥ = (4)(10) sin(30°) = 40 × 0.5' },
          { label: 'Answer', text: '20 N down the ramp' },
        ],
      },
      tryIt: {
        numericId: '2b-incline',
        question: 'A 5 kg crate rests on a frictionless 30° incline (g = 10 m/s²). Find the gravity component parallel to the ramp.',
        unit: 'N',
        hints: [
          'Parallel component is mg sin θ (sin 30° = 0.5).',
          '5 × 10 × 0.5 = 25 N.',
        ],
      },
    },
  ],
  '2.3': [
    {
      id: '2c-b1',
      title: 'Newton’s Third Law Pairs',
      skillLabel: 'Identify equal-and-opposite action-reaction forces',
      diagram: 'third-law-pairs',
      summary:
        'Third-law pairs act on TWO DIFFERENT objects, are the same type of force, and always have equal magnitude and opposite direction (F_AonB = −F_BonA) — even when one object is massive or accelerating!',
      workedExample: {
        prompt: 'A 900 kg car pushes a 100 kg cart to the right with 200 N.',
        steps: [
          { label: 'Given', text: 'F_car on cart = 200 N right' },
          { label: 'Equation', text: 'F_cart on car = −F_car on cart' },
          { label: 'Substitute', text: '|F_cart on car| = 200 N' },
          { label: 'Answer', text: '200 N to the left' },
        ],
      },
      tryIt: {
        numericId: '2c-pair',
        question: 'A skater pushes right on a heavy wall with 45 N. What force does the wall exert on the skater?',
        unit: 'N',
        directionOptions: ['left', 'right'],
        hints: [
          'Action-reaction pairs always have equal magnitude and opposite direction.',
          '45 N to the left.',
        ],
      },
    },
  ],
  '2.4': [
    {
      id: '2d-b1',
      title: 'Newton’s Second Law & Coupled Systems',
      skillLabel: 'Apply a_sys = ΣF_ext / m_total to Atwood systems',
      diagram: 'atwood-machine',
      summary:
        'Acceleration equals net external force divided by total system mass: a = ΣF_ext / m_sys. For two hanging masses m₂ > m₁ in an Atwood machine, gravity pulls m₂ down and m₁ up, so net force is (m₂ − m₁)g.',
      workedExample: {
        prompt: 'Atwood machine with m₁ = 2 kg and m₂ = 6 kg (g = 10 m/s²). Find acceleration.',
        steps: [
          { label: 'Given', text: 'm₁ = 2 kg, m₂ = 6 kg, g = 10 m/s²' },
          { label: 'Equation', text: 'a = (m₂ − m₁)g / (m₁ + m₂)' },
          { label: 'Substitute', text: 'a = (6 − 2)(10) / (2 + 6) = 40 / 8' },
          { label: 'Answer', text: '5.0 m/s²' },
        ],
      },
      tryIt: {
        numericId: '2d-atwood',
        question: 'An Atwood machine has m₁ = 3 kg and m₂ = 5 kg (g = 10 m/s²). Find the system acceleration magnitude.',
        unit: 'm/s²',
        hints: [
          'Divide net force (m₂ − m₁)g by TOTAL mass (m₁ + m₂).',
          '(5 − 3)(10) / (3 + 5) = 20 / 8 = 2.5 m/s².',
        ],
      },
    },
  ],
  '2.5': [
    {
      id: '2e-b1',
      title: 'Friction, Springs & Circular Motion',
      skillLabel: 'Calculate centripetal force F_c = mv²/r',
      diagram: 'circular-motion',
      summary:
        'Static friction adjusts up to μ_s F_N; kinetic friction is μ_k F_N. Springs obey F_s = kx. In uniform circular motion, net radial force points inward: F_c = m v² / r (doubling v quadruples F_c!).',
      workedExample: {
        prompt: 'A 2 kg puck circles at 4 m/s on a 2 m radius.',
        steps: [
          { label: 'Given', text: 'm = 2 kg, v = 4 m/s, r = 2 m' },
          { label: 'Equation', text: 'F_c = mv² / r' },
          { label: 'Substitute', text: 'F_c = (2)(4²) / 2 = 32 / 2' },
          { label: 'Answer', text: '16 N inward' },
        ],
      },
      tryIt: {
        numericId: '2e-circ',
        question: 'A 1000 kg car rounds a flat curve of radius 100 m at 20 m/s. What centripetal force is needed?',
        unit: 'N',
        hints: [
          'Use F_c = m v² / r.',
          '1000 × 400 / 100 = 4000 N.',
        ],
      },
    },
  ],
  '2.6': [
    {
      id: '2f-b1',
      title: 'Universal Gravitation (Inverse-Square Law)',
      skillLabel: 'Use F_g = Gm₁m₂/r² proportional reasoning',
      diagram: 'universal-gravitation',
      summary:
        'Every two masses attract each other with equal magnitude F_g = G m₁ m₂ / r², where r is the center-to-center distance. Because of 1/r², doubling separation r reduces gravitational force to 1/4 of its original value.',
      workedExample: {
        prompt: 'Two satellites feel 80 N of gravity at distance r. What is F_g at 2r?',
        steps: [
          { label: 'Given', text: 'F₁ = 80 N at r₁ = r; r₂ = 2r' },
          { label: 'Equation', text: 'F₂ / F₁ = (r₁ / r₂)²' },
          { label: 'Substitute', text: 'F₂ = 80 × (1 / 2)² = 80 / 4' },
          { label: 'Answer', text: '20 N' },
        ],
      },
      tryIt: {
        numericId: '2f-grav',
        question: 'Two planets attract with a force of 100 N at separation r. What is the force if their separation doubles to 2r?',
        unit: 'N',
        hints: [
          'Gravitational force follows an inverse-square law: F ∝ 1/r².',
          'Doubling r divides the force by 2² = 4: 100 / 4 = 25 N.',
        ],
      },
    },
  ],
  '3.1': [
    {
      id: '3a-ke',
      title: 'Kinetic energy scales with v²',
      diagram: 'kinetic-energy',
      summary:
        'Translational kinetic energy is K = ½mv². Because speed is squared, K is always ≥ 0 (a scalar) and doubling speed quadruples K.',
      skillLabel: 'Calculate translational kinetic energy K = ½mv²',
      workedExample: {
        prompt: 'A 2.0 kg ball rolls at 3.0 m/s, then speeds up to 6.0 m/s. Find K at both speeds.',
        steps: [
          { label: 'At 3 m/s', text: 'K₁ = ½(2.0)(3.0)² = 9.0 J' },
          { label: 'At 6 m/s', text: 'K₂ = ½(2.0)(6.0)² = 36 J (4× larger)' },
        ],
      },
      tryIt: {
        numericId: '3a-ke',
        question: 'A 4.0 kg sled glides at 6.0 m/s. What is its kinetic energy?',
        unit: 'J',
        hints: ['Use K = ½mv².', 'Square 6.0 first (36), then multiply by ½(4.0) = 2.0.'],
      },
    },
    {
      id: 'ap-physics-1-3a-scale',
      title: 'Computing ΔK without the (Δv)² trap',
      diagram: 'kinetic-energy',
      summary:
        'To find the change in kinetic energy, square each speed before subtracting: ΔK = ½m(v_f² − v_i²). Never compute ½m(v_f − v_i)².',
      skillLabel: 'Compute ΔK = ½m(v_f² − v_i²) accurately',
      workedExample: {
        prompt: 'A 2.0 kg cart speeds up from 3.0 m/s to 5.0 m/s. Find ΔK.',
        steps: [
          { label: 'Formula', text: 'ΔK = ½ m (v_f² − v_i²)' },
          { label: 'Substitute', text: 'ΔK = ½(2.0)(25 − 9) = 16 J' },
        ],
      },
      tryIt: {
        numericId: 'ap-physics-1-3a-scale',
        question: 'A 1.0 kg cart accelerates from 2.0 m/s to 6.0 m/s. What is ΔK?',
        unit: 'J',
        hints: ['Square 6.0 and 2.0 before subtracting.', 'ΔK = ½(1.0)(36 − 4).'],
      },
    },
  ],
  '3.2': [
    {
      id: '3b-work',
      title: 'Only parallel force does work',
      diagram: 'work-angle',
      summary:
        'Work is W = Fd cos θ, where θ is the angle between force and displacement. Perpendicular forces (θ = 90°) do zero work.',
      skillLabel: 'Calculate work W = Fd cos θ',
      workedExample: {
        prompt: 'A 20 N force pulls a box 5.0 m at 60° above the floor. Find W.',
        steps: [
          { label: 'Formula', text: 'W = F d cos θ' },
          { label: 'Substitute', text: 'W = (20)(5.0) cos 60° = 100(0.5) = +50 J' },
        ],
      },
      tryIt: {
        numericId: '3b-work',
        question: 'A 30 N rope pulls a crate 4.0 m at 60° above the horizontal. How much work does the rope do?',
        unit: 'J',
        hints: ['Use W = F d cos 60°.', 'cos 60° = 0.5.'],
      },
    },
    {
      id: 'ap-physics-1-3b-wet',
      title: 'Work-Energy Theorem & F–x graph area',
      diagram: 'work-angle',
      summary:
        'Net work equals ΔK (W_net = K_f − K_i). When force varies with position x, work equals the area under the F–x graph.',
      skillLabel: 'Find work from F–x area and apply W_net = ΔK',
      workedExample: {
        prompt: 'A force increases linearly from 0 N to 10 N over 4.0 m. Find the work done.',
        steps: [
          { label: 'Shape', text: 'Triangle under F–x graph: Area = ½ × base × height' },
          { label: 'Calculate', text: 'W = ½(4.0)(10) = +20 J' },
        ],
      },
      tryIt: {
        numericId: 'ap-physics-1-3b-wet',
        question: 'A horizontal force increases linearly from 0 N to 12 N over 5.0 m. How much work is done?',
        unit: 'J',
        hints: ['Find the area of the triangle under the F–x graph.', '½ × 5.0 × 12.'],
      },
    },
  ],
  '3.3': [
    {
      id: '3c-pe',
      title: 'Systems store potential energy',
      diagram: 'potential-energy',
      summary:
        'Potential energy exists only in multi-object systems: ΔU_g = mgΔy (object + Earth) and U_s = ½kx² (block + spring, always ≥ 0).',
      skillLabel: 'Compute gravitational and elastic potential energy',
      workedExample: {
        prompt: 'A spring (k = 200 N/m) is compressed by x = −0.30 m. Find U_s.',
        steps: [
          { label: 'Formula', text: 'U_s = ½ k x²' },
          { label: 'Substitute', text: 'U_s = ½(200)(−0.30)² = 100(0.09) = +9.0 J' },
        ],
      },
      tryIt: {
        numericId: '3c-pe',
        question: 'An ideal spring (k = 800 N/m) is compressed by 0.20 m. How much elastic potential energy is stored?',
        unit: 'J',
        hints: ['Use U_s = ½ k x².', '0.20² = 0.04, and ½(800) = 400.'],
      },
    },
    {
      id: 'ap-physics-1-3c-ug',
      title: 'ΔU_g and system choice',
      diagram: 'potential-energy',
      summary:
        'Near Earth, ΔU_g = mg(y_f − y_i) depends only on height change Δy, never on where you place y = 0. Without Earth in the system, U_g is zero.',
      skillLabel: 'Calculate ΔU_g and connect it to system boundaries',
      workedExample: {
        prompt: 'A 3.0 kg box is lifted from y = 1.0 m to y = 3.0 m (g = 10 m/s²). Find ΔU_g.',
        steps: [
          { label: 'Height change', text: 'Δy = 3.0 − 1.0 = +2.0 m' },
          { label: 'Calculate', text: 'ΔU_g = (3.0)(10)(2.0) = +60 J' },
        ],
      },
      tryIt: {
        numericId: 'ap-physics-1-3c-ug',
        question: 'A 2.0 kg book is lifted from y = 1.0 m to y = 3.5 m (g = 10 m/s²). What is ΔU_g of the book–Earth system?',
        unit: 'J',
        hints: ['Find Δy = 3.5 − 1.0 = 2.5 m first.', 'Multiply 2.0 × 10 × 2.5.'],
      },
    },
  ],
  '3.4': [
    {
      id: '3d-power',
      title: 'Conservation of energy & power',
      diagram: 'energy-bar-chart',
      summary:
        'Without friction, E = K + U stays constant (mgh = ½mv²). Power is the rate of energy transfer: P = W / Δt = Fv cos θ.',
      skillLabel: 'Apply energy conservation and P = W/Δt',
      workedExample: {
        prompt: 'A crane lifts a 20 kg crate 4.0 m in 8.0 s (g = 10 m/s²). Find average power.',
        steps: [
          { label: 'Work', text: 'W = mgh = (20)(10)(4.0) = 800 J' },
          { label: 'Power', text: 'P = W / Δt = 800 / 8.0 = 100 W' },
        ],
      },
      tryIt: {
        numericId: '3d-power',
        question: 'A motor lifts a 40 kg load 5.0 m vertically in 5.0 s (g = 10 m/s²). What average power does it deliver?',
        unit: 'W',
        hints: ['First find work W = mgh.', 'Then divide W by Δt = 5.0 s.'],
      },
    },
    {
      id: 'ap-physics-1-3d-fric',
      title: 'Open systems with friction & bar charts',
      diagram: 'energy-bar-chart',
      summary:
        'When kinetic friction acts, E_i + W_f = E_f: the missing mechanical energy appears as thermal energy on an energy bar chart.',
      skillLabel: 'Track mechanical energy lost to friction on bar charts',
      workedExample: {
        prompt: 'A sled starts with U_i = 100 J and reaches the bottom with K_f = 64 J. How much energy did friction dissipate?',
        steps: [
          { label: 'Equation', text: 'E_lost = U_i − K_f' },
          { label: 'Calculate', text: 'E_lost = 100 − 64 = 36 J' },
        ],
      },
      tryIt: {
        numericId: 'ap-physics-1-3d-fric',
        question: 'A 2.0 kg sled starts from rest at height 5.0 m (g = 10 m/s²) and reaches the bottom with 70 J of kinetic energy. How much energy was dissipated by friction?',
        unit: 'J',
        hints: ['Compute initial U_i = mgh = 2.0 × 10 × 5.0.', 'Subtract K_f = 70 J from U_i.'],
      },
    },
  ],
}

export const TOPIC_ALIASES: Record<string, string> = {
  '2.A': '2.1',
  '2.1': '2.A',
  '2.B': '2.2',
  '2.2': '2.B',
  '2.C': '2.3',
  '2.3': '2.C',
  '2.D': '2.4',
  '2.4': '2.D',
  '2.E': '2.5',
  '2.5': '2.E',
  '2.F': '2.6',
  '2.6': '2.F',
  '3.A': '3.1',
  '3.1': '3.A',
  '3.B': '3.2',
  '3.2': '3.B',
  '3.C': '3.3',
  '3.3': '3.C',
  '3.D': '3.4',
  '3.4': '3.D',
  '3.4–3.5': '3.4',
  '3.5': '3.4',
}

export function normalizeApTopicKey(apTopic: string | null): string | null {
  if (!apTopic) return null
  const trimmed = apTopic.trim()
  if (LEARN_TRY_BITES_BY_TOPIC[trimmed] || AP_STANDARDS_BY_TOPIC[trimmed]) {
    return trimmed
  }
  const upper = trimmed.toUpperCase()
  if (LEARN_TRY_BITES_BY_TOPIC[upper] || AP_STANDARDS_BY_TOPIC[upper]) {
    return upper
  }
  const alias = TOPIC_ALIASES[upper] ?? TOPIC_ALIASES[trimmed]
  if (alias && (LEARN_TRY_BITES_BY_TOPIC[alias] || AP_STANDARDS_BY_TOPIC[alias])) {
    return alias
  }
  return trimmed
}

export function getApStandardForTopic(
  apTopic: string | null,
  subjectSlug: string = 'ap-physics-1'
): string | null {
  if (subjectSlug !== 'ap-physics-1') return null
  const key = normalizeApTopicKey(apTopic)
  return key ? AP_STANDARDS_BY_TOPIC[key] ?? null : null
}

export function getLearnTryBitesForLesson(
  apTopic: string | null,
  subjectSlug: string
): LearnTryBite[] {
  if (subjectSlug !== 'ap-physics-1' || !apTopic) return []
  const key = normalizeApTopicKey(apTopic)
  return key ? LEARN_TRY_BITES_BY_TOPIC[key] ?? [] : []
}
