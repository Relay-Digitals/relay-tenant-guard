/* Relay Tenant Guard — shared status primitives (ported from ui.jsx). */
import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Icon, type IconName } from './icons'

type Status = 'online' | 'degraded' | 'offline' | 'maintenance'
type Integrity = 'ok' | 'mismatch' | 'clone'

export const STATUS_META: Record<Status, { label: string; c: string; bg: string; dot: string }> = {
  online: { label: 'Online', c: 'var(--ok)', bg: 'var(--ok-bg)', dot: 'var(--ok)' },
  degraded: { label: 'Degraded', c: 'var(--warn)', bg: 'var(--warn-bg)', dot: 'var(--warn)' },
  offline: { label: 'Offline', c: 'var(--crit)', bg: 'var(--crit-bg)', dot: 'var(--crit)' },
  maintenance: { label: 'Maintenance', c: 'var(--maint)', bg: 'var(--maint-bg)', dot: 'var(--maint)' },
}

const INTEG_META: Record<Integrity, { label: string; c: string; bg: string; icon: IconName }> = {
  ok: { label: 'Verified', c: 'var(--ok)', bg: 'var(--ok-bg)', icon: 'shield' },
  mismatch: { label: 'Mismatch', c: 'var(--warn)', bg: 'var(--warn-bg)', icon: 'triangle' },
  clone: { label: 'Clone!', c: 'var(--crit)', bg: 'var(--crit-bg)', icon: 'octagon' },
}

export function StatusDot({ status, size = 8, pulse = false }: { status: Status; size?: number; pulse?: boolean }) {
  const m = STATUS_META[status] ?? STATUS_META.online
  return (
    <span style={{ position: 'relative', display: 'inline-flex', width: size, height: size }}>
      {pulse && status === 'online' && (
        <span
          style={{
            position: 'absolute',
            inset: -3,
            borderRadius: '50%',
            background: m.dot,
            opacity: 0.28,
            animation: 'rtgPulse 2s ease-out infinite',
          }}
        />
      )}
      <span
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: m.dot,
          boxShadow:
            status === 'offline' ? 'none' : `0 0 0 2px color-mix(in oklab, ${m.dot} 22%, transparent)`,
        }}
      />
    </span>
  )
}

export function Pill({
  c,
  bg,
  children,
  icon,
  size = 'md',
}: {
  c: string
  bg: string
  children: ReactNode
  icon?: IconName
  size?: 'sm' | 'md'
}) {
  const pad = size === 'sm' ? '2px 8px' : '3px 10px'
  const fs = size === 'sm' ? 11 : 12
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: pad,
        borderRadius: 999,
        background: bg,
        color: c,
        fontSize: fs,
        fontWeight: 600,
        fontFamily: 'var(--f-sans)',
        lineHeight: 1.3,
        whiteSpace: 'nowrap',
      }}
    >
      {icon && <Icon name={icon} size={fs} stroke={2.4} />}
      {children}
    </span>
  )
}

export function StatusBadge({ status, dot = true, size }: { status: Status; dot?: boolean; size?: 'sm' | 'md' }) {
  const m = STATUS_META[status] ?? STATUS_META.online
  return (
    <Pill c={m.c} bg={m.bg} size={size}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: '50%', background: m.dot }} />}
      {m.label}
    </Pill>
  )
}

export function IntegrityBadge({ integrity, size }: { integrity: Integrity; size?: 'sm' | 'md' }) {
  const m = INTEG_META[integrity]
  return (
    <Pill c={m.c} bg={m.bg} icon={m.icon} size={size}>
      {m.label}
    </Pill>
  )
}

export function Sparkline({
  data,
  w = 120,
  h = 32,
  color = 'var(--brand)',
  fill = true,
  strokeW = 1.6,
}: {
  data: number[]
  w?: number
  h?: number
  color?: string
  fill?: boolean
  strokeW?: number
}) {
  if (!data.length) return null
  const max = Math.max(...data)
  const min = Math.min(...data)
  const rng = max - min || 1
  const step = w / (data.length - 1)
  const pts = data.map((v, i) => [i * step, h - 4 - ((v - min) / rng) * (h - 8)] as const)
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  const area = `${line} L${w} ${h} L0 ${h} Z`
  const gid = `sg${Math.round((data[0] ?? 0) * 1000 + data.length)}`
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }} aria-hidden>
      {fill && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.22" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      {fill && <path d={area} fill={`url(#${gid})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth={strokeW} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

type BtnVariant = 'primary' | 'default' | 'ghost' | 'dark'

/** Pill button used in the landing nav + hero (ported from web-core.jsx Btn). */
export function Btn({
  children,
  onClick,
  variant = 'default',
  icon,
  size = 'md',
  style,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: BtnVariant
  icon?: IconName
  size?: 'sm' | 'md'
  style?: CSSProperties
  type?: 'button' | 'submit'
}) {
  const [h, setH] = useState(false)
  const sizes = { sm: { p: '6px 13px', fs: 12.5, h: 31 }, md: { p: '9px 17px', fs: 13.5, h: 40 } }[size]
  const V: Record<BtnVariant, { bg: string; c: string; bd: string }> = {
    primary: { bg: h ? '#000' : 'var(--ink)', c: '#fff', bd: 'transparent' },
    default: { bg: h ? 'var(--surface-2)' : 'var(--surface)', c: 'var(--ink)', bd: 'var(--ink)' },
    ghost: { bg: h ? 'var(--surface-2)' : 'transparent', c: 'var(--ink-2)', bd: 'transparent' },
    dark: { bg: h ? '#000' : 'var(--navy-2)', c: '#fff', bd: 'rgba(255,255,255,.12)' },
  }
  const v = V[variant]
  return (
    <button
      type={type}
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: sizes.p,
        height: sizes.h,
        borderRadius: 999,
        border: `1px solid ${v.bd}`,
        background: v.bg,
        color: v.c,
        cursor: 'pointer',
        fontSize: sizes.fs,
        fontWeight: 600,
        fontFamily: 'var(--f-sans)',
        whiteSpace: 'nowrap',
        transition: 'all .12s',
        ...style,
      }}
    >
      {icon && <Icon name={icon} size={sizes.fs + 2} />}
      {children}
    </button>
  )
}
