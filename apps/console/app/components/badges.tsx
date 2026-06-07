/** StatusDot, Pill, StatusBadge, SubBadge, IntegrityBadge, Sparkline, Meter, Avatar. */
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import { INTEG_META, STATUS_META, SUB_META } from './meta'
import type { Integrity, Status, SubState } from '~/data/types'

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
          boxShadow: status === 'offline' ? 'none' : `0 0 0 2px color-mix(in oklab, ${m.dot} 22%, transparent)`,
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
  icon?: string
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

export function SubBadge({ sub, size }: { sub: SubState; size?: 'sm' | 'md' }) {
  const m = SUB_META[sub]
  return (
    <Pill c={m.c} bg={m.bg} size={size}>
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
  if (!data || !data.length) return null
  const max = Math.max(...data)
  const min = Math.min(...data)
  const rng = max - min || 1
  const step = w / (data.length - 1)
  const pts = data.map((v, i) => [i * step, h - 4 - ((v - min) / rng) * (h - 8)] as const)
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  const area = line + ` L${w} ${h} L0 ${h} Z`
  const gid = 'sg' + Math.round(data[0]! * 1000 + data.length)
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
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

export function Meter({
  label,
  value,
  suffix = '%',
  warn = 80,
  crit = 92,
}: {
  label: string
  value: number
  suffix?: string
  warn?: number
  crit?: number
}) {
  const c = value >= crit ? 'var(--crit)' : value >= warn ? 'var(--warn)' : 'var(--ok)'
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-2)' }}>
        <span>{label}</span>
        <span style={{ fontFamily: 'var(--f-mono)', fontWeight: 600, color: 'var(--ink)' }}>
          {value}
          {suffix}
        </span>
      </div>
      <div style={{ height: 6, borderRadius: 999, background: 'var(--line-2)', overflow: 'hidden' }}>
        <div style={{ width: value + '%', height: '100%', background: c, borderRadius: 999, transition: 'width .4s' }} />
      </div>
    </div>
  )
}

export function Avatar({ name, size = 32, bg }: { name: string; size?: number; bg?: string }) {
  const initials = name
    .split(' ')
    .filter((w) => /[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
  const colors = ['#C0741A', '#2E885A', '#B0641A', '#9C5413', '#7A5AC0', '#A23D2E', '#5B5048']
  const ci = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '30%',
        background: bg || colors[ci],
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.38,
        fontWeight: 600,
        fontFamily: 'var(--f-display)',
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  )
}
