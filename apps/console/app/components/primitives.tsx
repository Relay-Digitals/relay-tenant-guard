/** Shared web primitives ported from `.design-reference/project/web-core.jsx`. */
import { useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { Icon } from './Icon'

export function Card({
  children,
  style,
  pad = 18,
  onClick,
}: {
  children: ReactNode
  style?: CSSProperties
  pad?: number
  onClick?: (e: MouseEvent<HTMLDivElement>) => void
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--r-card)',
        boxShadow: 'var(--sh-card)',
        padding: pad,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function IconBtn({
  name,
  onClick,
  title,
  active,
  size = 18,
  danger,
}: {
  name: string
  onClick?: () => void
  title?: string
  active?: boolean
  size?: number
  danger?: boolean
}) {
  const [h, setH] = useState(false)
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        width: 34,
        height: 34,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 9,
        border: '1px solid ' + (active ? 'var(--brand)' : 'transparent'),
        background: active ? 'var(--brand-bg)' : h ? 'var(--surface-2)' : 'transparent',
        color: danger ? 'var(--crit)' : active ? 'var(--brand)' : 'var(--ink-2)',
        cursor: 'pointer',
        transition: 'all .12s',
      }}
    >
      <Icon name={name} size={size} />
    </button>
  )
}

type BtnVariant = 'primary' | 'default' | 'ghost' | 'danger' | 'dark'

export function Btn({
  children,
  onClick,
  variant = 'default',
  icon,
  size = 'md',
  style,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: BtnVariant
  icon?: string
  size?: 'sm' | 'md'
  style?: CSSProperties
  disabled?: boolean
}) {
  const [h, setH] = useState(false)
  const sizes = { sm: { p: '6px 13px', fs: 12.5, h: 31 }, md: { p: '9px 17px', fs: 13.5, h: 40 } }[size]
  const V = {
    primary: { bg: h ? '#000' : 'var(--ink)', c: '#fff', bd: 'transparent' },
    default: { bg: h ? 'var(--surface-2)' : 'var(--surface)', c: 'var(--ink)', bd: 'var(--ink)' },
    ghost: { bg: h ? 'var(--surface-2)' : 'transparent', c: 'var(--ink-2)', bd: 'transparent' },
    danger: { bg: h ? 'var(--crit)' : 'var(--crit-bg)', c: h ? '#fff' : 'var(--crit)', bd: 'transparent' },
    dark: { bg: h ? '#000' : 'var(--navy-2)', c: '#fff', bd: 'rgba(255,255,255,.12)' },
  }[variant]
  return (
    <button
      onClick={disabled ? undefined : onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: sizes.p,
        height: sizes.h,
        borderRadius: 999,
        border: '1px solid ' + V.bd,
        background: V.bg,
        color: V.c,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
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

export function Toggle({
  on,
  onChange,
  color = 'var(--brand)',
}: {
  on: boolean
  onChange: (v: boolean) => void
  color?: string
}) {
  return (
    <button
      onClick={() => onChange(!on)}
      style={{
        width: 40,
        height: 23,
        borderRadius: 999,
        border: 'none',
        background: on ? color : 'var(--line)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background .18s',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2.5,
          left: on ? 19.5 : 2.5,
          width: 18,
          height: 18,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,.25)',
          transition: 'left .18s',
        }}
      />
    </button>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '.04em',
          textTransform: 'uppercase',
          color: 'var(--ink-3)',
        }}
      >
        {label}
      </span>
      {children}
    </div>
  )
}

export function Mono({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span style={{ fontFamily: 'var(--f-mono)', fontSize: 12.5, color: 'var(--ink-2)', ...style }}>{children}</span>
  )
}

export function SectionTitle({ children, sub, right }: { children: ReactNode; sub?: string; right?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 }}>
      <div>
        <h2
          style={{
            margin: 0,
            fontFamily: 'var(--f-display)',
            fontWeight: 600,
            fontSize: 18,
            letterSpacing: '-0.01em',
            color: 'var(--ink)',
          }}
        >
          {children}
        </h2>
        {sub && <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--ink-3)' }}>{sub}</p>}
      </div>
      {right}
    </div>
  )
}
