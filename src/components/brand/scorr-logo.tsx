/**
 * Orbit S brand mark: navy/violet rounded tile, teal-to-violet S
 * trajectory, gold score dot. Chosen by Sankar 2027-01-01.
 * Wordmark inherits currentColor so it works on light and dark.
 */
export function ScorrIcon({
  size = 36,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      role="img"
      aria-label="Scorr"
      className={className}
      style={{ flexShrink: 0, borderRadius: '22%' }}
    >
      <defs>
        <linearGradient id="scorr-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a1230" />
          <stop offset="1" stopColor="#322a7a" />
        </linearGradient>
        <linearGradient id="scorr-s" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2de6be" />
          <stop offset="1" stopColor="#966eff" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#scorr-bg)" />
      <ellipse
        cx="256"
        cy="256"
        rx="190"
        ry="118"
        fill="none"
        stroke="#78dcff"
        strokeOpacity=".45"
        strokeWidth="10"
        transform="rotate(-18 256 256)"
      />
      <path
        d="M330 150 C300 105 205 105 190 165 C178 215 245 235 285 255 C335 280 345 320 315 360 C285 400 185 395 165 345"
        fill="none"
        stroke="url(#scorr-s)"
        strokeWidth="58"
        strokeLinecap="round"
      />
      <circle cx="338" cy="138" r="30" fill="#ffd166" />
      <circle cx="338" cy="138" r="12" fill="#fff" />
    </svg>
  )
}

export function ScorrLogo({
  size = 36,
  wordmarkClassName = 'text-[1.35rem] font-black tracking-tight',
}: {
  size?: number
  wordmarkClassName?: string
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <ScorrIcon size={size} />
      <span className={wordmarkClassName}>Scorr</span>
    </span>
  )
}
