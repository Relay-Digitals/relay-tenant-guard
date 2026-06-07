/** RelayMark + Wordmark, ported from ui.jsx. */

export function RelayMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <circle cx="18" cy="18" r="18" fill="var(--ink)" />
      <path d="M18 8.5a9.5 9.5 0 1 0 9.5 9.5" stroke="var(--orange)" strokeWidth="3" strokeLinecap="round" fill="none" />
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

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <RelayMark size={32} />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span
          style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: '-0.02em',
            color: light ? '#fff' : 'var(--ink)',
          }}
        >
          Relay
        </span>
        <span
          style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 14.5,
            color: 'var(--orange)',
          }}
        >
          Tenant Guard
        </span>
      </div>
    </div>
  )
}
