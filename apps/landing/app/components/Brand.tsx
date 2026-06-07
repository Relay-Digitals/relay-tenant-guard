/* Relay Tenant Guard — RelayMark logo + Wordmark (ported from ui.jsx). */

export function RelayMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden>
      <circle cx="18" cy="18" r="18" fill="var(--ink)" />
      <path
        d="M18 8.5a9.5 9.5 0 1 0 9.5 9.5"
        stroke="var(--orange)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M18 13.5a4.5 4.5 0 1 0 4.5 4.5"
        stroke="var(--orange)"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      <circle cx="18" cy="18" r="2.3" fill="var(--orange)" />
    </svg>
  )
}

interface BrandProps {
  /** Brand mark size (px). */
  mark?: number
  /** "Relay" wordmark font size (px). */
  name?: number
  /** "Tenant Guard" serif tag font size (px). */
  tag?: number
  /** Render light text for dark backgrounds. */
  onDark?: boolean
}

/** Logo mark + "Relay" (sans) + italic serif "Tenant Guard". */
export function Brand({ mark = 32, name = 18, tag = 14.5, onDark = false }: BrandProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <RelayMark size={mark} />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span
          style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 700,
            fontSize: name,
            letterSpacing: '-0.02em',
            color: onDark ? '#fff' : 'var(--ink)',
          }}
        >
          Relay
        </span>
        <span
          style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: tag,
            color: 'var(--orange)',
          }}
        >
          Tenant Guard
        </span>
      </div>
    </div>
  )
}

/** Alias matching the prototype `Wordmark` export. */
export function Wordmark({ light = false }: { light?: boolean }) {
  return <Brand onDark={light} />
}
