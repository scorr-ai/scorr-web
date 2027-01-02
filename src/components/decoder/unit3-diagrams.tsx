'use client'

import type { DecoderDiagramId } from '@/lib/decoder/types'

/**
 * Original AP-exam-style vector diagrams for all 5 Unit 3 archetypes,
 * their 5 hand-checked twins, and their 10 Decoder visual models.
 * Uses CSS variables from globals.css so light & dark modes stay crisp.
 */
export function Unit3Diagram({
  diagramId,
  compact = false,
}: {
  diagramId: DecoderDiagramId
  compact?: boolean
}) {
  const maxHeightClass = compact ? 'max-h-[210px]' : 'max-h-[250px]'

  switch (diagramId) {
    // ── Archetype 1 Main: Rough ramp slide ──────────────────────────────────
    case 'ramp-system-cut':
      return (
        <svg viewBox="0 0 520 205" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Wooden crate sliding down a rough ramp of height H and angle theta">
          {/* Floor */}
          <line x1="35" y1="175" x2="485" y2="175" stroke="var(--ink)" strokeWidth="2.5" />
          {/* Ramp triangle */}
          <polygon points="85,175 85,55 370,175" fill="var(--card2)" stroke="var(--ink)" strokeWidth="2.2" />
          {/* Rough surface hatch marks along incline */}
          {[0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9].map((t) => {
            const x = 85 + (370 - 85) * t
            const y = 55 + (175 - 55) * t
            return (
              <line
                key={t}
                x1={x}
                y1={y}
                x2={x - 5}
                y2={y + 8}
                stroke="var(--coral)"
                strokeWidth="1.6"
              />
            )
          })}
          {/* Height bracket H */}
          <line x1="60" y1="55" x2="60" y2="175" stroke="var(--teal)" strokeWidth="1.8" strokeDasharray="4 3" />
          <line x1="53" y1="55" x2="67" y2="55" stroke="var(--teal)" strokeWidth="1.8" />
          <line x1="53" y1="175" x2="67" y2="175" stroke="var(--teal)" strokeWidth="1.8" />
          <text x="42" y="120" fill="var(--teal)" fontSize="15" fontWeight="700" fontStyle="italic">H</text>

          {/* Angle arc theta */}
          <path d="M 326 175 A 44 44 0 0 1 334 159" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
          <text x="311" y="168" fill="var(--ink)" fontSize="14" fontStyle="italic">θ</text>

          {/* Crate at top (released from rest) */}
          <g transform="translate(116,52) rotate(22.8)">
            <rect x="0" y="-26" width="44" height="26" rx="4" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2.2" />
            <text x="22" y="-8" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700" fontStyle="italic">m</text>
          </g>
          <text x="155" y="34" fill="var(--muted)" fontSize="12.5" fontWeight="700">Released from rest (v₀ = 0)</text>

          {/* Crate at bottom (dashed) */}
          <rect x="384" y="149" width="44" height="26" rx="4" fill="var(--mint)" stroke="var(--teal)" strokeWidth="2" strokeDasharray="4 3" />
          <text x="406" y="166" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700" fontStyle="italic">m</text>
          <line x1="432" y1="162" x2="472" y2="162" stroke="var(--teal)" strokeWidth="2.5" />
          <polygon points="472,162 463,157 463,167" fill="var(--teal)" />
          <text x="454" y="148" textAnchor="middle" fill="var(--teal)" fontSize="12.5" fontWeight="700">v_f &lt; √(2gH)</text>

          {/* Rough label */}
          <text x="235" y="103" fill="var(--coral)" fontSize="12.5" fontWeight="700">Rough ramp (f_k)</text>
        </svg>
      )

    case 'ramp-system-cut-model':
      return (
        <svg viewBox="0 0 520 190" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Comparison of System S1 crate only versus System S2 crate ramp and Earth">
          {/* Left panel: S1 */}
          <rect x="12" y="12" width="238" height="166" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.5" />
          <text x="26" y="34" fill="var(--violet)" fontSize="12.5" fontWeight="800">SYSTEM S1: CRATE ONLY</text>
          <rect x="92" y="72" width="76" height="44" rx="10" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="130" y="99" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">Crate (K)</text>
          {/* External arrows crossing boundary */}
          <line x1="36" y1="94" x2="88" y2="94" stroke="var(--teal)" strokeWidth="2.5" />
          <polygon points="88,94 80,89 80,99" fill="var(--teal)" />
          <text x="24" y="82" fill="var(--teal)" fontSize="11" fontWeight="700">W_g = +mgH</text>
          <line x1="224" y1="94" x2="172" y2="94" stroke="var(--coral)" strokeWidth="2.5" />
          <polygon points="172,94 180,89 180,99" fill="var(--coral)" />
          <text x="168" y="82" fill="var(--coral)" fontSize="11" fontWeight="700">W_f = −f_k d</text>
          <text x="131" y="142" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">W_ext = ΔK = ½mv_f² &gt; 0</text>
          <text x="131" y="160" textAnchor="middle" fill="var(--muted)" fontSize="11">Earth &amp; ramp are OUTSIDE</text>

          {/* Right panel: S2 */}
          <rect x="270" y="12" width="238" height="166" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.5" />
          <text x="284" y="34" fill="var(--teal)" fontSize="12.5" fontWeight="800">SYSTEM S2: CRATE + RAMP + EARTH</text>
          <rect x="290" y="50" width="198" height="72" rx="12" fill="var(--mint)" stroke="var(--teal)" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="389" y="75" textAnchor="middle" fill="var(--ink)" fontSize="12.5" fontWeight="700">U_g ↓  →  K ↑  +  E_th ↑</text>
          <text x="389" y="96" textAnchor="middle" fill="var(--muted)" fontSize="11.5">Gravity &amp; friction are INTERNAL</text>
          <text x="389" y="112" textAnchor="middle" fill="var(--teal)" fontSize="11" fontWeight="700">(Nothing crosses boundary!)</text>
          <text x="389" y="142" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">W_ext = 0,  ΔE_sys = 0</text>
          <text x="389" y="160" textAnchor="middle" fill="var(--muted)" fontSize="11">Total energy conserved; K+U_g drops</text>
        </svg>
      )

    // ── Archetype 1 Twin: Pushing box uphill at constant speed ──────────────
    case 'ramp-constant-speed':
      return (
        <svg viewBox="0 0 520 205" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Worker pushing a box up a frictionless ramp at constant speed v0 through height H">
          <line x1="35" y1="175" x2="485" y2="175" stroke="var(--ink)" strokeWidth="2.5" />
          <polygon points="145,175 425,175 425,55" fill="var(--card2)" stroke="var(--ink)" strokeWidth="2.2" />
          {/* Height H */}
          <line x1="450" y1="55" x2="450" y2="175" stroke="var(--teal)" strokeWidth="1.8" strokeDasharray="4 3" />
          <line x1="443" y1="55" x2="457" y2="55" stroke="var(--teal)" strokeWidth="1.8" />
          <line x1="443" y1="175" x2="457" y2="175" stroke="var(--teal)" strokeWidth="1.8" />
          <text x="464" y="120" fill="var(--teal)" fontSize="15" fontWeight="700" fontStyle="italic">H</text>

          {/* Box mid-ramp */}
          <g transform="translate(275,119) rotate(-23.2)">
            <rect x="-22" y="-28" width="44" height="28" rx="4" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2.2" />
            <text x="0" y="-10" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700" fontStyle="italic">m</text>
            {/* Worker push arrow */}
            <line x1="-68" y1="-14" x2="-26" y2="-14" stroke="var(--amber)" strokeWidth="3" />
            <polygon points="-24,-14 -33,-19 -33,-9" fill="var(--amber)" />
            <text x="-56" y="-24" textAnchor="middle" fill="var(--amber)" fontSize="12" fontWeight="700">F_worker</text>
            {/* Velocity arrow */}
            <line x1="28" y1="-14" x2="72" y2="-14" stroke="var(--teal)" strokeWidth="2.5" />
            <polygon points="74,-14 65,-19 65,-9" fill="var(--teal)" />
            <text x="54" y="-24" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="700">v₀ (const)</text>
          </g>
          <text x="275" y="164" textAnchor="middle" fill="var(--muted)" fontSize="12.5" fontWeight="700">Frictionless ramp</text>
        </svg>
      )

    case 'ramp-constant-speed-model':
      return (
        <svg viewBox="0 0 520 185" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="External work comparison for System S1 box only versus System S2 box plus Earth">
          <rect x="12" y="12" width="238" height="162" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.5" />
          <text x="26" y="34" fill="var(--violet)" fontSize="12" fontWeight="800">S1: BOX ONLY (ΔK = 0)</text>
          <rect x="86" y="64" width="88" height="44" rx="10" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="130" y="90" textAnchor="middle" fill="var(--ink)" fontSize="12.5" fontWeight="700">Box (K const)</text>
          <text x="52" y="83" textAnchor="middle" fill="var(--amber)" fontSize="11" fontWeight="700">+mgH</text>
          <text x="52" y="97" textAnchor="middle" fill="var(--muted)" fontSize="10">(worker)</text>
          <text x="210" y="83" textAnchor="middle" fill="var(--coral)" fontSize="11" fontWeight="700">−mgH</text>
          <text x="210" y="97" textAnchor="middle" fill="var(--muted)" fontSize="10">(gravity)</text>
          <text x="131" y="138" textAnchor="middle" fill="var(--ink)" fontSize="12.5" fontWeight="700">W_ext, S1 = +mgH − mgH = 0</text>
          <text x="131" y="156" textAnchor="middle" fill="var(--muted)" fontSize="11">Both pushes cross S1’s boundary</text>

          <rect x="270" y="12" width="238" height="162" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.5" />
          <text x="284" y="34" fill="var(--teal)" fontSize="12" fontWeight="800">S2: BOX + EARTH (WORKER OUTSIDE)</text>
          <rect x="336" y="60" width="150" height="52" rx="10" fill="var(--mint)" stroke="var(--teal)" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="411" y="83" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">Box + Earth</text>
          <text x="411" y="100" textAnchor="middle" fill="var(--teal)" fontSize="11" fontWeight="700">ΔU_g = +mgH, ΔK = 0</text>
          <line x1="282" y1="86" x2="332" y2="86" stroke="var(--amber)" strokeWidth="2.8" />
          <polygon points="334,86 325,81 325,91" fill="var(--amber)" />
          <text x="305" y="75" textAnchor="middle" fill="var(--amber)" fontSize="11" fontWeight="700">Worker</text>
          <text x="389" y="138" textAnchor="middle" fill="var(--ink)" fontSize="12.5" fontWeight="700">W_ext, S2 = +mgH</text>
          <text x="389" y="156" textAnchor="middle" fill="var(--muted)" fontSize="11">Worker adds energy across boundary!</text>
        </svg>
      )

    // ── Archetype 2 Main: F(x) Trapezoid + Linear Drop to -F0 ───────────────
    case 'fx-graph-trapezoid':
      return (
        <svg viewBox="0 0 520 215" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Force versus position graph rising from 0 to F0 at d, flat to 2d, then dropping linearly through 0 at 3d to minus F0 at 4d">
          {/* Grid lines */}
          {[140, 225, 310, 395, 480].map((x) => (
            <line key={x} x1={x} y1="24" x2={x} y2="188" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 3" />
          ))}
          <line x1="55" y1="45" x2="480" y2="45" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="55" y1="175" x2="480" y2="175" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 3" />

          {/* Axes */}
          <line x1="55" y1="110" x2="492" y2="110" stroke="var(--ink)" strokeWidth="2.2" />
          <polygon points="494,110 486,105 486,115" fill="var(--ink)" />
          <line x1="55" y1="192" x2="55" y2="18" stroke="var(--ink)" strokeWidth="2.2" />
          <polygon points="55,16 50,24 60,24" fill="var(--ink)" />

          {/* Labels */}
          <text x="20" y="28" fill="var(--ink)" fontSize="14" fontWeight="700" fontStyle="italic">F(x)</text>
          <text x="498" y="114" fill="var(--ink)" fontSize="14" fontWeight="700" fontStyle="italic">x</text>
          <text x="26" y="49" fill="var(--ink)" fontSize="13" fontWeight="700">+F₀</text>
          <text x="38" y="114" fill="var(--muted)" fontSize="12">0</text>
          <text x="24" y="179" fill="var(--ink)" fontSize="13" fontWeight="700">−F₀</text>

          {/* X ticks */}
          {[
            { x: 140, lbl: 'd' },
            { x: 225, lbl: '2d' },
            { x: 310, lbl: '3d' },
            { x: 395, lbl: '4d' },
          ].map((t) => (
            <g key={t.lbl}>
              <line x1={t.x} y1="105" x2={t.x} y2="115" stroke="var(--ink)" strokeWidth="1.8" />
              <text x={t.x} y="130" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700" fontStyle="italic">{t.lbl}</text>
            </g>
          ))}

          {/* F(x) curve */}
          <polyline
            points="55,110 140,45 225,45 310,110 395,175"
            fill="none"
            stroke="var(--teal)"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {[
            [55, 110],
            [140, 45],
            [225, 45],
            [310, 110],
            [395, 175],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="4.5" fill="var(--teal)" />
          ))}
        </svg>
      )

    case 'fx-graph-trapezoid-model':
      return (
        <svg viewBox="0 0 520 205" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Signed areas under the force position graph showing cancellation between 2d and 4d">
          {/* Shaded areas */}
          <polygon points="55,110 140,45 140,110" fill="var(--mint)" stroke="var(--teal)" strokeWidth="1.2" />
          <rect x="140" y="45" width="85" height="65" fill="var(--mint)" stroke="var(--teal)" strokeWidth="1.2" />
          <polygon points="225,110 225,45 310,110" fill="var(--green-soft)" stroke="var(--green)" strokeWidth="1.6" />
          <polygon points="310,110 395,110 395,175" fill="var(--coral-soft)" stroke="var(--coral)" strokeWidth="1.6" />

          {/* Axes */}
          <line x1="55" y1="110" x2="475" y2="110" stroke="var(--ink)" strokeWidth="2" />
          <line x1="55" y1="185" x2="55" y2="20" stroke="var(--ink)" strokeWidth="2" />
          <polyline points="55,110 140,45 225,45 310,110 395,175" fill="none" stroke="var(--ink)" strokeWidth="2.8" />

          {/* Area labels */}
          <text x="108" y="95" textAnchor="middle" fill="var(--teal)" fontSize="11.5" fontWeight="800">+½ F₀d</text>
          <text x="182" y="83" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="800">+F₀d</text>
          <text x="256" y="95" textAnchor="middle" fill="var(--green)" fontSize="11.5" fontWeight="800">+½ F₀d</text>
          <text x="364" y="138" textAnchor="middle" fill="var(--coral)" fontSize="11.5" fontWeight="800">−½ F₀d</text>

          {/* Peak badge */}
          <circle cx="310" cy="110" r="6" fill="var(--amber)" />
          <text x="310" y="34" textAnchor="middle" fill="var(--amber)" fontSize="12" fontWeight="800">Peak K = 2F₀d at x = 3d!</text>
          <line x1="310" y1="40" x2="310" y2="102" stroke="var(--amber)" strokeWidth="1.8" strokeDasharray="3 3" />

          {/* Cancel note */}
          <text x="310" y="196" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="700">
            Green (+½) and Coral (−½) cancel ⇒ K(4d) = K(2d) = 1.5 F₀d
          </text>
        </svg>
      )

    // ── Archetype 2 Twin: Braking Force F(x) ────────────────────────────────
    case 'fx-graph-twin':
      return (
        <svg viewBox="0 0 520 205" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Resistive force F(x) going linearly from 0 to minus F0 on 0 to L, then constant at minus F0 to 2L">
          <line x1="215" y1="40" x2="215" y2="178" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="375" y1="40" x2="375" y2="178" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="55" y1="150" x2="460" y2="150" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 3" />

          {/* Axes */}
          <line x1="55" y1="50" x2="480" y2="50" stroke="var(--ink)" strokeWidth="2.2" />
          <polygon points="482,50 474,45 474,55" fill="var(--ink)" />
          <line x1="55" y1="188" x2="55" y2="20" stroke="var(--ink)" strokeWidth="2.2" />
          <polygon points="55,18 50,26 60,26" fill="var(--ink)" />

          <text x="20" y="30" fill="var(--ink)" fontSize="14" fontWeight="700" fontStyle="italic">F(x)</text>
          <text x="488" y="54" fill="var(--ink)" fontSize="14" fontWeight="700" fontStyle="italic">x</text>
          <text x="36" y="54" fill="var(--muted)" fontSize="12">0</text>
          <text x="24" y="154" fill="var(--ink)" fontSize="13" fontWeight="700">−F₀</text>

          <line x1="215" y1="45" x2="215" y2="55" stroke="var(--ink)" strokeWidth="1.8" />
          <text x="215" y="38" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700" fontStyle="italic">L</text>
          <line x1="375" y1="45" x2="375" y2="55" stroke="var(--ink)" strokeWidth="1.8" />
          <text x="375" y="38" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700" fontStyle="italic">2L</text>
          <text x="375" y="23" textAnchor="middle" fill="var(--coral)" fontSize="11.5" fontWeight="700">(Stops here: v = 0)</text>

          {/* Curve */}
          <polyline points="55,50 215,150 445,150" fill="none" stroke="var(--coral)" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="55" cy="50" r="4.5" fill="var(--coral)" />
          <circle cx="215" cy="150" r="4.5" fill="var(--coral)" />
          <circle cx="375" cy="150" r="4.5" fill="var(--coral)" />
        </svg>
      )

    case 'fx-graph-twin-model':
      return (
        <svg viewBox="0 0 520 195" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Braking area split into three equal triangles">
          {/* Shaded regions */}
          <polygon points="55,48 215,48 215,148" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1.5" />
          <rect x="215" y="48" width="160" height="100" fill="var(--coral-soft)" stroke="var(--coral)" strokeWidth="1.5" />
          <line x1="215" y1="48" x2="375" y2="148" stroke="var(--coral)" strokeWidth="1.2" strokeDasharray="4 3" />

          <line x1="55" y1="48" x2="465" y2="48" stroke="var(--ink)" strokeWidth="2" />
          <line x1="55" y1="175" x2="55" y2="22" stroke="var(--ink)" strokeWidth="2" />
          <polyline points="55,48 215,148 375,148" fill="none" stroke="var(--ink)" strokeWidth="2.8" />

          <text x="165" y="88" textAnchor="middle" fill="var(--amber)" fontSize="12" fontWeight="800">−½ F₀L (⅓ of total)</text>
          <text x="295" y="102" textAnchor="middle" fill="var(--coral)" fontSize="12" fontWeight="800">−F₀L (⅔ of total)</text>
          <text x="215" y="34" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">At x = L: ⅔ K₀ remains → v = √(⅔) v₀</text>
          <text x="375" y="168" textAnchor="middle" fill="var(--muted)" fontSize="11.5">Total W = −(3/2) F₀L = −K₀</text>
        </svg>
      )

    // ── Archetype 3 Main: Spring + Frictionless Ramp (2 Trials) ─────────────
    case 'spring-ramp-two-trials':
      return (
        <svg viewBox="0 0 520 205" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Trial 1 versus Trial 2 spring launcher onto frictionless ramps">
          {/* Trial 1 (left) */}
          <rect x="8" y="8" width="244" height="188" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="22" y="30" fill="var(--teal)" fontSize="12" fontWeight="800">TRIAL 1 · x₀ , θ₁</text>
          <line x1="22" y1="168" x2="236" y2="168" stroke="var(--ink)" strokeWidth="2" />
          <line x1="22" y1="130" x2="22" y2="168" stroke="var(--ink)" strokeWidth="3" />
          {/* Spring */}
          <polyline points="22,155 32,147 40,163 48,147 56,163 64,155" fill="none" stroke="var(--teal)" strokeWidth="2.2" />
          <rect x="64" y="142" width="26" height="26" rx="3" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2" />
          <text x="77" y="159" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">m</text>
          {/* Shallow ramp */}
          <polygon points="118,168 232,168 232,112" fill="none" stroke="var(--ink)" strokeWidth="2" />
          <text x="176" y="160" fill="var(--ink)" fontSize="11.5" fontStyle="italic">θ₁</text>
          <text x="166" y="130" fill="var(--teal)" fontSize="11.5" fontWeight="700">D₁</text>
          <text x="238" y="144" fill="var(--violet)" fontSize="11.5" fontWeight="700">h₁</text>
          <text x="52" y="185" textAnchor="middle" fill="var(--muted)" fontSize="11">Compressed x₀</text>

          {/* Trial 2 (right) */}
          <rect x="268" y="8" width="244" height="188" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="282" y="30" fill="var(--violet)" fontSize="12" fontWeight="800">TRIAL 2 · 2x₀ , sin θ₂ = 2 sin θ₁</text>
          <line x1="282" y1="168" x2="496" y2="168" stroke="var(--ink)" strokeWidth="2" />
          <line x1="282" y1="130" x2="282" y2="168" stroke="var(--ink)" strokeWidth="3" />
          {/* More compressed spring */}
          <polyline points="282,155 289,146 295,164 301,146 307,164 313,155" fill="none" stroke="var(--violet)" strokeWidth="2.4" />
          <rect x="313" y="142" width="26" height="26" rx="3" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2" />
          <text x="326" y="159" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">m</text>
          {/* Steeper ramp */}
          <polygon points="374,168 482,168 482,56" fill="none" stroke="var(--ink)" strokeWidth="2" />
          <text x="415" y="160" fill="var(--ink)" fontSize="11.5" fontStyle="italic">θ₂</text>
          <text x="418" y="106" fill="var(--teal)" fontSize="11.5" fontWeight="700">D₂ = ?</text>
          <text x="488" y="114" fill="var(--violet)" fontSize="11.5" fontWeight="700">h₂=?</text>
          <text x="312" y="185" textAnchor="middle" fill="var(--violet)" fontSize="11" fontWeight="700">Compressed 2x₀</text>
        </svg>
      )

    case 'spring-ramp-two-trials-model':
      return (
        <svg viewBox="0 0 520 185" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Energy scaling bar chart showing 4x spring energy giving 4x height and 2x ramp distance">
          {/* Bar chart comparison */}
          <rect x="20" y="16" width="225" height="152" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="34" y="38" fill="var(--teal)" fontSize="11.5" fontWeight="800">STEP 1: ENERGY SETS h (NO θ)</text>
          <rect x="52" y="116" width="38" height="28" rx="4" fill="var(--teal)" />
          <text x="71" y="158" textAnchor="middle" fill="var(--muted)" fontSize="11">Trial 1</text>
          <text x="71" y="110" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700">1× U_s</text>

          <rect x="140" y="54" width="38" height="90" rx="4" fill="var(--violet)" />
          <text x="159" y="158" textAnchor="middle" fill="var(--muted)" fontSize="11">Trial 2 (2x₀)</text>
          <text x="159" y="48" textAnchor="middle" fill="var(--violet)" fontSize="11.5" fontWeight="800">4× U_s → h₂ = 4h₁</text>

          {/* Geometry */}
          <rect x="265" y="16" width="235" height="152" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="280" y="38" fill="var(--violet)" fontSize="11.5" fontWeight="800">STEP 2: GEOMETRY SETS D</text>
          <text x="382" y="78" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="800">D = h / sin θ</text>
          <text x="382" y="108" textAnchor="middle" fill="var(--teal)" fontSize="13.5" fontWeight="700">D₂ = (4 h₁) / (2 sin θ₁)</text>
          <rect x="322" y="122" width="120" height="32" rx="9" fill="var(--mint)" stroke="var(--teal)" strokeWidth="1.5" />
          <text x="382" y="143" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="800">D₂ = 2 D₁</text>
        </svg>
      )

    // ── Archetype 3 Twin: Rough Ramps Shallow vs Steep ──────────────────────
    case 'spring-rough-ramp':
      return (
        <svg viewBox="0 0 520 198" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Shallow rough ramp A versus steep rough ramp B launched with the same spring compression">
          {/* Ramp A shallow */}
          <rect x="10" y="10" width="242" height="178" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="24" y="32" fill="var(--amber)" fontSize="12" fontWeight="800">RAMP A · SHALLOW (θ_A), μ_k</text>
          <line x1="24" y1="162" x2="236" y2="162" stroke="var(--ink)" strokeWidth="2" />
          <polygon points="74,162 232,162 232,110" fill="none" stroke="var(--coral)" strokeWidth="2.4" />
          <rect x="44" y="142" width="22" height="20" rx="3" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="1.8" />
          <text x="155" y="128" fill="var(--coral)" fontSize="11.5" fontWeight="700">Long rough slide</text>
          <text x="116" y="155" fill="var(--ink)" fontSize="11.5" fontStyle="italic">θ_A</text>

          {/* Ramp B steep */}
          <rect x="268" y="10" width="242" height="178" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="282" y="32" fill="var(--teal)" fontSize="12" fontWeight="800">RAMP B · STEEP (θ_B &gt; θ_A), μ_k</text>
          <line x1="282" y1="162" x2="494" y2="162" stroke="var(--ink)" strokeWidth="2" />
          <polygon points="368,162 478,162 478,60" fill="none" stroke="var(--coral)" strokeWidth="2.4" />
          <rect x="336" y="142" width="22" height="20" rx="3" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="1.8" />
          <text x="394" y="96" fill="var(--teal)" fontSize="11.5" fontWeight="700">Short steep slide</text>
          <text x="394" y="155" fill="var(--ink)" fontSize="11.5" fontStyle="italic">θ_B</text>
          <text x="260" y="182" textAnchor="middle" fill="var(--muted)" fontSize="11">Same spring compression x₀ &amp; same μ_k</text>
        </svg>
      )

    case 'spring-rough-ramp-model':
      return (
        <svg viewBox="0 0 520 185" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Comparison of thermal energy lost on shallow versus steep rough ramp">
          <rect x="16" y="14" width="488" height="158" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="260" y="40" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">
            E_th = f_k · D = (μ_k mg cos θ) · (h / sin θ) = μ_k mg h / tan θ
          </text>
          {/* Two comparison cards */}
          <rect x="32" y="56" width="212" height="100" rx="10" fill="var(--coral-soft)" stroke="var(--coral)" strokeWidth="1.4" />
          <text x="138" y="78" textAnchor="middle" fill="var(--coral)" fontSize="12" fontWeight="800">SHALLOW RAMP A (Small θ)</text>
          <text x="138" y="100" textAnchor="middle" fill="var(--ink)" fontSize="11.5">• Larger N = mg cos θ → larger f_k</text>
          <text x="138" y="118" textAnchor="middle" fill="var(--ink)" fontSize="11.5">• Longer distance D per meter of h</text>
          <text x="138" y="140" textAnchor="middle" fill="var(--coral)" fontSize="12" fontWeight="800">More heat lost → LOWER h_A</text>

          <rect x="276" y="56" width="212" height="100" rx="10" fill="var(--mint)" stroke="var(--teal)" strokeWidth="1.4" />
          <text x="382" y="78" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="800">STEEP RAMP B (Large θ)</text>
          <text x="382" y="100" textAnchor="middle" fill="var(--ink)" fontSize="11.5">• Smaller N = mg cos θ → smaller f_k</text>
          <text x="382" y="118" textAnchor="middle" fill="var(--ink)" fontSize="11.5">• Shorter distance D per meter of h</text>
          <text x="382" y="140" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="800">Less heat lost → HIGHER h_B!</text>
        </svg>
      )

    // ── Archetype 4 Main: Two Winches, Same Height H, Same Time T ───────────
    case 'two-winches-incline':
      return (
        <svg viewBox="0 0 520 198" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Two motors pulling identical carts up ramps of length L and 2L to the same height H in the same time T">
          {/* Ramp 1 */}
          <line x1="20" y1="168" x2="215" y2="168" stroke="var(--ink)" strokeWidth="2" />
          <polygon points="48,168 188,168 188,68" fill="var(--card2)" stroke="var(--ink)" strokeWidth="2" />
          <circle cx="188" cy="60" r="11" fill="var(--mint)" stroke="var(--teal)" strokeWidth="2" />
          <text x="188" y="64" textAnchor="middle" fill="var(--teal)" fontSize="10" fontWeight="800">M1</text>
          <text x="108" y="108" fill="var(--teal)" fontSize="12.5" fontWeight="800">L</text>
          <text x="200" y="122" fill="var(--ink)" fontSize="12.5" fontWeight="700" fontStyle="italic">H</text>
          <text x="115" y="186" textAnchor="middle" fill="var(--muted)" fontSize="11.5" fontWeight="700">Ramp 1 · Time = T</text>

          {/* Ramp 2 (2L, same H) */}
          <line x1="245" y1="168" x2="500" y2="168" stroke="var(--ink)" strokeWidth="2" />
          <polygon points="260,168 475,168 475,68" fill="var(--card2)" stroke="var(--ink)" strokeWidth="2" />
          <circle cx="475" cy="60" r="11" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2" />
          <text x="475" y="64" textAnchor="middle" fill="var(--violet)" fontSize="10" fontWeight="800">M2</text>
          <text x="355" y="106" fill="var(--violet)" fontSize="12.5" fontWeight="800">2L</text>
          <text x="488" y="122" fill="var(--ink)" fontSize="12.5" fontWeight="700" fontStyle="italic">H</text>
          <text x="370" y="186" textAnchor="middle" fill="var(--muted)" fontSize="11.5" fontWeight="700">Ramp 2 · Time = T (gentler)</text>
        </svg>
      )

    case 'two-winches-incline-model':
      return (
        <svg viewBox="0 0 520 175" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Power comparison showing half force times double speed equals same power">
          <rect x="16" y="12" width="232" height="150" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="132" y="36" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="800">CHECK 1: ENERGY / TIME</text>
          <text x="132" y="72" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="700">W₁ = mgH,  W₂ = mgH</text>
          <text x="132" y="100" textAnchor="middle" fill="var(--muted)" fontSize="12">Same rise H, same time T</text>
          <text x="132" y="136" textAnchor="middle" fill="var(--teal)" fontSize="14" fontWeight="800">P₂ = mgH / T = P₁</text>

          <rect x="272" y="12" width="232" height="150" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="388" y="36" textAnchor="middle" fill="var(--violet)" fontSize="12" fontWeight="800">CHECK 2: P = F · v</text>
          <text x="388" y="68" textAnchor="middle" fill="var(--ink)" fontSize="12.5" fontWeight="700">F₂ = mg(H/2L) = ½ F₁</text>
          <text x="388" y="94" textAnchor="middle" fill="var(--ink)" fontSize="12.5" fontWeight="700">v₂ = 2L / T = 2 v₁</text>
          <text x="388" y="136" textAnchor="middle" fill="var(--violet)" fontSize="13.5" fontWeight="800">P₂ = (½ F₁)(2 v₁) = P₁</text>
        </svg>
      )

    // ── Archetype 4 Twin: Constant Power Car ────────────────────────────────
    case 'constant-power-car':
      return (
        <svg viewBox="0 0 520 175" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Car moving at speed v1 then speed 2v1 under constant motor power P0">
          <line x1="25" y1="138" x2="495" y2="138" stroke="var(--ink)" strokeWidth="2.5" />
          {/* Car at v1 */}
          <rect x="65" y="96" width="84" height="30" rx="8" fill="var(--mint)" stroke="var(--teal)" strokeWidth="2.2" />
          <circle cx="84" cy="129" r="9" fill="var(--ink)" />
          <circle cx="130" cy="129" r="9" fill="var(--ink)" />
          <text x="107" y="116" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">m</text>
          <line x1="154" y1="111" x2="196" y2="111" stroke="var(--teal)" strokeWidth="2.6" />
          <polygon points="198,111 190,106 190,116" fill="var(--teal)" />
          <text x="176" y="100" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="800">v₁</text>
          <text x="107" y="78" textAnchor="middle" fill="var(--muted)" fontSize="11.5" fontWeight="700">Power = P₀,  a = a₁</text>

          {/* Car at 2v1 */}
          <rect x="285" y="96" width="84" height="30" rx="8" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2.2" />
          <circle cx="304" cy="129" r="9" fill="var(--ink)" />
          <circle cx="350" cy="129" r="9" fill="var(--ink)" />
          <text x="327" y="116" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">m</text>
          <line x1="374" y1="111" x2="458" y2="111" stroke="var(--violet)" strokeWidth="2.6" />
          <polygon points="460,111 452,106 452,116" fill="var(--violet)" />
          <text x="418" y="100" textAnchor="middle" fill="var(--violet)" fontSize="12" fontWeight="800">2 v₁</text>
          <text x="327" y="78" textAnchor="middle" fill="var(--violet)" fontSize="11.5" fontWeight="700">Same Power = P₀,  a₂ = ?</text>
        </svg>
      )

    case 'constant-power-car-model':
      return (
        <svg viewBox="0 0 520 165" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Constant power box showing force halving when velocity doubles">
          <rect x="20" y="14" width="480" height="138" rx="14" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="260" y="42" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="800">
            P₀ = F_net · v = (m · a) · v  ⇒  a = P₀ / (m v)
          </text>
          <rect x="44" y="64" width="185" height="68" rx="10" fill="var(--mint)" stroke="var(--teal)" strokeWidth="1.5" />
          <text x="136" y="88" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="800">AT SPEED v₁</text>
          <text x="136" y="112" textAnchor="middle" fill="var(--ink)" fontSize="12.5" fontWeight="700">F₁ = P₀ / v₁   →   a₁</text>

          <text x="260" y="103" textAnchor="middle" fill="var(--muted)" fontSize="18" fontWeight="800">→</text>

          <rect x="291" y="64" width="185" height="68" rx="10" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="1.5" />
          <text x="383" y="88" textAnchor="middle" fill="var(--violet)" fontSize="12" fontWeight="800">AT SPEED 2v₁</text>
          <text x="383" y="112" textAnchor="middle" fill="var(--ink)" fontSize="12.5" fontWeight="700">F₂ = ½ F₁   →   a₂ = ½ a₁</text>
        </svg>
      )

    // ── Archetype 5 Main: Curved Ramp + Rough Patch L + Spring k ────────────
    case 'curved-track-block-spring':
      return (
        <svg viewBox="0 0 520 205" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Curved frictionless ramp leading to flat track with rough patch of length L and a horizontal spring of constant k against a wall">
          {/* Curved ramp + flat track */}
          <path d="M 48 45 Q 68 160 155 160 L 478 160" fill="none" stroke="var(--ink)" strokeWidth="2.8" />
          {/* Right wall */}
          <line x1="478" y1="100" x2="478" y2="164" stroke="var(--ink)" strokeWidth="3.5" />

          {/* Height H marker */}
          <line x1="30" y1="45" x2="30" y2="160" stroke="var(--teal)" strokeWidth="1.8" strokeDasharray="4 3" />
          <line x1="24" y1="45" x2="36" y2="45" stroke="var(--teal)" strokeWidth="1.8" />
          <line x1="24" y1="160" x2="36" y2="160" stroke="var(--teal)" strokeWidth="1.8" />
          <text x="14" y="106" fill="var(--teal)" fontSize="14" fontWeight="700" fontStyle="italic">H</text>

          {/* Puck at top */}
          <rect x="44" y="29" width="24" height="18" rx="4" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="2" />
          <text x="56" y="42" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="700" fontStyle="italic">m</text>
          <text x="108" y="42" fill="var(--muted)" fontSize="11.5" fontWeight="700">v₀ = 0</text>
          <text x="98" y="104" fill="var(--teal)" fontSize="11" fontWeight="700">Frictionless</text>

          {/* Rough patch of length L */}
          <rect x="195" y="156" width="120" height="8" rx="2" fill="var(--coral-soft)" stroke="var(--coral)" strokeWidth="1.6" />
          <line x1="195" y1="180" x2="315" y2="180" stroke="var(--coral)" strokeWidth="1.8" />
          <line x1="195" y1="175" x2="195" y2="185" stroke="var(--coral)" strokeWidth="1.8" />
          <line x1="315" y1="175" x2="315" y2="185" stroke="var(--coral)" strokeWidth="1.8" />
          <text x="255" y="196" textAnchor="middle" fill="var(--coral)" fontSize="12" fontWeight="800">Rough patch: L, μ_k</text>

          {/* Frictionless gap */}
          <text x="355" y="180" textAnchor="middle" fill="var(--muted)" fontSize="10.5">smooth</text>

          {/* Spring k */}
          <polyline
            points="405,146 414,136 423,156 432,136 441,156 450,136 459,156 468,146 478,146"
            fill="none"
            stroke="var(--teal)"
            strokeWidth="2.4"
          />
          <line x1="405" y1="133" x2="405" y2="158" stroke="var(--teal)" strokeWidth="2.4" />
          <text x="440" y="122" textAnchor="middle" fill="var(--teal)" fontSize="12.5" fontWeight="800">Spring k</text>
        </svg>
      )

    case 'curved-track-block-spring-model':
      return (
        <svg viewBox="0 0 520 185" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Energy ledger across top of ramp, rough patch pass 1, spring compression, rough patch pass 2, and return height">
          <rect x="10" y="14" width="112" height="72" rx="10" fill="var(--mint)" stroke="var(--teal)" strokeWidth="1.5" />
          <text x="66" y="38" textAnchor="middle" fill="var(--teal)" fontSize="10.5" fontWeight="800">1. START</text>
          <text x="66" y="58" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">E = mgH</text>
          <text x="66" y="75" textAnchor="middle" fill="var(--muted)" fontSize="10">(∝ m)</text>

          <text x="134" y="54" textAnchor="middle" fill="var(--coral)" fontSize="11" fontWeight="800">−μmgL</text>

          <rect x="158" y="14" width="128" height="72" rx="10" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="1.5" />
          <text x="222" y="38" textAnchor="middle" fill="var(--violet)" fontSize="10.5" fontWeight="800">2. MAX SPRING</text>
          <text x="222" y="58" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">½kx² = mg(H−μL)</text>
          <text x="222" y="75" textAnchor="middle" fill="var(--violet)" fontSize="10" fontWeight="700">k has NO m!</text>

          <text x="309" y="54" textAnchor="middle" fill="var(--coral)" fontSize="11" fontWeight="800">−μmgL</text>

          <rect x="334" y="14" width="174" height="72" rx="10" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1.5" />
          <text x="421" y="38" textAnchor="middle" fill="var(--amber)" fontSize="10.5" fontWeight="800">3. RETURN (2ND PASS!)</text>
          <text x="421" y="58" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">mgH_ret = mgH − 2μmgL</text>
          <text x="421" y="75" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontWeight="700">If H = 3μL → H_ret = μL</text>

          <rect x="10" y="104" width="498" height="62" rx="12" fill="var(--card2)" stroke="var(--line)" strokeWidth="1.3" />
          <text x="259" y="128" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="800">
            Part (b) Trap Check: m → 2m doubles mg(H − μ_k L) while k stays fixed!
          </text>
          <text x="259" y="150" textAnchor="middle" fill="var(--muted)" fontSize="11.5">
            Therefore ½k x_max² doubles ⇒ x_max INCREASES by √2.
          </text>
        </svg>
      )

    // ── Archetype 5 Twin: Gravity-to-Friction vs Spring-to-Friction ─────────
    case 'curved-track-stop-patch':
      return (
        <svg viewBox="0 0 520 205" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Case 1 ramp launch onto rough floor versus Case 2 spring launch on rough floor">
          {/* Case 1 (top) */}
          <text x="16" y="22" fill="var(--teal)" fontSize="11.5" fontWeight="800">CASE 1 · GRAVITY LAUNCH (HEIGHT H) → ROUGH FLOOR (μ_k)</text>
          <path d="M 38 34 Q 52 90 112 90 L 495 90" fill="none" stroke="var(--ink)" strokeWidth="2.2" />
          <rect x="36" y="22" width="18" height="14" rx="3" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="1.8" />
          <rect x="128" y="87" width="350" height="6" rx="2" fill="var(--coral-soft)" stroke="var(--coral)" strokeWidth="1.2" />
          <text x="295" y="79" textAnchor="middle" fill="var(--coral)" fontSize="11.5" fontWeight="700">Stops after distance D₁ (rough floor μ_k)</text>

          {/* Case 2 (bottom) */}
          <text x="16" y="126" fill="var(--violet)" fontSize="11.5" fontWeight="800">CASE 2 · SPRING LAUNCH (x₀, k) → ROUGH FLOOR (μ_k)</text>
          <line x1="36" y1="184" x2="495" y2="184" stroke="var(--ink)" strokeWidth="2.2" />
          <line x1="36" y1="148" x2="36" y2="184" stroke="var(--ink)" strokeWidth="3" />
          <polyline points="36,170 46,162 56,178 66,162 76,178 86,170" fill="none" stroke="var(--teal)" strokeWidth="2.2" />
          <rect x="86" y="158" width="22" height="24" rx="3" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="1.8" />
          <rect x="128" y="181" width="350" height="6" rx="2" fill="var(--coral-soft)" stroke="var(--coral)" strokeWidth="1.2" />
          <text x="295" y="172" textAnchor="middle" fill="var(--coral)" fontSize="11.5" fontWeight="700">Stops after distance D_s (same rough floor μ_k)</text>
        </svg>
      )

    case 'curved-track-stop-patch-model':
      return (
        <svg viewBox="0 0 520 175" className={`mx-auto w-full ${maxHeightClass}`} role="img" aria-label="Comparing mass cancellation in Case 1 versus non-cancellation in Case 2">
          <rect x="14" y="14" width="236" height="148" rx="14" fill="var(--mint)" stroke="var(--teal)" strokeWidth="1.5" />
          <text x="132" y="38" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="800">CASE 1: GRAVITY vs FRICTION</text>
          <text x="132" y="72" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">m g H = μ_k m g D</text>
          <text x="132" y="100" textAnchor="middle" fill="var(--teal)" fontSize="12" fontWeight="700">m appears on BOTH sides → cancels!</text>
          <text x="132" y="136" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="800">D₂ = D₁ (Same!)</text>

          <rect x="270" y="14" width="236" height="148" rx="14" fill="var(--violet-soft)" stroke="var(--violet)" strokeWidth="1.5" />
          <text x="388" y="38" textAnchor="middle" fill="var(--violet)" fontSize="12" fontWeight="800">CASE 2: SPRING vs FRICTION</text>
          <text x="388" y="72" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="800">½ k x₀² = μ_k m g D</text>
          <text x="388" y="100" textAnchor="middle" fill="var(--violet)" fontSize="12" fontWeight="700">m ONLY on friction side → D ∝ 1/m</text>
          <text x="388" y="136" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="800">D′ = ½ D_s (Halved!)</text>
        </svg>
      )
  }
}
