/* Relay Tenant Guard — shared auth form controls (ported from auth-controls.jsx). */
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'

interface TextInputProps {
  label: string
  type?: string
  placeholder?: string
  icon?: IconName
  value: string
  onChange: (v: string) => void
  autoComplete?: string
  required?: boolean
}

export function TextInput({
  label,
  type = 'text',
  placeholder,
  icon,
  value,
  onChange,
  autoComplete,
  required,
}: TextInputProps) {
  const [foc, setFoc] = useState(false)
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: '.03em', color: 'var(--ink-2)' }}>
        {label}
      </span>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          height: 46,
          padding: '0 13px',
          borderRadius: 12,
          background: 'var(--surface)',
          border: `1.5px solid ${foc ? 'var(--brand)' : 'var(--line)'}`,
          boxShadow: foc ? '0 0 0 3px color-mix(in oklab, var(--brand) 16%, transparent)' : 'none',
          transition: 'border-color .14s, box-shadow .14s',
        }}
      >
        {icon && (
          <Icon name={icon} size={17} style={{ color: foc ? 'var(--brand)' : 'var(--ink-3)', transition: 'color .14s' }} />
        )}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          required={required}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          onFocus={() => setFoc(true)}
          onBlur={() => setFoc(false)}
          style={{
            flex: 1,
            minWidth: 0,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontSize: 14,
            color: 'var(--ink)',
            fontFamily: 'var(--f-sans)',
          }}
        />
      </div>
    </label>
  )
}

interface PasswordInputProps {
  label: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  hint?: ReactNode
  autoComplete?: string
}

export function PasswordInput({
  label,
  placeholder = '••••••••',
  value,
  onChange,
  hint,
  autoComplete,
}: PasswordInputProps) {
  const [foc, setFoc] = useState(false)
  const [show, setShow] = useState(false)
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: '.03em', color: 'var(--ink-2)' }}>
          {label}
        </span>
        {hint}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          height: 46,
          padding: '0 13px',
          borderRadius: 12,
          background: 'var(--surface)',
          border: `1.5px solid ${foc ? 'var(--brand)' : 'var(--line)'}`,
          boxShadow: foc ? '0 0 0 3px color-mix(in oklab, var(--brand) 16%, transparent)' : 'none',
          transition: 'border-color .14s, box-shadow .14s',
        }}
      >
        <Icon name="key" size={17} style={{ color: foc ? 'var(--brand)' : 'var(--ink-3)', transition: 'color .14s' }} />
        <input
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFoc(true)}
          onBlur={() => setFoc(false)}
          style={{
            flex: 1,
            minWidth: 0,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontSize: 14,
            color: 'var(--ink)',
            fontFamily: 'var(--f-sans)',
            letterSpacing: show ? '0' : '.06em',
          }}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: 'var(--ink-3)',
            display: 'grid',
            placeItems: 'center',
            padding: 2,
          }}
        >
          <Icon name="eye" size={16} style={{ opacity: show ? 1 : 0.6 }} />
        </button>
      </div>
    </label>
  )
}

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        textAlign: 'left',
        padding: 0,
        fontFamily: 'var(--f-sans)',
      }}
    >
      <span
        style={{
          width: 19,
          height: 19,
          flexShrink: 0,
          marginTop: 1,
          borderRadius: 6,
          border: `1.5px solid ${checked ? 'var(--brand)' : 'var(--ink-3)'}`,
          background: checked ? 'var(--brand)' : 'transparent',
          display: 'grid',
          placeItems: 'center',
          transition: 'all .13s',
        }}
      >
        {checked && <Icon name="check" size={13} stroke={3} style={{ color: '#fff' }} />}
      </span>
      <span style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--ink-2)' }}>{children}</span>
    </button>
  )
}

/** Big pill CTA for auth submit (ported from auth-controls.jsx AuthBtn). */
export function AuthBtn({
  children,
  onClick,
  busy,
  full = true,
  icon,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  busy?: boolean
  full?: boolean
  icon?: IconName
  type?: 'button' | 'submit'
}) {
  const [h, setH] = useState(false)
  return (
    <button
      type={type}
      onClick={busy ? undefined : onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        width: full ? '100%' : 'auto',
        height: 48,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        padding: '0 22px',
        borderRadius: 999,
        border: '1.5px solid transparent',
        background: h ? '#0b0c10' : 'var(--ink)',
        color: '#fff',
        cursor: busy ? 'wait' : 'pointer',
        fontSize: 14.5,
        fontWeight: 600,
        fontFamily: 'var(--f-sans)',
        whiteSpace: 'nowrap',
        transition: 'background .14s, transform .12s',
        transform: h && !busy ? 'translateY(-1px)' : 'none',
      }}
    >
      {busy ? (
        <span
          style={{
            width: 17,
            height: 17,
            borderRadius: '50%',
            border: '2px solid rgba(255,255,255,.35)',
            borderTopColor: '#fff',
            animation: 'rtgSpin .7s linear infinite',
          }}
        />
      ) : (
        <>
          <span style={{ whiteSpace: 'nowrap' }}>{children}</span>
          {icon && <Icon name={icon} size={17} />}
        </>
      )}
    </button>
  )
}

export function OrDivider({ label = 'atau' }: { label?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '2px 0' }}>
      <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
      <span
        style={{
          fontSize: 11.5,
          fontWeight: 600,
          letterSpacing: '.06em',
          textTransform: 'uppercase',
          color: 'var(--ink-3)',
        }}
      >
        {label}
      </span>
      <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
    </div>
  )
}

export function SocialRow() {
  const gGlyph = (
    <svg width="17" height="17" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.3l7.9 6.1C12.2 13.6 17.6 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.9 7.2l7.6 5.9c4.4-4.1 7.1-10.1 7.1-17.6z"
      />
      <path
        fill="#FBBC05"
        d="M10.4 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.5 10.7l7.9-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.8 2.3-8.3 2.3-6.4 0-11.8-4.1-13.6-9.9l-7.9 6.1C6.4 42.6 14.6 48 24 48z"
      />
    </svg>
  )
  const cell = (label: string, glyph: ReactNode) => (
    <div
      style={{
        flex: 1,
        height: 44,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderRadius: 11,
        cursor: 'pointer',
        border: '1.5px solid var(--line)',
        background: 'var(--surface)',
        fontSize: 13,
        fontWeight: 600,
        color: 'var(--ink)',
        fontFamily: 'var(--f-sans)',
      }}
    >
      {glyph}
      {label}
    </div>
  )
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      {cell('Google', gGlyph)}
      {cell('SSO', <Icon name="building" size={16} style={{ color: 'var(--ink-2)' }} />)}
    </div>
  )
}

export function FootSwitch({ q, action, onClick }: { q: string; action: string; onClick: () => void }) {
  return (
    <div style={{ fontSize: 13, color: 'var(--ink-2)', textAlign: 'center' }}>
      {q}{' '}
      <button
        type="button"
        onClick={onClick}
        style={{
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          color: 'var(--brand)',
          fontWeight: 700,
          fontSize: 13,
          fontFamily: 'var(--f-sans)',
          padding: 0,
        }}
      >
        {action}
      </button>
    </div>
  )
}
