/* Auth split layout: navy brand panel + form pane. Collapses to single column on mobile,
   where a compact navy header replaces the side panel (ported from auth-forms.jsx). */
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Brand } from '../Brand'
import { Icon } from '../icons'
import { BrandPanel } from './BrandPanel'

interface AuthLayoutProps {
  mode: 'login' | 'register'
  title: string
  sub: string
  children: ReactNode
}

export function AuthLayout({ mode, title, sub, children }: AuthLayoutProps) {
  return (
    <div className="rtg-auth" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* desktop brand panel */}
      <div className="rtg-auth-panel">
        <BrandPanel mode={mode} />
      </div>

      {/* mobile compact navy header */}
      <div
        className="rtg-auth-mobile-head"
        style={{
          background: 'linear-gradient(160deg,#191a20,#0f1014)',
          color: '#fff',
          padding: '20px 22px 26px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(300px 180px at 90% -10%, rgba(237,162,51,.22), transparent)',
          }}
        />
        <div style={{ position: 'relative' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(255,255,255,.1)',
              color: 'rgba(255,255,255,.8)',
              borderRadius: 999,
              padding: '6px 12px 6px 9px',
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            <Icon name="chevronR" size={15} style={{ transform: 'rotate(180deg)' }} /> Beranda
          </Link>
          <Brand onDark mark={30} name={17} tag={13.5} />
          <h1 style={{ margin: '20px 0 0', fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 25, letterSpacing: '-0.01em' }}>
            {title}
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'rgba(255,255,255,.62)' }}>{sub}</p>
        </div>
      </div>

      {/* form pane */}
      <div className="rtg-auth-form">{children}</div>
    </div>
  )
}
