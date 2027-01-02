import type {
  ArchetypePairPublic,
  DecoderProblemPublic,
  DistractorExplanation,
} from './types'

export interface GuidedStepServer {
  id: string
  stepNumber: number
  title: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface FrqRubricCriterionServer {
  part: string
  points: number
  criterion: string
}

export interface DecoderProblemServer extends Omit<DecoderProblemPublic, 'guidedSteps'> {
  guidedSteps: GuidedStepServer[]
  /** Server-only MCQ answer key */
  correctIndex?: number
  coreTakeaway?: string
  distractors?: DistractorExplanation[]
  /** Server-only FRQ rubric & model answers */
  frqRubric?: FrqRubricCriterionServer[]
  frqModelSolutions?: { part: string; solution: string }[]
}

export interface ArchetypePairServer {
  id: string
  number: number
  apTopic: string
  shortTitle: string
  trapTag: string
  twinTwistSummary: string
  main: DecoderProblemServer
  twin: DecoderProblemServer
}

const UNIT3_ARCHETYPES_SERVER: ArchetypePairServer[] = [
  // ───────────────────────────────────────────────────────────────────────────
  // ARCHETYPE 1: 3.1 / 3.2 — System Choice, External Work & Energy Bar Charts
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'u3-a1',
    number: 1,
    apTopic: 'AP 3.2 · Work & System Choice',
    shortTitle: 'System Boundaries & Friction',
    trapTag: 'Internal vs. External Work',
    twinTwistSummary:
      'Same system-boundary skill, now flipped to a worker pushing a box uphill at constant speed — testing whether you truly check which forces cross the boundary instead of memorizing "bigger system = zero work."',
    main: {
      id: 'u3-a1-main',
      role: 'main',
      kind: 'mcq',
      apTopic: 'AP 3.2 · Work & Energy Systems',
      rigorLabel: 'Conceptual · No Numbers',
      title: 'Two Systems on a Rough Ramp',
      diagramId: 'ramp-system-cut',
      diagramCaption:
        'Wooden crate of mass m slides from rest down a rough ramp of height H, arriving with speed v_f < √(2gH).',
      promptSegments: [
        { text: 'A wooden crate of mass $m$ is ' },
        { text: 'released from rest', clauseId: 'a1-m-c1' },
        { text: ' at vertical height $H$ on a ' },
        { text: 'rough ramp', clauseId: 'a1-m-c2' },
        {
          text: ' of angle $\\theta$. It slides to the bottom with final speed $v_f < \\sqrt{2gH}$. Consider two system definitions: **System S1** is ',
        },
        { text: 'only the crate', clauseId: 'a1-m-c3' },
        { text: ', and **System S2** is ' },
        { text: 'the crate, the ramp, and Earth', clauseId: 'a1-m-c4' },
        {
          text: '. Which statement correctly compares the net external work $W_{\\text{ext}}$ and total energy change $\\Delta E_{\\text{sys}}$ of each system during the slide?',
        },
      ],
      options: [
        'For S1, $W_{\\text{ext}} = \\tfrac{1}{2}mv_f^2 > 0$; for S2, $W_{\\text{ext}} = 0$ and $\\Delta E_{\\text{sys}} = 0$ (mechanical energy converts to internal thermal energy).',
        'For S1, $W_{\\text{ext}} = 0$ because gravity is conservative; for S2, $W_{\\text{ext}} < 0$ because friction removes energy from the system.',
        'For both S1 and S2, $W_{\\text{ext}} = -f_k d < 0$, because kinetic friction always does negative external work regardless of system choice.',
        'For S1, $W_{\\text{ext}} = mgH - \\tfrac{1}{2}mv_f^2$; for S2, $W_{\\text{ext}} = 0$ and mechanical energy $K + U_g$ stays constant.',
      ],
      clauses: [
        {
          id: 'a1-m-c1',
          phrase: 'released from rest',
          tag: 'Initial State',
          translation: 'Initial kinetic energy is $K_i = 0$. Therefore $\\Delta K = \\tfrac{1}{2}mv_f^2 > 0$.',
        },
        {
          id: 'a1-m-c2',
          phrase: 'rough ramp',
          tag: 'Dissipation',
          translation:
            'Kinetic friction acts between the crate and the ramp, converting mechanical energy into thermal energy ($f_k d > 0$), which explains why $v_f < \\sqrt{2gH}$.',
        },
        {
          id: 'a1-m-c3',
          phrase: 'only the crate',
          tag: 'System S1 Boundary',
          translation:
            'A single object CANNOT store $U_g$ (Earth is outside) or thermal energy with the ramp (ramp is outside). Its ONLY energy is kinetic energy $K$, so $W_{\\text{ext, S1}} = \\Delta K$.',
        },
        {
          id: 'a1-m-c4',
          phrase: 'the crate, the ramp, and Earth',
          tag: 'System S2 Boundary',
          translation:
            'Gravity (crate–Earth) and friction (crate–ramp) are both INTERNAL interactions. No external force acts through a displacement, so $W_{\\text{ext, S2}} = 0$ and $\\Delta E_{\\text{sys}} = \\Delta K + \\Delta U_g + \\Delta E_{\\text{th}} = 0$.',
        },
      ],
      visualModelDiagramId: 'ramp-system-cut-model',
      visualModelTitle: 'Draw the Dashed Boundary First',
      visualModelTakeaway:
        'A force only does EXTERNAL work if the object exerting it sits OUTSIDE your dashed system boundary. Move Earth and the ramp inside, and those exact same forces become internal energy transfers ($\\Delta U_g$ and $\\Delta E_{\\text{th}}$).',
      guidedSteps: [
        {
          id: 'a1-m-s1',
          stepNumber: 1,
          title: 'Energy types inside System S1 (crate alone)',
          prompt:
            'Because Earth and the ramp are outside System S1, what is the ONLY form of energy System S1 can have?',
          options: [
            'Kinetic energy $K$ only',
            'Kinetic energy $K$ and gravitational potential energy $U_g$',
            'Kinetic energy $K$ and thermal energy $E_{\\text{th}}$',
          ],
          correctIndex: 0,
          explanation:
            'Potential energy $U_g$ belongs to the crate–Earth interaction, not to a lone crate. So for S1 alone, $W_{\\text{ext}} = \\Delta K = \\tfrac{1}{2}mv_f^2 - 0 > 0$.',
        },
        {
          id: 'a1-m-s2',
          stepNumber: 2,
          title: 'Net external work on System S2 (crate + ramp + Earth)',
          prompt:
            'In System S2, friction warms the crate and ramp. Does friction do external work on System S2?',
          options: [
            'Yes — friction always removes energy from any system',
            'No — friction is internal to crate+ramp, so $W_{\\text{ext}} = 0$ while $E_{\\text{th}}$ rises inside S2',
            'No — and that means mechanical energy $K + U_g$ stays constant',
          ],
          correctIndex: 1,
          explanation:
            'Both objects rubbing together are inside S2. Total energy $K + U_g + E_{\\text{th}}$ is conserved ($\\Delta E_{\\text{sys}} = 0$), even though mechanical energy $K + U_g$ decreases as thermal energy rises.',
        },
      ],
      correctIndex: 0,
      coreTakeaway:
        'Never guess the sign of $W_{\\text{ext}}$ before checking your system boundary: for a single object, $W_{\\text{ext}} = \\Delta K$; for a closed object+surface+Earth system, $W_{\\text{ext}} = 0$ and friction transfers mechanical energy into internal thermal energy.',
      distractors: [
        {
          index: 0,
          label: 'A',
          isCorrect: true,
          explanation:
            'S1 (crate only) has only $K$, so $W_{\\text{ext}} = \\Delta K = \\tfrac{1}{2}mv_f^2 > 0$ (positive external work by gravity exceeds negative external work by friction). In S2, gravity and friction are both internal, so $W_{\\text{ext}} = 0$ and $\\Delta E_{\\text{sys}} = 0$.',
        },
        {
          index: 1,
          label: 'B',
          isCorrect: false,
          explanation:
            'Gravity is external to S1 (Earth is outside), so gravity DOES positive external work on S1. And in S2, friction is internal, so it cannot do negative external work on S2.',
        },
        {
          index: 2,
          label: 'C',
          isCorrect: false,
          explanation:
            'For S1, net external work is $W_g + W_f = +mgH - f_k d = +\\tfrac{1}{2}mv_f^2$, not just $-f_k d$. For S2, friction is internal, so $W_{\\text{ext}} = 0$.',
        },
        {
          index: 3,
          label: 'D',
          isCorrect: false,
          explanation:
            '$mgH - \\tfrac{1}{2}mv_f^2$ equals the thermal energy generated ($f_k d$), not the net work on the crate. And in S2, mechanical energy $K + U_g$ decreases — only TOTAL energy $K + U_g + E_{\\text{th}}$ stays constant.',
        },
      ],
    },
    twin: {
      id: 'u3-a1-twin',
      role: 'twin',
      kind: 'mcq',
      apTopic: 'AP 3.2 · Work & System Choice (Twin)',
      rigorLabel: 'Hand-Checked Twin · Solo Transfer',
      title: 'Pushing Uphill at Constant Speed',
      diagramId: 'ramp-constant-speed',
      diagramCaption:
        'A worker pushes a box of mass m up a frictionless ramp at constant speed v₀ through vertical rise H.',
      promptSegments: [
        { text: 'A worker pushes a steel box of mass $m$ up a ' },
        { text: 'frictionless ramp', clauseId: 'a1-t-c1' },
        { text: ' at ' },
        { text: 'constant speed', clauseId: 'a1-t-c2' },
        {
          text: ' $v_0$ through a vertical rise $H$. **System S1** is ',
        },
        { text: 'only the box', clauseId: 'a1-t-c3' },
        { text: ', and **System S2** is ' },
        { text: 'the box and Earth', clauseId: 'a1-t-c4' },
        {
          text: ' (the worker is outside both systems). Which pair correctly gives the net external work $W_{\\text{ext}}$ done on S1 and S2 during the climb?',
        },
      ],
      options: [
        '$W_{\\text{ext, S1}} = +mgH$ and $W_{\\text{ext, S2}} = +mgH$',
        '$W_{\\text{ext, S1}} = 0$ and $W_{\\text{ext, S2}} = +mgH$',
        '$W_{\\text{ext, S1}} = +mgH$ and $W_{\\text{ext, S2}} = 0$',
        '$W_{\\text{ext, S1}} = 0$ and $W_{\\text{ext, S2}} = 0$',
      ],
      clauses: [
        {
          id: 'a1-t-c1',
          phrase: 'frictionless ramp',
          tag: 'No Thermal Loss',
          translation: 'No kinetic friction acts, so $\\Delta E_{\\text{th}} = 0$. Normal force is perpendicular to motion ($W_N = 0$).',
        },
        {
          id: 'a1-t-c2',
          phrase: 'constant speed',
          tag: 'Zero ΔK',
          translation: 'Because speed stays $v_0$, $\\Delta K = 0$. By work-energy for a single object, $W_{\\text{net on box}} = \\Delta K = 0$.',
        },
        {
          id: 'a1-t-c3',
          phrase: 'only the box',
          tag: 'System S1 Boundary',
          translation:
            'Both the worker ($+mgH$) and Earth ($-mgH$) are outside S1. Their works cancel: $W_{\\text{ext, S1}} = \\Delta K = 0$.',
        },
        {
          id: 'a1-t-c4',
          phrase: 'the box and Earth',
          tag: 'System S2 Boundary',
          translation:
            'Earth is now INSIDE S2 ($\\Delta U_g = +mgH$), while the worker is STILL OUTSIDE S2! So the worker adds external work $W_{\\text{ext, S2}} = \\Delta K + \\Delta U_g = +mgH$.',
        },
      ],
      visualModelDiagramId: 'ramp-constant-speed-model',
      visualModelTitle: 'Who Is Still Outside the Boundary?',
      visualModelTakeaway:
        'A bigger system does NOT automatically mean $W_{\\text{ext}} = 0$! Because the worker stays outside S2 while gravity moves inside S2, the net external work actually jumps from $0$ to $+mgH$.',
      guidedSteps: [
        {
          id: 'a1-t-s1',
          stepNumber: 1,
          title: 'Work-energy on System S1 (box only)',
          prompt: 'Since the box moves at constant speed $v_0$, what is $W_{\\text{ext, S1}} = \\Delta K$?',
          options: ['$+mgH$', '$0$', '$-mgH$'],
          correctIndex: 1,
          explanation:
            'Constant speed means $\\Delta K = 0$. The worker does $+mgH$ and gravity does $-mgH$, summing to zero net work on the box alone.',
        },
        {
          id: 'a1-t-s2',
          stepNumber: 2,
          title: 'Check the boundary of System S2 (box + Earth)',
          prompt: 'Which external agent still does non-zero work across the boundary of S2?',
          options: [
            'None — Earth is inside S2',
            'Only the worker, doing $+mgH$ to increase $U_g$',
            'Both the worker and Earth, cancelling to $0$',
          ],
          correctIndex: 1,
          explanation:
            'Gravity is internal to S2 (accounted for by $\\Delta U_g = +mgH$). The worker is external to S2, so $W_{\\text{ext, S2}} = \\Delta K + \\Delta U_g = 0 + mgH = +mgH$.',
        },
      ],
      correctIndex: 1,
      coreTakeaway:
        'System S1 (box alone) has $\\Delta K = 0 \\implies W_{\\text{ext}} = 0$. System S2 (box + Earth) is OPEN to the worker, whose external push increases $U_g$ by $+mgH$.',
      distractors: [
        {
          index: 0,
          label: 'A',
          isCorrect: false,
          explanation:
            'In S1 (box only), $+mgH$ is only the work by the worker — you forgot gravity’s external work $-mgH$. The NET external work on S1 must equal $\\Delta K = 0$.',
        },
        {
          index: 1,
          label: 'B',
          isCorrect: true,
          explanation:
            'For S1 (box only), $W_{\\text{ext}} = \\Delta K = 0$. For S2 (box + Earth), gravity is internal ($\\Delta U_g = +mgH$) and the external worker supplies $W_{\\text{ext}} = +mgH$.',
        },
        {
          index: 2,
          label: 'C',
          isCorrect: false,
          explanation:
            'Backwards! This assumes "bigger system = zero work," ignoring that the worker is still outside S2 pushing energy into the box–Earth system.',
        },
        {
          index: 3,
          label: 'D',
          isCorrect: false,
          explanation:
            'While $W_{\\text{ext, S1}} = 0$, the box–Earth system gains $+mgH$ of gravitational potential energy, which must come from external work by the worker.',
        },
      ],
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // ARCHETYPE 2: 3.1 / 3.2 — Non-Constant F(x) Graph & Signed Area / √K Scaling
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'u3-a2',
    number: 2,
    apTopic: 'AP 3.2 · Force–Position Graphs',
    shortTitle: 'F(x) Area & Turning Traps',
    trapTag: 'Decreasing F ≠ Slowing Down',
    twinTwistSummary:
      'Now the graph is a non-uniform braking force stopping a moving sled — testing signed area PLUS the square-root trap ($v \\propto \\sqrt{K}$, not $K$).',
    main: {
      id: 'u3-a2-main',
      role: 'main',
      kind: 'mcq',
      apTopic: 'AP 3.2 · Work from F(x) Graphs',
      rigorLabel: 'Graph · Symbolic',
      title: 'Peak Speed Under a Varying Force',
      diagramId: 'fx-graph-trapezoid',
      diagramCaption:
        'Net horizontal force F(x) acting on a puck of mass m that starts from rest at x = 0 on a frictionless track.',
      promptSegments: [
        { text: 'A puck of mass $m$ starts ' },
        { text: 'from rest at $x = 0$', clauseId: 'a2-m-c1' },
        { text: ' on a ' },
        { text: 'frictionless track', clauseId: 'a2-m-c2' },
        {
          text: ' and experiences the horizontal net force $F(x)$ shown above. Between $x = 2d$ and $x = 4d$, ',
        },
        { text: '$F(x)$ decreases linearly from $+F_0$ to $-F_0$', clauseId: 'a2-m-c3' },
        { text: ', crossing zero at $x = 3d$. At which position does the puck reach its ' },
        { text: 'maximum speed', clauseId: 'a2-m-c4' },
        { text: ', and how does its speed at $x = 4d$ compare to its speed at $x = 2d$?' },
      ],
      options: [
        'Maximum speed at $x = 2d$; speed at $x = 4d$ is less than at $x = 2d$ because the force drops after $2d$.',
        'Maximum speed at $x = 3d$; speed at $x = 4d$ is equal to speed at $x = 2d$.',
        'Maximum speed at $x = 3d$; speed at $x = 4d$ is zero because the negative region cancels the positive region.',
        'Maximum speed at $x = d$; speed at $x = 4d$ is greater than at $x = 2d$ because total displacement is larger.',
      ],
      clauses: [
        {
          id: 'a2-m-c1',
          phrase: 'from rest at x = 0',
          tag: 'Reference K',
          translation: 'Since $K(0) = 0$, the kinetic energy at any position $x$ equals the TOTAL SIGNED AREA under $F(x)$ from $0$ to $x$.',
        },
        {
          id: 'a2-m-c2',
          phrase: 'frictionless track',
          tag: 'Net Force',
          translation: 'The plotted $F(x)$ is the full net horizontal force, so $W_{\\text{net}} = \\Delta K = \\tfrac{1}{2}mv^2$.',
        },
        {
          id: 'a2-m-c3',
          phrase: 'F(x) decreases linearly from +F₀ to −F₀',
          tag: 'Symmetric Triangles',
          translation:
            'From $2d$ to $3d$, $F$ is still POSITIVE (area $= +\\tfrac{1}{2}F_0 d$, puck still speeds up!). From $3d$ to $4d$, $F$ is NEGATIVE (area $= -\\tfrac{1}{2}F_0 d$, exact mirror image).',
        },
        {
          id: 'a2-m-c4',
          phrase: 'maximum speed',
          tag: 'Peak Area Condition',
          translation:
            'Speed peaks when cumulative signed area $K(x)$ stops growing and starts shrinking — right where $F(x)$ crosses from $+$ to $-$ at $x = 3d$.',
        },
      ],
      visualModelDiagramId: 'fx-graph-trapezoid-model',
      visualModelTitle: 'Track Cumulative Signed Area Chunk by Chunk',
      visualModelTakeaway:
        'A decreasing positive force STILL adds kinetic energy! Between $2d$ and $3d$ the puck gains $+\\tfrac{1}{2}F_0 d$, and between $3d$ and $4d$ it loses $-\\tfrac{1}{2}F_0 d$, returning $K(4d)$ to the exact same value as $K(2d)$.',
      guidedSteps: [
        {
          id: 'a2-m-s1',
          stepNumber: 1,
          title: 'What happens between x = 2d and x = 3d?',
          prompt: 'Between $x = 2d$ and $x = 3d$, $F(x)$ slopes downward from $+F_0$ to $0$. Is the puck speeding up or slowing down?',
          options: [
            'Slowing down, because the force is decreasing',
            'Speeding up, because the force is still positive (adding positive work)',
            'Moving at constant speed, because the average force is dropping',
          ],
          correctIndex: 1,
          explanation:
            'Direction of motion is $+x$ and $F > 0$, so $W = \\text{area} = +\\tfrac{1}{2}F_0 d > 0$. Decreasing positive force means smaller acceleration, NOT deceleration.',
        },
        {
          id: 'a2-m-s2',
          stepNumber: 2,
          title: 'Compare net work from 2d to 4d',
          prompt: 'What is the net signed area under $F(x)$ between $x = 2d$ and $x = 4d$?',
          options: [
            '$+\\tfrac{1}{2}F_0 d$',
            '$0$ (the $+\\tfrac{1}{2}F_0 d$ and $-\\tfrac{1}{2}F_0 d$ triangles cancel)',
            '$-F_0 d$',
          ],
          correctIndex: 1,
          explanation:
            'Zero net work between $2d$ and $4d$ means $K(4d) - K(2d) = 0$, so $v(4d) = v(2d)$! (Both have $K = \\tfrac{3}{2}F_0 d$, while peak $K(3d) = 2F_0 d$.)',
        },
      ],
      correctIndex: 1,
      coreTakeaway:
        'On an $F(x)$ graph, kinetic energy = cumulative signed area. Speed increases wherever $F > 0$ (even if $F$ is decreasing) and peaks where $F$ crosses from $+$ to $-$.',
      distractors: [
        {
          index: 0,
          label: 'A',
          isCorrect: false,
          explanation:
            'Classic trap: confusing a *decreasing* positive force with a *negative* force. From $2d$ to $3d$, $F > 0$ still speeds the puck up.',
        },
        {
          index: 1,
          label: 'B',
          isCorrect: true,
          explanation:
            'Positive work continues until $F = 0$ at $x = 3d$ ($K = 2F_0 d$). Then the negative triangle from $3d$ to $4d$ ($-\\tfrac{1}{2}F_0 d$) cancels the positive triangle from $2d$ to $3d$ ($+\\tfrac{1}{2}F_0 d$), leaving $K(4d) = K(2d) = \\tfrac{3}{2}F_0 d$.',
        },
        {
          index: 2,
          label: 'C',
          isCorrect: false,
          explanation:
            'The negative area ($-\\tfrac{1}{2}F_0 d$) only cancels one-quarter of the total positive area ($+2F_0 d$). At $x = 4d$, $K = \\tfrac{3}{2}F_0 d > 0$.',
        },
        {
          index: 3,
          label: 'D',
          isCorrect: false,
          explanation:
            'At $x = d$ the force has only just reached $+F_0$; it keeps pushing forward all the way to $x = 3d$. And $K(4d) = K(2d)$, not greater.',
        },
      ],
    },
    twin: {
      id: 'u3-a2-twin',
      role: 'twin',
      kind: 'mcq',
      apTopic: 'AP 3.2 · Force–Position Graphs (Twin)',
      rigorLabel: 'Hand-Checked Twin · Solo Transfer',
      title: 'Speed Halfway Through a Braking Zone',
      diagramId: 'fx-graph-twin',
      diagramCaption:
        'Resistive net force F(x) acting on a sled entering at x = 0 with speed v₀ and stopping at x = 2L.',
      promptSegments: [
        { text: 'A sled moving in the $+x$ direction enters a braking track at $x = 0$ with ' },
        { text: 'initial speed $v_0$', clauseId: 'a2-t-c1' },
        { text: '. It experiences the resistive net force $F(x)$ shown: decreasing linearly from $0$ to $-F_0$ on $[0, L]$, then ' },
        { text: 'constant at $-F_0$ for $x > L$', clauseId: 'a2-t-c2' },
        { text: '. The sled ' },
        { text: 'comes to rest at $x = 2L$', clauseId: 'a2-t-c3' },
        { text: '. What is the sled’s ' },
        { text: 'speed when it passes $x = L$', clauseId: 'a2-t-c4' },
        { text: '?' },
      ],
      options: [
        '$\\tfrac{1}{2}v_0$',
        '$\\tfrac{2}{3}v_0$',
        '$\\sqrt{\\tfrac{1}{2}}\\,v_0$',
        '$\\sqrt{\\tfrac{2}{3}}\\,v_0$',
      ],
      clauses: [
        {
          id: 'a2-t-c1',
          phrase: 'initial speed v₀',
          tag: 'Initial K',
          translation: 'Initial kinetic energy is $K_0 = \\tfrac{1}{2}mv_0^2$. Notice $v \\propto \\sqrt{K}$, NOT $v \\propto K$!',
        },
        {
          id: 'a2-t-c2',
          phrase: 'constant at −F₀ for x > L',
          tag: 'Unequal Areas',
          translation:
            'The triangle on $[0, L]$ has area $-\\tfrac{1}{2}F_0 L$, whereas the rectangle on $[L, 2L]$ has TWICE the area: $-F_0 L$.',
        },
        {
          id: 'a2-t-c3',
          phrase: 'comes to rest at x = 2L',
          tag: 'Total Work = −K₀',
          translation:
            'Total stopping work $W_{0\\to 2L} = -\\tfrac{1}{2}F_0 L - F_0 L = -\\tfrac{3}{2}F_0 L$. Since $K(2L) = 0$, $K_0 = \\tfrac{3}{2}F_0 L$.',
        },
        {
          id: 'a2-t-c4',
          phrase: 'speed when it passes x = L',
          tag: 'Square-Root Step',
          translation:
            'Find the fraction of $K_0$ remaining at $x = L$, THEN take the square root to convert from kinetic energy ratio to speed ratio.',
        },
      ],
      visualModelDiagramId: 'fx-graph-twin-model',
      visualModelTitle: 'Split Total Braking Area Into Thirds',
      visualModelTakeaway:
        'Only $\\tfrac{1}{3}$ of the total stopping area happens before $x = L$ (one triangle vs. two triangles inside the rectangle). So $\\tfrac{2}{3}K_0$ remains — giving $v = \\sqrt{\\tfrac{2}{3}}\\,v_0$.',
      guidedSteps: [
        {
          id: 'a2-t-s1',
          stepNumber: 1,
          title: 'Fraction of kinetic energy lost on [0, L]',
          prompt:
            'Total braking area on $[0, 2L]$ is $-\\tfrac{3}{2}F_0 L$, and the area on $[0, L]$ is $-\\tfrac{1}{2}F_0 L$. What fraction of $K_0$ REMAINS at $x = L$?',
          options: ['$\\tfrac{1}{2}K_0$', '$\\tfrac{2}{3}K_0$', '$\\tfrac{1}{3}K_0$'],
          correctIndex: 1,
          explanation:
            '$K(L) = K_0 - \\tfrac{1}{3}K_0 = \\tfrac{2}{3}K_0$.',
        },
        {
          id: 'a2-t-s2',
          stepNumber: 2,
          title: 'Convert K ratio to speed ratio',
          prompt: 'If $\\tfrac{1}{2}mv(L)^2 = \\tfrac{2}{3}(\\tfrac{1}{2}mv_0^2)$, what is $v(L)$?',
          options: ['$\\tfrac{2}{3}v_0$', '$\\sqrt{\\tfrac{2}{3}}\\,v_0$', '$\\tfrac{4}{9}v_0$'],
          correctIndex: 1,
          explanation:
            'Cancel $\\tfrac{1}{2}m$ and take the square root: $v(L) = \\sqrt{\\tfrac{2}{3}}\\,v_0$.',
        },
      ],
      correctIndex: 3,
      coreTakeaway:
        'Two-step AP discipline: (1) use $F(x)$ area ratios to get $K(L)/K_0 = \\tfrac{2}{3}$; (2) take the square root because $K \\propto v^2$.',
      distractors: [
        {
          index: 0,
          label: 'A',
          isCorrect: false,
          explanation:
            'Half the stopping distance does NOT mean half the speed — even for a constant force, $v$ drops nonlinearly with $x$, and here the force is weaker on $[0, L]$.',
        },
        {
          index: 1,
          label: 'B',
          isCorrect: false,
          explanation:
            'So close! $\\tfrac{2}{3}$ is the fraction of KINETIC ENERGY remaining ($K(L) = \\tfrac{2}{3}K_0$), not the fraction of speed. Don’t forget to take the square root.',
        },
        {
          index: 2,
          label: 'C',
          isCorrect: false,
          explanation:
            'This treats the force as uniform on $[0, 2L]$ (losing half of $K_0$ by $x = L$). Because the $[0, L]$ region is a triangle, it removes only $\\tfrac{1}{3}$ of $K_0$.',
        },
        {
          index: 3,
          label: 'D',
          isCorrect: true,
          explanation:
            'Area on $[0, L]$ is $-\\tfrac{1}{2}F_0 L$ out of $-\\tfrac{3}{2}F_0 L$ total, so $\\tfrac{2}{3}K_0$ remains at $x = L$, yielding $v(L) = \\sqrt{\\tfrac{2}{3}}\\,v_0$.',
        },
      ],
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // ARCHETYPE 3: 3.3 / 3.4 — Spring-Ramp Scaling vs. Rough-Ramp Angle Trap
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'u3-a3',
    number: 3,
    apTopic: 'AP 3.3–3.4 · Springs & Inclines',
    shortTitle: 'Spring Scaling & Ramp Angle',
    trapTag: 'Height h vs. Ramp Distance D',
    twinTwistSummary:
      'Now add kinetic friction $\\mu_k$ to the ramp with the SAME spring compression — testing why a steeper ramp suddenly reaches a GREATER vertical height.',
    main: {
      id: 'u3-a3-main',
      role: 'main',
      kind: 'mcq',
      apTopic: 'AP 3.4 · Conservation of Energy',
      rigorLabel: 'Symbolic Scaling',
      title: 'Doubled Compression on a Steeper Ramp',
      diagramId: 'spring-ramp-two-trials',
      diagramCaption:
        'Trial 1 launches mass m with spring compression x₀ onto a frictionless ramp (angle θ₁). Trial 2 uses compression 2x₀ and a steeper ramp (sin θ₂ = 2 sin θ₁).',
      promptSegments: [
        { text: 'A block of mass $m$ is launched from rest by a horizontal spring (constant $k$) compressed by $x_0$ onto a ' },
        { text: 'frictionless ramp', clauseId: 'a3-m-c1' },
        { text: ' of angle $\\theta_1$. The block reaches maximum vertical height $h_1$ and travels distance $D_1$ along the ramp. In Trial 2, the same block is launched with ' },
        { text: 'compression $2x_0$', clauseId: 'a3-m-c2' },
        { text: ' onto a steeper frictionless ramp whose angle satisfies ' },
        { text: '$\\sin\\theta_2 = 2\\sin\\theta_1$', clauseId: 'a3-m-c3' },
        { text: '. What are the new ' },
        { text: 'maximum vertical height $h_2$ and distance along the ramp $D_2$', clauseId: 'a3-m-c4' },
        { text: '?' },
      ],
      options: [
        '$h_2 = 2h_1$ and $D_2 = D_1$',
        '$h_2 = 4h_1$ and $D_2 = 4D_1$',
        '$h_2 = 4h_1$ and $D_2 = 2D_1$',
        '$h_2 = 2h_1$ and $D_2 = 4D_1$',
      ],
      clauses: [
        {
          id: 'a3-m-c1',
          phrase: 'frictionless ramp',
          tag: 'Mechanical Energy Conserved',
          translation:
            'No thermal loss! All initial spring energy converts to gravitational potential energy at the turning point: $\\tfrac{1}{2}kx^2 = mgh$. Angle $\\theta$ does NOT appear in the $h$ equation.',
        },
        {
          id: 'a3-m-c2',
          phrase: 'compression 2x₀',
          tag: 'Quadratic Scaling',
          translation:
            'Spring potential energy is $U_s = \\tfrac{1}{2}kx^2$. Doubling $x_0 \\to 2x_0$ multiplies initial energy by $2^2 = 4$, NOT $2$!',
        },
        {
          id: 'a3-m-c3',
          phrase: 'sin θ₂ = 2 sin θ₁',
          tag: 'Ramp Geometry',
          translation:
            'Vertical height and distance along the ramp are linked by $h = D\\sin\\theta$, so $D = h / \\sin\\theta$. Doubling $\\sin\\theta$ cuts the distance needed per meter of vertical rise in half.',
        },
        {
          id: 'a3-m-c4',
          phrase: 'maximum vertical height h₂ and distance along the ramp D₂',
          tag: 'Separate Two Quantities',
          translation:
            'Solve for vertical height $h_2$ from energy FIRST, then translate $h_2$ into ramp distance $D_2 = h_2 / \\sin\\theta_2$.',
        },
      ],
      visualModelDiagramId: 'spring-ramp-two-trials-model',
      visualModelTitle: 'Energy Sets Height h; Angle Converts h into Distance D',
      visualModelTakeaway:
        'On a frictionless ramp, $U_s \\to U_g$ fixes $h_2 = 4h_1$ immediately. Only afterward does the steeper slope ($\\sin\\theta_2 = 2\\sin\\theta_1$) divide the travel distance by $2$, giving $D_2 = 4h_1 / (2\\sin\\theta_1) = 2D_1$.',
      guidedSteps: [
        {
          id: 'a3-m-s1',
          stepNumber: 1,
          title: 'How does initial spring energy scale?',
          prompt: 'When compression changes from $x_0$ to $2x_0$, what happens to initial elastic potential energy $U_s = \\tfrac{1}{2}kx^2$?',
          options: ['Doubles ($2\\times$)', 'Quadruples ($4\\times$)', 'Stays the same'],
          correctIndex: 1,
          explanation: '$\\tfrac{1}{2}k(2x_0)^2 = 4(\\tfrac{1}{2}kx_0^2)$, so $h_2 = 4h_1$.',
        },
        {
          id: 'a3-m-s2',
          stepNumber: 2,
          title: 'Convert vertical height to distance along the ramp',
          prompt: 'Using $D = h/\\sin\\theta$ with $h_2 = 4h_1$ and $\\sin\\theta_2 = 2\\sin\\theta_1$, what is $D_2 / D_1$?',
          options: ['$4$', '$2$', '$1$'],
          correctIndex: 1,
          explanation: '$D_2 = \\frac{4h_1}{2\\sin\\theta_1} = 2\\left(\\frac{h_1}{\\sin\\theta_1}\\right) = 2D_1$.',
        },
      ],
      correctIndex: 2,
      coreTakeaway:
        'Always separate energy ($\\tfrac{1}{2}kx^2 = mgh \\implies h \\propto x^2$) from geometry ($D = h/\\sin\\theta$).',
      distractors: [
        {
          index: 0,
          label: 'A',
          isCorrect: false,
          explanation:
            'You treated $U_s$ as linear in $x$ ($2\\times$ instead of $4\\times$). Remember $U_s = \\tfrac{1}{2}kx^2$ is quadratic in compression.',
        },
        {
          index: 1,
          label: 'B',
          isCorrect: false,
          explanation:
            '$h_2 = 4h_1$ is right, but on a steeper ramp ($\\sin\\theta_2 = 2\\sin\\theta_1$) the block climbs each meter of height in HALF the distance along the incline, so $D_2 = 2D_1$, not $4D_1$.',
        },
        {
          index: 2,
          label: 'C',
          isCorrect: true,
          explanation:
            'Doubling compression quadruples $U_s$, giving $h_2 = 4h_1$. Then $D_2 = h_2 / \\sin\\theta_2 = 4h_1 / (2\\sin\\theta_1) = 2D_1$.',
        },
        {
          index: 3,
          label: 'D',
          isCorrect: false,
          explanation:
            'Both steps are inverted: $h_2$ quadruples ($4h_1$), and a steeper angle reduces $D$ relative to $h$, not increases it.',
        },
      ],
    },
    twin: {
      id: 'u3-a3-twin',
      role: 'twin',
      kind: 'mcq',
      apTopic: 'AP 3.4 · Energy with Friction (Twin)',
      rigorLabel: 'Hand-Checked Twin · Solo Transfer',
      title: 'Shallow vs. Steep Rough Ramp',
      diagramId: 'spring-rough-ramp',
      diagramCaption:
        'Identical blocks launched with the same spring compression x₀ onto shallow rough Ramp A (θ_A) and steeper rough Ramp B (θ_B > θ_A), both with coefficient μ_k.',
      promptSegments: [
        { text: 'Two identical blocks are launched with the ' },
        { text: 'same spring compression $x_0$', clauseId: 'a3-t-c1' },
        { text: ' onto two ' },
        { text: 'rough ramps', clauseId: 'a3-t-c2' },
        { text: ' with the ' },
        { text: 'same coefficient of kinetic friction $\\mu_k$', clauseId: 'a3-t-c3' },
        { text: '. Ramp A is shallow ($\\theta_A$) and Ramp B is steeper ($\\theta_B > \\theta_A$). Both blocks stop before the top. Which block reaches a ' },
        { text: 'greater maximum vertical height', clauseId: 'a3-t-c4' },
        { text: ', and why?' },
      ],
      options: [
        'Both reach the same vertical height, because both start with the same initial spring energy $\\tfrac{1}{2}kx_0^2$.',
        'The block on Ramp A (shallow), because the component of gravity opposing its motion ($mg\\sin\\theta$) is smaller.',
        'The block on Ramp B (steeper), because a steeper ramp gives a smaller normal force and a shorter slide per meter of height, so friction dissipates less thermal energy.',
        'The block on Ramp A (shallow), because the larger normal force pushes the block farther along the ramp.',
      ],
      clauses: [
        {
          id: 'a3-t-c1',
          phrase: 'same spring compression x₀',
          tag: 'Same Starting Energy',
          translation: 'Both trials begin with the exact same total mechanical energy budget $E_i = \\tfrac{1}{2}kx_0^2$.',
        },
        {
          id: 'a3-t-c2',
          phrase: 'rough ramps',
          tag: 'Energy Budget Splits',
          translation:
            'Now $\\tfrac{1}{2}kx_0^2 = mgh + E_{\\text{th}}$, where $E_{\\text{th}} = f_k D$. Whichever ramp loses LESS energy to friction keeps MORE for $mgh$!',
        },
        {
          id: 'a3-t-c3',
          phrase: 'same coefficient of kinetic friction μ_k',
          tag: 'Friction Depends on θ',
          translation:
            'Friction force is $f_k = \\mu_k mg\\cos\\theta$, and distance to climb height $h$ is $D = h/\\sin\\theta$. Thus $E_{\\text{th}} = \\mu_k mg h / \\tan\\theta$.',
        },
        {
          id: 'a3-t-c4',
          phrase: 'greater maximum vertical height',
          tag: 'Maximize h',
          translation:
            'Larger $\\theta$ means larger $\\tan\\theta$ $\\implies$ smaller $\\mu_k / \\tan\\theta$ $\\implies$ LESS energy wasted as heat and HIGHER vertical climb $h$.',
        },
      ],
      visualModelDiagramId: 'spring-rough-ramp-model',
      visualModelTitle: 'How Angle θ Controls Friction Energy Loss',
      visualModelTakeaway:
        'Only on a FRICTIONLESS ramp is $h_{\\max}$ independent of angle. With friction, $E_{\\text{th}} = f_k D = (\\mu_k mg\\cos\\theta)(h/\\sin\\theta)$ shrinks dramatically as $\\theta$ gets steeper — leaving more energy for height $h$!',
      guidedSteps: [
        {
          id: 'a3-t-s1',
          stepNumber: 1,
          title: 'How does normal force change on the steeper ramp?',
          prompt: 'Comparing steep Ramp B ($\\theta_B > \\theta_A$) to shallow Ramp A, how does friction force $f_k = \\mu_k mg\\cos\\theta$ compare?',
          options: [
            '$f_k$ is SMALLER on steep Ramp B because $\\cos\\theta$ decreases as $\\theta$ increases',
            '$f_k$ is LARGER on steep Ramp B',
            '$f_k$ is the same because $\\mu_k$ and $m$ are identical',
          ],
          correctIndex: 0,
          explanation:
            'As $\\theta$ increases toward $90^\\circ$, $\\cos\\theta$ decreases toward $0$, reducing both normal force $N = mg\\cos\\theta$ and friction $f_k$.',
        },
        {
          id: 'a3-t-s2',
          stepNumber: 2,
          title: 'Combine force and distance per meter of height',
          prompt: 'To climb the same vertical height $h$, steep Ramp B has BOTH smaller $f_k$ AND shorter slide distance $D = h/\\sin\\theta$. What does that mean for $E_{\\text{th}} = f_k D$?',
          options: [
            'More energy is lost to heat on Ramp B, so $h_B < h_A$',
            'Less energy is lost to heat on Ramp B, so $h_B > h_A$',
            'The two effects cancel out, so $h_B = h_A$',
          ],
          correctIndex: 1,
          explanation:
            'Both factors shrink $E_{\\text{th}}$ on Ramp B! With less energy lost to friction, more of $\\tfrac{1}{2}kx_0^2$ becomes $mgh$, so $h_B > h_A$.',
        },
      ],
      correctIndex: 2,
      coreTakeaway:
        'Write $\\tfrac{1}{2}kx_0^2 = mgh(1 + \\mu_k/\\tan\\theta)$: steeper angle means smaller normal force AND shorter ramp distance per unit height, so Ramp B wastes less heat and climbs higher.',
      distractors: [
        {
          index: 0,
          label: 'A',
          isCorrect: false,
          explanation:
            'That is only true when friction is ZERO (like the main problem!). With friction present, the two ramps dissipate different amounts of thermal energy.',
        },
        {
          index: 1,
          label: 'B',
          isCorrect: false,
          explanation:
            'Smaller $mg\\sin\\theta$ lets the block slide FARTHER along the ramp ($D$), NOT higher vertically ($h$). Sliding farther with larger normal force actually burns MORE energy to friction.',
        },
        {
          index: 2,
          label: 'C',
          isCorrect: true,
          explanation:
            'On steep Ramp B, $\\cos\\theta$ is smaller (smaller $f_k$) and $1/\\sin\\theta$ is smaller (shorter path per unit height), so $E_{\\text{th}} = \\mu_k mgh/\\tan\\theta$ is smaller and $h_{\\max}$ is larger.',
        },
        {
          index: 3,
          label: 'D',
          isCorrect: false,
          explanation:
            'Normal force is perpendicular to the ramp — it does zero work, and a larger normal force creates MORE opposing friction, not forward push.',
        },
      ],
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // ARCHETYPE 4: 3.5 — Power (P = ΔE/Δt = Fv) vs. Force & Acceleration
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'u3-a4',
    number: 4,
    apTopic: 'AP 3.5 · Power & Energy Rate',
    shortTitle: 'Power vs. Force & Speed',
    trapTag: 'Confusing Force with Power',
    twinTwistSummary:
      'Same $P = Fv$ law, now applied to a car accelerating at CONSTANT POWER — exposing why constant power does NOT mean constant acceleration.',
    main: {
      id: 'u3-a4-main',
      role: 'main',
      kind: 'mcq',
      apTopic: 'AP 3.5 · Power',
      rigorLabel: 'Ratio · No Numbers',
      title: 'Two Motors, Same Height, Same Time',
      diagramId: 'two-winches-incline',
      diagramCaption:
        'Motors 1 and 2 pull identical carts of mass m up frictionless ramps of length L and 2L to the same height H in the same time T.',
      promptSegments: [
        { text: 'Two motors pull identical carts of mass $m$ up two ' },
        { text: 'frictionless ramps', clauseId: 'a4-m-c1' },
        { text: ' to the ' },
        { text: 'same vertical height $H$', clauseId: 'a4-m-c2' },
        { text: ', each at ' },
        { text: 'constant speed', clauseId: 'a4-m-c3' },
        { text: ' and in the ' },
        { text: 'same total time $T$', clauseId: 'a4-m-c4' },
        {
          text: '. Ramp 1 has length $L$, while Ramp 2 is gentler with length $2L$. How do the pulling force $F_2$ and power output $P_2$ of Motor 2 compare to $F_1$ and $P_1$ of Motor 1?',
        },
      ],
      options: [
        '$F_2 = \\tfrac{1}{2}F_1$ and $P_2 = \\tfrac{1}{2}P_1$',
        '$F_2 = \\tfrac{1}{2}F_1$ and $P_2 = P_1$',
        '$F_2 = F_1$ and $P_2 = 2P_1$',
        '$F_2 = 2F_1$ and $P_2 = P_1$',
      ],
      clauses: [
        {
          id: 'a4-m-c1',
          phrase: 'frictionless ramps',
          tag: 'No Dissipation',
          translation: 'All motor work goes into changing mechanical energy ($\\Delta E_{\\text{th}} = 0$).',
        },
        {
          id: 'a4-m-c2',
          phrase: 'same vertical height H',
          tag: 'Same ΔU_g = mgH',
          translation:
            'Both carts gain the exact same $\\Delta U_g = mgH$, AND since $\\sin\\theta = H/\\text{length}$, Ramp 2 ($2L$) has HALF the sine: $\\sin\\theta_2 = \\tfrac{1}{2}\\sin\\theta_1$.',
        },
        {
          id: 'a4-m-c3',
          phrase: 'constant speed',
          tag: 'Zero Net Force & ΔK = 0',
          translation:
            'Because $a = 0$, the motor only balances gravity along the ramp: $F = mg\\sin\\theta$. And because $\\Delta K = 0$, motor work is $W = \\Delta U_g = mgH$.',
        },
        {
          id: 'a4-m-c4',
          phrase: 'same total time T',
          tag: 'Power = W / T',
          translation:
            'Same work $mgH$ in the same time $T$ gives $P_2 = P_1$! Equivalently, Motor 2 pulls with half the force ($\\tfrac{1}{2}F_1$) at twice the speed ($v_2 = 2L/T = 2v_1$), so $P_2 = F_2 v_2 = F_1 v_1$.',
        },
      ],
      visualModelDiagramId: 'two-winches-incline-model',
      visualModelTitle: 'Two Independent Checks: W/T and F·v Both Agree',
      visualModelTakeaway:
        'A gentler ramp cuts the required force in half ($F_2 = \\tfrac{1}{2}F_1$), but covering twice the distance in the same time requires twice the speed ($v_2 = 2v_1$) — keeping power $P = Fv = mgH/T$ identical.',
      guidedSteps: [
        {
          id: 'a4-m-s1',
          stepNumber: 1,
          title: 'Compare pulling force along each ramp',
          prompt: 'At constant speed on a frictionless ramp, $F = mg\\sin\\theta = mg(H/\\text{length})$. Since Ramp 2 has length $2L$, what is $F_2$?',
          options: ['$F_2 = \\tfrac{1}{2}F_1$', '$F_2 = F_1$', '$F_2 = 2F_1$'],
          correctIndex: 0,
          explanation:
            'Same height $H$, twice the ramp length $2L$ $\\implies \\sin\\theta_2 = \\tfrac{1}{2}\\sin\\theta_1 \\implies F_2 = \\tfrac{1}{2}F_1$.',
        },
        {
          id: 'a4-m-s2',
          stepNumber: 2,
          title: 'Compare motor power output',
          prompt: 'Both motors increase $U_g$ by the same $mgH$ (with $\\Delta K = 0$) in the same time $T$. How does $P_2 = W_2/T$ compare to $P_1 = W_1/T$?',
          options: ['$P_2 = \\tfrac{1}{2}P_1$', '$P_2 = P_1$', '$P_2 = 2P_1$'],
          correctIndex: 1,
          explanation:
            'Equal work $mgH$ in equal time $T$ means equal power $P_2 = P_1$. (Cross-check: $F_2 v_2 = (\\tfrac{1}{2}F_1)(2v_1) = P_1$.)',
        },
      ],
      correctIndex: 1,
      coreTakeaway:
        'A ramp gives mechanical advantage (smaller force $F$), NEVER free energy or free power. Same $\\Delta E$ in the same time $T$ always requires the same power $P$.',
      distractors: [
        {
          index: 0,
          label: 'A',
          isCorrect: false,
          explanation:
            '$F_2 = \\tfrac{1}{2}F_1$ is right, but power is $P = Fv$, not just $F$. Because Cart 2 travels twice the length $2L$ in the same time $T$, $v_2 = 2v_1$, so the $\\tfrac{1}{2}$ and $2$ cancel.',
        },
        {
          index: 1,
          label: 'B',
          isCorrect: true,
          explanation:
            'Gentler slope halves $F = mg(H/L_{\\text{ramp}})$, while equal work $mgH$ in equal time $T$ keeps $P = mgH/T$ unchanged.',
        },
        {
          index: 2,
          label: 'C',
          isCorrect: false,
          explanation:
            'Force does depend on ramp slope ($mg\\sin\\theta$), and moving faster on a gentler ramp does not double power when the force is halved.',
        },
        {
          index: 3,
          label: 'D',
          isCorrect: false,
          explanation:
            'Gentler ramp requires LESS force, not more — $F = mg\\sin\\theta$ decreases as length increases for fixed height $H$.',
        },
      ],
    },
    twin: {
      id: 'u3-a4-twin',
      role: 'twin',
      kind: 'mcq',
      apTopic: 'AP 3.5 · Power (Twin)',
      rigorLabel: 'Hand-Checked Twin · Solo Transfer',
      title: 'Accelerating at Constant Power',
      diagramId: 'constant-power-car',
      diagramCaption:
        'An electric car of mass m accelerates on a flat track with negligible drag while its motor outputs constant net power P₀.',
      promptSegments: [
        { text: 'An electric car of mass $m$ accelerates along a flat track with ' },
        { text: 'negligible drag', clauseId: 'a4-t-c1' },
        { text: ' while its motor delivers a ' },
        { text: 'constant net power $P_0$', clauseId: 'a4-t-c2' },
        { text: '. How does the car’s ' },
        { text: 'acceleration $a_2$ at speed $2v_1$', clauseId: 'a4-t-c3' },
        { text: ' compare to its acceleration $a_1$ at speed $v_1$, and why?' },
      ],
      options: [
        '$a_2 = a_1$, because constant power means the motor exerts a constant forward force.',
        '$a_2 = \\tfrac{1}{2}a_1$, because $P_0 = Fv$ requires the net force to halve when speed doubles.',
        '$a_2 = \\tfrac{1}{4}a_1$, because kinetic energy scales as $v^2$, so doubling speed requires four times the energy.',
        '$a_2 = 2a_1$, because the car moves twice as fast and therefore gains energy twice as rapidly.',
      ],
      clauses: [
        {
          id: 'a4-t-c1',
          phrase: 'negligible drag',
          tag: 'F_net = F_drive',
          translation: 'The motor’s forward traction force is the entire net horizontal force: $F_{\\text{net}} = ma$.',
        },
        {
          id: 'a4-t-c2',
          phrase: 'constant net power P₀',
          tag: 'Constraint P₀ = F·v',
          translation:
            'Hold $P_0 = F_{\\text{net}} v$ FIXED! As $v$ grows, $F_{\\text{net}} = P_0 / v$ MUST shrink inversely with $v$.',
        },
        {
          id: 'a4-t-c3',
          phrase: 'acceleration a₂ at speed 2v₁',
          tag: 'Combine F = ma and P₀ = Fv',
          translation:
            'Substitute $F_{\\text{net}} = ma$ into $P_0 = F_{\\text{net}} v$: $a = P_0 / (mv)$. Doubling $v$ halves $a$!',
        },
      ],
      visualModelDiagramId: 'constant-power-car-model',
      visualModelTitle: 'Constant Product P₀ = F · v Means Inverse Scaling',
      visualModelTakeaway:
        'Constant power does NOT mean constant force! Holding $P_0 = (ma)v$ fixed forces $a = P_0/(mv)$ to drop by half every time speed doubles.',
      guidedSteps: [
        {
          id: 'a4-t-s1',
          stepNumber: 1,
          title: 'Connect power to acceleration',
          prompt: 'Since $P_0 = F_{\\text{net}} v$ and $F_{\\text{net}} = ma$, which expression gives instantaneous acceleration $a$?',
          options: ['$a = P_0 v / m$', '$a = P_0 / (mv)$', '$a = P_0 / (mv^2)$'],
          correctIndex: 1,
          explanation: 'Solve $P_0 = (ma)v$ for $a$: $a = P_0 / (mv)$.',
        },
      ],
      correctIndex: 1,
      coreTakeaway:
        'For a constant-power engine, $a = P_0/(mv)$: as the car speeds up, its acceleration steadily drops (halving whenever speed doubles).',
      distractors: [
        {
          index: 0,
          label: 'A',
          isCorrect: false,
          explanation:
            'A constant FORCE produces power $P = Fv$ that *increases* with speed. To hold power constant, the force must decrease as $1/v$.',
        },
        {
          index: 1,
          label: 'B',
          isCorrect: true,
          explanation:
            'From $P_0 = F_{\\text{net}} v = mav$, $a = P_0 / (mv)$. Doubling speed from $v_1$ to $2v_1$ halves the net force and halves the acceleration.',
        },
        {
          index: 2,
          label: 'C',
          isCorrect: false,
          explanation:
            'Total energy $K = \\tfrac{1}{2}mv^2$ is quadratic in $v$, but instantaneous acceleration comes from the *rate* $P_0 = dK/dt = mv\\,a$, which is linear in $v$.',
        },
        {
          index: 3,
          label: 'D',
          isCorrect: false,
          explanation:
            'The rate of energy gain IS the power $P_0$, which is explicitly held constant — not doubled.',
        },
      ],
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // ARCHETYPE 5: 3.4 — Split-Screen Multi-Part AP FRQ (QQT: Ramp + Rough + Spring)
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'u3-a5',
    number: 5,
    apTopic: 'AP 3.4 · Multi-Part FRQ (QQT)',
    shortTitle: 'Ramp + Rough Patch + Spring FRQ',
    trapTag: 'Mass Doesn’t Always Cancel & Double Pass',
    twinTwistSummary:
      'Same curved-ramp setup WITHOUT the spring — testing why mass cancels for gravity-to-friction stopping, yet HALVES stopping distance for spring-to-friction!',
    main: {
      id: 'u3-a5-main',
      role: 'main',
      kind: 'frq',
      apTopic: 'AP 3.4 · Qualitative–Quantitative Translation FRQ',
      rigorLabel: 'Split-Screen AP FRQ · 6 pts',
      title: 'Curved Ramp, Rough Patch & Rebound Spring',
      diagramId: 'curved-track-block-spring',
      diagramCaption:
        'Puck of mass m released from rest at height H slides across rough patch of length L (μ_k), compresses ideal spring k by x_max, and rebounds back.',
      promptSegments: [
        { text: 'A small puck of mass $m$ is ' },
        { text: 'released from rest at vertical height $H$', clauseId: 'a5-m-c1' },
        { text: ' on a frictionless curved ramp that joins smoothly onto a flat track. The puck slides across a ' },
        { text: 'rough horizontal patch of length $L$', clauseId: 'a5-m-c2' },
        { text: ' (coefficient of kinetic friction $\\mu_k$, with $H > \\mu_k L$), enters a frictionless section, and compresses an ideal spring of constant $k$ by a ' },
        { text: 'maximum distance $x_{\\max}$', clauseId: 'a5-m-c3' },
        { text: ' before ' },
        { text: 'rebounding back across the rough patch', clauseId: 'a5-m-c4' },
        { text: ' toward the ramp.' },
      ],
      frqParts: [
        {
          id: 'a',
          label: 'Part (a)',
          points: 2,
          prompt:
            'Derive an expression for the maximum spring compression $x_{\\max}$ in terms of $m$, $g$, $H$, $\\mu_k$, $L$, and $k$.',
          placeholder:
            'Write your energy balance and solve for x_max (e.g., U_g - W_f = U_s → ...)',
        },
        {
          id: 'b',
          label: 'Part (b)',
          points: 2,
          prompt:
            'The trial is repeated with a heavier puck of mass $2m$ released from the same height $H$ (same $\\mu_k$ and $k$). Does $x_{\\max}$ increase, decrease, or stay the same? Justify physically using energy principles.',
          placeholder:
            'State increase / decrease / stay the same, and explain how doubling mass affects initial U_g, friction loss, and spring energy...',
        },
        {
          id: 'c',
          label: 'Part (c)',
          points: 2,
          prompt:
            'Suppose the original puck (mass $m$) starts from height $H = 3\\mu_k L$. After rebounding off the spring and crossing the rough patch a second time, determine the maximum vertical height $H_{\\text{return}}$ it reaches on the ramp in terms of $\\mu_k$ and $L$.',
          placeholder:
            'Track the thermal energy lost on BOTH passes across the rough patch to find H_return...',
        },
      ],
      clauses: [
        {
          id: 'a5-m-c1',
          phrase: 'released from rest at vertical height H',
          tag: 'Initial Budget',
          translation: 'Initial mechanical energy is purely gravitational: $E_i = mgH$ (scales linearly with mass $m$).',
        },
        {
          id: 'a5-m-c2',
          phrase: 'rough horizontal patch of length L',
          tag: 'Energy Toll per Pass',
          translation:
            'Each single crossing removes $\\Delta E_{\\text{th}} = f_k L = \\mu_k mg L$ (also scales linearly with mass $m$).',
        },
        {
          id: 'a5-m-c3',
          phrase: 'maximum distance x_max',
          tag: 'Instantaneous Rest',
          translation:
            'At maximum compression, $v = 0$ ($K = 0$), so all surviving energy sits in the spring: $U_s = \\tfrac{1}{2}kx_{\\max}^2$ — notice **mass $m$ is NOT in this term!**',
        },
        {
          id: 'a5-m-c4',
          phrase: 'rebounding back across the rough patch',
          tag: 'Second Toll!',
          translation:
            'Ideal spring rebound loses zero energy, but crossing the rough patch a SECOND time removes another $\\mu_k mg L$ (total loss $= 2\\mu_k mg L$).',
        },
      ],
      visualModelDiagramId: 'curved-track-block-spring-model',
      visualModelTitle: 'Follow the Energy Budget Across All 4 Stages',
      visualModelTakeaway:
        'Mass $m$ appears in $mgH$ and $\\mu_k mgL$, NOT in $\\tfrac{1}{2}kx^2$ — so doubling mass doubles the energy reaching the spring! And on the return trip, never forget the second friction toll.',
      guidedSteps: [
        {
          id: 'a5-m-s1',
          stepNumber: 1,
          title: 'Why doesn’t mass cancel in Part (b)?',
          prompt: 'When mass doubles ($m \\to 2m$), what happens to the net energy $mg(H - \\mu_k L)$ reaching the spring?',
          options: [
            'It stays the same because $m$ cancels out of friction and gravity',
            'It doubles, because BOTH $mgH$ and $\\mu_k mgL$ double while $k$ is unchanged',
            'It halves because friction doubles',
          ],
          correctIndex: 1,
          explanation:
            'Both $U_g$ and $E_{\\text{th}}$ are proportional to $m$, so their difference $mg(H - \\mu_k L)$ doubles! Since $\\tfrac{1}{2}kx_{\\max}^2$ has no $m$, $x_{\\max}$ increases by $\\sqrt{2}$.',
        },
        {
          id: 'a5-m-s2',
          stepNumber: 2,
          title: 'Count the rough-patch passes in Part (c)',
          prompt: 'Before reaching $H_{\\text{return}}$ on the ramp, how many times has the puck crossed the rough patch of length $L$?',
          options: [
            'Once ($1\\,\\mu_k mg L$ lost)',
            'Twice ($2\\,\\mu_k mg L$ lost)',
            'Zero (the spring restores the lost energy)',
          ],
          correctIndex: 1,
          explanation:
            'Once going right toward the spring, and once going left on the rebound! So $mgH_{\\text{return}} = mg(3\\mu_k L) - 2\\mu_k mgL = \\mu_k mgL \\implies H_{\\text{return}} = \\mu_k L$.',
        },
      ],
      frqRubric: [
        {
          part: 'a',
          points: 1,
          criterion:
            'Applies energy conservation with friction loss: $mgH - \\mu_k mgL = \\tfrac{1}{2}kx_{\\max}^2$ (equating initial $U_g$ minus work by friction on the rough patch to maximum spring potential energy).',
        },
        {
          part: 'a',
          points: 1,
          criterion:
            'Correctly solves algebraically for $x_{\\max} = \\sqrt{\\frac{2mg(H - \\mu_k L)}{k}}$ in terms of the allowed variables.',
        },
        {
          part: 'b',
          points: 1,
          criterion: 'Correctly claims that $x_{\\max}$ INCREASES when the mass is doubled to $2m$.',
        },
        {
          part: 'b',
          points: 1,
          criterion:
            'Justifies physically that both initial $U_g$ ($mgH$) and thermal energy dissipated by friction ($\\mu_k mgL$) double with mass, so twice as much mechanical energy reaches the spring — requiring greater compression since spring stiffness $k$ is unchanged (bonus: increases by $\\sqrt{2}$).',
        },
        {
          part: 'c',
          points: 1,
          criterion:
            'Accounts for TWO passes across the rough patch, subtracting total thermal energy loss $2\\mu_k mgL$ from the initial $mgH$.',
        },
        {
          part: 'c',
          points: 1,
          criterion:
            'Substitutes $H = 3\\mu_k L$ and obtains the correct return height $H_{\\text{return}} = \\mu_k L$.',
        },
      ],
      frqModelSolutions: [
        {
          part: 'Part (a)',
          solution:
            'Take the puck–Earth–spring–track system. Initial energy is $E_i = mgH$. Sliding across the rough patch converts $f_k L = \\mu_k mgL$ into thermal energy. At maximum compression ($v = 0$), the remaining mechanical energy is $\\tfrac{1}{2}kx_{\\max}^2$:\n$$mgH - \\mu_k mgL = \\frac{1}{2}kx_{\\max}^2 \\implies x_{\\max} = \\sqrt{\\frac{2mg(H - \\mu_k L)}{k}}$$',
        },
        {
          part: 'Part (b)',
          solution:
            '**$x_{\\max}$ increases.** Doubling the mass doubles the initial gravitational potential energy ($2mgH$) AND doubles the energy dissipated by friction ($2\\mu_k mgL$), so the remaining mechanical energy entering the spring, $2mg(H - \\mu_k L)$, is twice as large. Because spring constant $k$ does not depend on the puck’s mass, the spring must compress farther (by a factor of $\\sqrt{2}$) to store twice the elastic potential energy.',
        },
        {
          part: 'Part (c)',
          solution:
            'The puck crosses the rough patch **twice** (once before hitting the spring, once after rebounding), losing $2\\mu_k mgL$ in total thermal energy. At the turning point back on the ramp ($v = 0$):\n$$mgH_{\\text{return}} = mgH - 2\\mu_k mgL = mg(3\\mu_k L) - 2\\mu_k mgL = \\mu_k mgL \\implies H_{\\text{return}} = \\mu_k L$$',
        },
      ],
    },
    twin: {
      id: 'u3-a5-twin',
      role: 'twin',
      kind: 'frq',
      apTopic: 'AP 3.4 · Mass-Scaling FRQ (Twin)',
      rigorLabel: 'Hand-Checked Twin · 4 pts',
      title: 'When Does Mass Cancel — and When Doesn’t It?',
      diagramId: 'curved-track-stop-patch',
      diagramCaption:
        'Case 1: Puck released from height H slides onto a long rough floor (μ_k) and stops at D₁. Case 2: Puck launched by compressed spring (x₀, k) on the same rough floor stops at D_s.',
      promptSegments: [
        { text: 'Consider two experiments on the same long rough horizontal floor (coefficient of kinetic friction $\\mu_k$): In **Case 1**, a puck of mass $m$ is ' },
        { text: 'released from rest at height $H$', clauseId: 'a5-t-c1' },
        { text: ' on a frictionless ramp, slides onto the rough floor, and stops after distance $D_1$. In **Case 2**, the puck is instead ' },
        { text: 'launched on the flat rough floor by a spring', clauseId: 'a5-t-c2' },
        { text: ' of constant $k$ compressed by $x_0$, and stops after distance $D_s$. Now the puck is ' },
        { text: 'replaced by a heavier puck of mass $2m$', clauseId: 'a5-t-c3' },
        { text: ' (same $\\mu_k$, same $H$, same $x_0$).' },
      ],
      frqParts: [
        {
          id: 'a',
          label: 'Part (a)',
          points: 2,
          prompt:
            'In **Case 1** (ramp launch from height $H$), does the stopping distance $D_2$ for the $2m$ puck increase, decrease, or stay the same compared to $D_1$? Justify using energy principles.',
          placeholder:
            'State increase / decrease / stay the same and explain how both initial U_g and friction force scale with mass...',
        },
        {
          id: 'b',
          label: 'Part (b)',
          points: 2,
          prompt:
            'In **Case 2** (spring launch with compression $x_0$), how does the new stopping distance compare to $D_s$? Explain why mass changes the outcome in Case 2 even though it did not in Case 1.',
          placeholder:
            'Give the exact factor (e.g., 1/2 D_s, 2 D_s, etc.) and compare how initial spring energy vs. friction force scale with mass...',
        },
      ],
      clauses: [
        {
          id: 'a5-t-c1',
          phrase: 'released from rest at height H',
          tag: 'Source ∝ m',
          translation: 'Gravitational energy source $U_g = mgH$ scales WITH mass $m$.',
        },
        {
          id: 'a5-t-c2',
          phrase: 'launched on the flat rough floor by a spring',
          tag: 'Source Independent of m',
          translation: 'Spring energy source $U_s = \\tfrac{1}{2}kx_0^2$ does NOT depend on mass $m$!',
        },
        {
          id: 'a5-t-c3',
          phrase: 'replaced by a heavier puck of mass 2m',
          tag: 'Friction Sink ∝ m',
          translation:
            'Friction force $f_k = \\mu_k mg$ ALWAYS doubles when $m \\to 2m$. Compare source scaling vs. sink scaling!',
        },
      ],
      visualModelDiagramId: 'curved-track-stop-patch-model',
      visualModelTitle: 'Compare Source Scaling vs. Friction Sink Scaling',
      visualModelTakeaway:
        'Case 1: Gravity ($\\propto m$) vs. Friction ($\\propto m$) $\\implies m$ cancels ($D_2 = D_1$). Case 2: Spring (fixed!) vs. Friction ($\\propto m$) $\\implies$ doubled friction burns the same energy in HALF the distance ($D\' = \\tfrac{1}{2}D_s$)!',
      guidedSteps: [
        {
          id: 'a5-t-s1',
          stepNumber: 1,
          title: 'Compare Case 1 and Case 2 equations',
          prompt: 'Which pair of energy balances correctly describes Case 1 and Case 2?',
          options: [
            'Case 1: $mgH = \\mu_k mg D_1$; Case 2: $\\tfrac{1}{2}kx_0^2 = \\mu_k mg D_s$',
            'Case 1: $mgH = \\mu_k D_1$; Case 2: $\\tfrac{1}{2}kx_0^2 = \\mu_k D_s$',
            'Case 1: $\\tfrac{1}{2}mv^2 = \\mu_k mg D_1$; Case 2: $\\tfrac{1}{2}mkx_0^2 = \\mu_k mg D_s$',
          ],
          correctIndex: 0,
          explanation:
            'In Case 1, $m$ cancels on both sides ($D_1 = H/\\mu_k$). In Case 2, $m$ remains in the denominator: $D_s = kx_0^2 / (2\\mu_k mg)$, so doubling $m$ cuts $D_s$ in half!',
        },
      ],
      frqRubric: [
        {
          part: 'a',
          points: 1,
          criterion: 'Correctly states that stopping distance $D_2$ STAYS THE SAME ($D_2 = D_1$).',
        },
        {
          part: 'a',
          points: 1,
          criterion:
            'Explains that doubling mass doubles both initial gravitational potential energy ($mgH$) and kinetic friction force ($\\mu_k mg$), so mass cancels ($D = H/\\mu_k$).',
        },
        {
          part: 'b',
          points: 1,
          criterion: 'Correctly states that the new stopping distance is HALF as large ($\\tfrac{1}{2}D_s$ / decreases by a factor of 2).',
        },
        {
          part: 'b',
          points: 1,
          criterion:
            'Contrasts Case 2 with Case 1: initial spring energy $\\tfrac{1}{2}kx_0^2$ does NOT depend on mass, while the friction force $\\mu_k mg$ doubles — so the same energy is dissipated in half the distance.',
        },
      ],
      frqModelSolutions: [
        {
          part: 'Part (a)',
          solution:
            '**Stays the same ($D_2 = D_1$).** From $mgH = \\mu_k mg D$, doubling mass doubles both the starting gravitational potential energy and the opposing friction force, so mass cancels: $D = H / \\mu_k$.',
        },
        {
          part: 'Part (b)',
          solution:
            '**Decreases to half ($\\tfrac{1}{2}D_s$).** Unlike gravity in Case 1, the spring’s initial stored energy $\\tfrac{1}{2}kx_0^2$ does NOT depend on the puck’s mass. Doubling mass doubles the friction force ($f_k = \\mu_k (2m)g$) with the same starting energy budget, so $D\' = \\frac{kx_0^2}{2\\mu_k (2m)g} = \\tfrac{1}{2}D_s$.',
        },
      ],
    },
  },
]

function stripProblemToPublic(p: DecoderProblemServer): DecoderProblemPublic {
  return {
    id: p.id,
    role: p.role,
    kind: p.kind,
    apTopic: p.apTopic,
    rigorLabel: p.rigorLabel,
    title: p.title,
    diagramId: p.diagramId,
    diagramCaption: p.diagramCaption,
    promptSegments: p.promptSegments,
    options: p.options,
    frqParts: p.frqParts,
    clauses: p.clauses,
    visualModelDiagramId: p.visualModelDiagramId,
    visualModelTitle: p.visualModelTitle,
    visualModelTakeaway: p.visualModelTakeaway,
    guidedSteps: p.guidedSteps.map((s) => ({
      id: s.id,
      stepNumber: s.stepNumber,
      title: s.title,
      prompt: s.prompt,
      options: s.options,
    })),
  }
}

export function getUnit3ArchetypesPublic(): ArchetypePairPublic[] {
  return UNIT3_ARCHETYPES_SERVER.map((pair) => ({
    id: pair.id,
    number: pair.number,
    apTopic: pair.apTopic,
    shortTitle: pair.shortTitle,
    trapTag: pair.trapTag,
    twinTwistSummary: pair.twinTwistSummary,
    main: stripProblemToPublic(pair.main),
    twin: stripProblemToPublic(pair.twin),
  }))
}

export function getDecoderProblemServer(problemId: string): DecoderProblemServer | null {
  for (const pair of UNIT3_ARCHETYPES_SERVER) {
    if (pair.main.id === problemId) return pair.main
    if (pair.twin.id === problemId) return pair.twin
  }
  return null
}
