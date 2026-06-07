/** Drawer sub-parts: DSec, KV, FpRow. Ported from web-app.jsx. */
import type { CSSProperties, ReactNode } from 'react'
import { Icon } from '../Icon'
import { Mono } from '../primitives'

export function DSec({
  icon,
  title,
  children,
  accent = 'var(--ink-2)',
  action,
}: {
  icon: string
  title: string
  children: ReactNode
  accent?: string
  action?: ReactNode
}) {
  return (
    <div style={{ padding: '18px 22px', borderTop: '1px solid var(--line-2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <Icon name={icon} size={16} style={{ color: accent }} />
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '.06em',
            textTransform: 'uppercase',
            color: 'var(--ink-2)',
            flex: 1,
          }}
        >
          {title}
        </span>
        {action}
      </div>
      {children}
    </div>
  )
}

export function KV({ k, v, mono, c }: { k: string; v: ReactNode; mono?: boolean; c?: string | null }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '5px 0', fontSize: 12.5 }}>
      <span style={{ color: 'var(--ink-3)' }}>{k}</span>
      <span
        style={{
          color: c || 'var(--ink)',
          fontWeight: 600,
          fontFamily: mono ? 'var(--f-mono)' : 'var(--f-sans)',
          textAlign: 'right',
        }}
      >
        {v}
      </span>
    </div>
  )
}

export function FpRow({ label, reg, cur }: { label: string; reg: string; cur: string }) {
  const mis = reg !== cur
  const monoStyle: CSSProperties = { fontSize: 11, display: 'block' }
  return (
    <div
      style={{
        padding: '9px 11px',
        borderRadius: 9,
        background: mis ? 'var(--crit-bg)' : 'var(--surface-2)',
        marginBottom: 6,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink-2)' }}>{label}</span>
        {mis ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 700, color: 'var(--crit)' }}>
            <Icon name="x" size={12} stroke={3} />
            MISMATCH
          </span>
        ) : (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 700, color: 'var(--ok)' }}>
            <Icon name="check" size={12} stroke={3} />
            MATCH
          </span>
        )}
      </div>
      <Mono style={{ ...monoStyle, color: 'var(--ink-3)' }}>terdaftar: {reg}</Mono>
      {mis && <Mono style={{ ...monoStyle, color: 'var(--crit)' }}>aktual: {cur}</Mono>}
    </div>
  )
}
