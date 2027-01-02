export interface WorkedExampleStep {
  label: string
  content: string
}

export interface LearnFirstGuide {
  archetypeId: string
  headline: string
  coreConcept: string[]
  keyEquations: { formula: string; meaning: string }[]
  demoTitle: string
  demoInstruction: string
  workedExampleTitle: string
  workedExamplePrompt: string
  workedExampleSteps: WorkedExampleStep[]
  apTrapWarning: string
}

export const UNIT3_LEARN_GUIDES: Record<string, LearnFirstGuide> = {
  'u3-a1': {
    archetypeId: 'u3-a1',
    headline: 'How to Choose a System — and Know Whether Work Is External or Internal',
    coreConcept: [
      'Before writing a single energy equation in AP Physics 1, draw a **dashed box** around what you call the **system**.',
      '**Rule 1 (Single Object):** A lone object CANNOT store potential energy ($U_g$ or $U_s$) or thermal energy with a floor. Its ONLY energy is kinetic energy $K = \\tfrac{1}{2}mv^2$, so $W_{\\text{ext}} = \\Delta K$.',
      '**Rule 2 (Multi-Object System):** Put **Earth** inside your box $\\to$ gravity becomes internal ($\\Delta U_g = mg\\Delta y$). Put the **rough ramp** inside your box $\\to$ friction becomes internal ($\\Delta E_{\\text{th}} = +f_k d$).',
      '**Rule 3 (External Work):** A force ONLY counts in $W_{\\text{ext}}$ if the object exerting it sits **OUTSIDE** your dashed box.',
    ],
    keyEquations: [
      { formula: '$W_{\\text{ext}} = \\Delta E_{\\text{sys}} = \\Delta K + \\Delta U_g + \\Delta U_s + \\Delta E_{\\text{th}}$', meaning: 'General conservation of energy for ANY chosen system' },
      { formula: '$W_{\\text{net}} = \\Delta K = \\tfrac{1}{2}mv_f^2 - \\tfrac{1}{2}mv_i^2$', meaning: 'Work–energy theorem when the system is ONLY one object' },
    ],
    demoTitle: 'Interactive Lab: Switch the Dashed System Boundary',
    demoInstruction:
      'Slide the crate down the rough ramp, then toggle between System S1 (Crate Only) and System S2 (Crate + Ramp + Earth). Watch how W_ext and the energy bars change even though the physical slide is identical!',
    workedExampleTitle: 'Worked Example: Dropping a Ball Through Air Resistance',
    workedExamplePrompt:
      'A $2.0\\text{ kg}$ ball falls $5.0\\text{ m}$ from rest, losing $15\\text{ J}$ to air drag. Find $W_{\\text{ext}}$ and $\\Delta E_{\\text{sys}}$ for **(i) System = ball only** and **(ii) System = ball + Earth + air**.',
    workedExampleSteps: [
      {
        label: '1. Find final kinetic energy $K_f$',
        content: 'Gravity supplies $mgH = (2.0)(10)(5.0) = 100\\text{ J}$, while air drag dissipates $15\\text{ J}$. So the ball arrives with $K_f = 100 - 15 = 85\\text{ J}$.',
      },
      {
        label: '2. System (i) = Ball ONLY',
        content: 'Both Earth ($+100\\text{ J}$) and air ($-15\\text{ J}$) are OUTSIDE the ball. The ball only has $K$, so $W_{\\text{ext}} = \\Delta K = +85\\text{ J}$ and $\\Delta E_{\\text{sys}} = +85\\text{ J}$.',
      },
      {
        label: '3. System (ii) = Ball + Earth + Air',
        content: 'Both gravity and air drag are now INTERNAL! No external force acts, so $W_{\\text{ext}} = 0$ and $\\Delta E_{\\text{sys}} = 0$ ($\\Delta U_g = -100\\text{ J}$, $\\Delta K = +85\\text{ J}$, $\\Delta E_{\\text{th}} = +15\\text{ J}$).',
      },
    ],
    apTrapWarning:
      'AP Exam Trap: Never include Earth inside your system AND ALSO count gravity in $W_{\\text{ext}}$ — that double-counts gravity! And never say "friction always makes $W_{\\text{ext}} < 0$" without checking whether the rough surface is inside the system.',
  },

  'u3-a2': {
    archetypeId: 'u3-a2',
    headline: 'Reading Force–Position $F(x)$ Graphs Without Falling for the Slope Trap',
    coreConcept: [
      'When a force is **not constant**, you CANNOT use $W = Fd$. Instead, work is the **signed area** between the $F(x)$ curve and the horizontal $x$-axis.',
      '**Positive area** (curve above the $x$-axis, moving right) **adds** kinetic energy ($\\Delta K > 0$, object speeds up). **Negative area** (below the $x$-axis) **removes** kinetic energy ($\\Delta K < 0$, object slows down).',
      '**Crucial distinction:** A force curve that is *sloping downward* while still **above zero** ($F > 0$) is STILL pushing forward — the object is **still speeding up**, just less rapidly!',
      'Once you find $K(x)$, remember $K = \\tfrac{1}{2}mv^2$, so **speed scales with the square root** of kinetic energy ($v \\propto \\sqrt{K}$).',
    ],
    keyEquations: [
      { formula: '$W_{a \\to b} = \\text{signed area under } F(x) \\text{ from } a \\text{ to } b$', meaning: 'Split into triangles ($\\tfrac{1}{2}bh$) and rectangles ($bh$)' },
      { formula: '$K_f = K_i + W_{\\text{net}} \\implies \\dfrac{v_f}{v_i} = \\sqrt{\\dfrac{K_f}{K_i}}$', meaning: 'Always take the square root to convert energy ratios into speed ratios' },
    ],
    demoTitle: 'Interactive Lab: Scan Signed Area Along $F(x)$',
    demoInstruction:
      'Drag the scanner from x = 0 to x = 4d. Watch the Speed readout between 2d and 3d — even while F(x) drops, Speed keeps CLIMBING until F crosses zero at 3d!',
    workedExampleTitle: 'Worked Example: Speed After a Triangular Push',
    workedExamplePrompt:
      'A $4.0\\text{ kg}$ cart starts from rest at $x = 0$. A net force rises linearly from $0$ to $+12\\text{ N}$ over $0 \\le x \\le 3.0\\text{ m}$, then stays constant at $+12\\text{ N}$ from $3.0\\text{ m}$ to $5.0\\text{ m}$. Find the cart’s speed at $x = 5.0\\text{ m}$.',
    workedExampleSteps: [
      {
        label: '1. Split the area into simple shapes',
        content: 'Triangle on $[0, 3]$: $W_1 = \\tfrac{1}{2}(3.0)(12) = +18\\text{ J}$. Rectangle on $[3, 5]$: $W_2 = (2.0)(12) = +24\\text{ J}$.',
      },
      {
        label: '2. Sum signed areas to get $\\Delta K$',
        content: 'Total work $W_{\\text{net}} = 18 + 24 = +42\\text{ J}$. Starting from rest ($K_i = 0$), $K_f = 42\\text{ J}$.',
      },
      {
        label: '3. Solve $\\tfrac{1}{2}mv_f^2 = K_f$ for speed',
        content: '$\\tfrac{1}{2}(4.0)v_f^2 = 42 \\implies v_f^2 = 21 \\implies v_f = \\sqrt{21} \\approx 4.58\\text{ m/s}$.',
      },
    ],
    apTrapWarning:
      'AP Exam Trap: Maximum speed happens where $F(x)$ CROSSES ZERO (from $+$ to $-$), NOT where $F(x)$ reaches its peak height! And if $K$ drops to $\\tfrac{2}{3}K_0$, speed drops to $\\sqrt{\\tfrac{2}{3}}\\,v_0$, not $\\tfrac{2}{3}v_0$.',
  },

  'u3-a3': {
    archetypeId: 'u3-a3',
    headline: 'Springs, Inclines, and Separating Energy ($h$) from Geometry ($D$)',
    coreConcept: [
      'A compressed or stretched ideal spring stores elastic potential energy $U_s = \\tfrac{1}{2}kx^2$. Because compression $x$ is **squared**, doubling compression ($x \\to 2x$) **quadruples** ($4\\times$) stored energy!',
      '**Frictionless ramp rule:** Conservation of energy $\\tfrac{1}{2}kx^2 = mgh$ fixes **vertical height $h$** — the ramp angle $\\theta$ does NOT appear anywhere in $h$!',
      '**Geometry rule:** Once energy gives you vertical height $h$, use right-triangle trigonometry $h = D\\sin\\theta$ (so $D = h/\\sin\\theta$) to find distance $D$ along the ramp.',
      '**Rough ramp twist:** Add friction $\\mu_k$ and angle $\\theta$ suddenly MATTERS! Thermal energy lost is $E_{\\text{th}} = f_k D = (\\mu_k mg\\cos\\theta)(h/\\sin\\theta) = \\mu_k mgh / \\tan\\theta$. A steeper ramp has smaller normal force AND a shorter slide per meter of climb!',
    ],
    keyEquations: [
      { formula: '$U_s = \\tfrac{1}{2}kx^2 \\quad (\\text{doubling } x \\implies 4\\times U_s)$', meaning: 'Quadratic scaling of elastic potential energy' },
      { formula: '$h = D\\sin\\theta \\iff D = \\dfrac{h}{\\sin\\theta}$', meaning: 'Convert vertical rise $h$ into slide distance $D$ along ramp' },
      { formula: '$\\tfrac{1}{2}kx^2 = mgh + \\mu_k mg\\cos\\theta \\cdot \\dfrac{h}{\\sin\\theta}$', meaning: 'Rough ramp energy balance (steeper $\\theta \\implies$ less heat lost!)' },
    ],
    demoTitle: 'Interactive Lab: Spring Compression + Ramp Angle + Friction',
    demoInstruction:
      'First keep Smooth (0) selected and drag Ramp Angle θ from 15° to 60° — watch Max Height h stay locked! Then flip to Rough (0.25) and slide θ again — watch Max Height CLIMB as the ramp gets steeper.',
    workedExampleTitle: 'Worked Example: Tripling Compression on a Frictionless Ramp',
    workedExamplePrompt:
      'A spring compressed by $x_0$ launches a block up a frictionless $30^\\circ$ ramp to vertical height $h_1 = 0.40\\text{ m}$. What height $h_2$ and ramp distance $D_2$ does it reach if compressed to $3x_0$ on the same $30^\\circ$ ramp?',
    workedExampleSteps: [
      {
        label: '1. Scale spring energy quadratically',
        content: 'Compression triples ($3x_0$), so $U_s = \\tfrac{1}{2}k(3x_0)^2 = 9\\,U_{s1}$.',
      },
      {
        label: '2. Find new vertical height $h_2$',
        content: 'No friction means $mgh_2 = 9mgh_1 \\implies h_2 = 9(0.40\\text{ m}) = 3.6\\text{ m}$.',
      },
      {
        label: '3. Convert height $h_2$ to distance along the ramp $D_2$',
        content: '$D_2 = \\dfrac{h_2}{\\sin 30^\\circ} = \\dfrac{3.6}{0.5} = 7.2\\text{ m}$.',
      },
    ],
    apTrapWarning:
      'AP Exam Trap: Students confuse vertical height $h$ with ramp distance $D$, OR memorize "angle never affects max height" — which is ONLY true on a frictionless ramp!',
  },

  'u3-a4': {
    archetypeId: 'u3-a4',
    headline: 'Power Is the Rate of Energy Transfer — Never Confuse It with Force',
    coreConcept: [
      '**Work / Energy** asks *"how much energy moved?"* **Power** asks *"how FAST did that energy move?"* ($P_{\\text{avg}} = \\Delta E / \\Delta t = W / \\Delta t$).',
      '**Two equivalent formulas for power:** Use $P = \\Delta E / \\Delta t$ when given height/energy and total time; use $P = F_{\\parallel} v$ when given force and instantaneous speed.',
      '**Mechanical advantage vs. Power:** A gentler ramp cuts the pulling force $F = mg\\sin\\theta$ in half — it does NOT cut work $mgH$ or power $mgH/T$ if you still climb the same height in the same time!',
      '**Constant-power acceleration:** If a motor outputs constant power $P_0 = F_{\\text{net}} v = (ma)v$, then as speed $v$ grows, acceleration $a = P_0 / (mv)$ MUST **decrease**!',
    ],
    keyEquations: [
      { formula: '$P_{\\text{avg}} = \\dfrac{W}{\\Delta t} = \\dfrac{\\Delta E}{\\Delta t}$', meaning: 'Total energy transferred divided by elapsed time (Watts = J/s)' },
      { formula: '$P = F_{\\parallel} v = (ma)v \\implies a = \\dfrac{P}{mv}$', meaning: 'Instantaneous power linking force, speed, and acceleration' },
    ],
    demoTitle: 'Interactive Lab: Constant Power $P_0 = F \\cdot v$ Dashboard',
    demoInstruction:
      'Hold motor power fixed at P₀ and drag the speed slider from 1.00 v₁ to 2.00 v₁. Watch Force and Acceleration drop by half in real time!',
    workedExampleTitle: 'Worked Example: Climbing Stairs vs. Running Up a Ramp',
    workedExamplePrompt:
      'A $60\\text{ kg}$ student climbs $4.0\\text{ m}$ vertically in $5.0\\text{ s}$ at constant speed. Compare the power required if they take a steep $5.0\\text{ m}$ staircase vs. a gentle $10\\text{ m}$ ramp in the same $5.0\\text{ s}$.',
    workedExampleSteps: [
      {
        label: '1. Find energy change $\\Delta E$',
        content: 'Constant speed means $\\Delta K = 0$, so both paths gain $\\Delta U_g = mgH = (60)(10)(4.0) = 2400\\text{ J}$.',
      },
      {
        label: '2. Divide by time $\\Delta t = 5.0\\text{ s}$',
        content: 'Both paths require the EXACT same power: $P = 2400\\text{ J} / 5.0\\text{ s} = 480\\text{ W}$.',
      },
      {
        label: '3. Verify with $P = Fv$',
        content: 'On the $10\\text{ m}$ ramp, speed doubles ($2.0\\text{ m/s}$ vs. $1.0\\text{ m/s}$) while the uphill force halves ($240\\text{ N}$ vs. $480\\text{ N}$): $(240)(2.0) = (480)(1.0) = 480\\text{ W}$!',
      },
    ],
    apTrapWarning:
      'AP Exam Trap: "Constant power" does NOT mean "constant acceleration"! Constant force gives constant $a$; constant power gives $a = P_0 / (mv)$, which shrinks as the object speeds up.',
  },

  'u3-a5': {
    archetypeId: 'u3-a5',
    headline: 'Multi-Stage Energy Conservation FRQs: Tracking Mass & Multiple Passes',
    coreConcept: [
      'Complex AP Physics 1 FRQs chain 2–3 energy stages together (ramp $\\to$ rough patch $\\to$ spring $\\to$ rebound). Solve them like a **bank account**: write **Starting Energy $-$ Friction Tolls $=$ Ending Energy**.',
      '**The Mass-Cancellation Rule (Huge AP Secret):** Mass $m$ appears in $K = \\tfrac{1}{2}mv^2$, $U_g = mgH$, and friction $f_k L = \\mu_k mgL$. It does **NOT** appear in spring energy $U_s = \\tfrac{1}{2}kx^2$!',
      'So if an equation has ONLY gravity, kinetic energy, and friction, **$m$ cancels completely**. The instant a **spring ($k$)** enters the equation, **$m$ does NOT cancel**!',
      '**Multiple passes:** Friction always opposes motion — going right AND coming back left. Every pass across a rough patch of length $L$ deducts another $\\mu_k mgL$ toll.',
    ],
    keyEquations: [
      { formula: '$E_{\\text{start}} - \\sum (\\mu_k N d) = E_{\\text{end}}$', meaning: 'Energy bank account across multi-stage tracks' },
      { formula: '$\\underbrace{mgH}_{\\propto m} - \\underbrace{\\mu_k mgL}_{\\propto m} = \\underbrace{\\tfrac{1}{2}kx_{\\max}^2}_{\\text{NO } m!}$', meaning: 'Notice where mass $m$ appears — and where it is missing!' },
    ],
    demoTitle: 'Interactive Lab: Mass Doubling & Double-Pass Tracker',
    demoInstruction:
      'Flip Mass from m → 2m while Spring k stays fixed. Watch Energy to Spring double and x_max grow by √2 (1.41×), while Return Height after TWO rough passes stays unchanged!',
    workedExampleTitle: 'Worked Example: Checking Whether Mass Cancels',
    workedExamplePrompt:
      'A block of mass $m$ slides from height $H$ down a frictionless ramp onto a rough flat floor ($\\mu_k$) and stops in distance $D$. Does $D$ change if mass doubles to $2m$?',
    workedExampleSteps: [
      {
        label: '1. Write the energy bank account',
        content: 'Start: $U_g = mgH$. End: $v = 0$ ($K = 0$). All energy becomes thermal energy on the rough floor: $mgH = \\mu_k mg D$.',
      },
      {
        label: '2. Check every term for mass $m$',
        content: 'Mass $m$ multiplies BOTH the starting budget ($mgH$) and the friction toll per meter ($\\mu_k mg$). Divide both sides by $mg$: $D = H / \\mu_k$.',
      },
      {
        label: '3. State the physical AP justification',
        content: '**$D$ stays the same.** Doubling mass doubles initial gravitational potential energy AND doubles the opposing friction force, so the energy is dissipated over the exact same stopping distance.',
      },
    ],
    apTrapWarning:
      'AP FRQ Trap: Never just write "mass cancels" without checking for a spring ($\\tfrac{1}{2}kx^2$ has NO $m$!). And on rebound problems, always count BOTH trips across any rough section.',
  },
}
