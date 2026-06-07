/* Landing top nav (ported from auth-landing.jsx LandingWeb nav). */
import { Link, useNavigate } from '@tanstack/react-router'
import { Brand } from '../Brand'
import { Btn } from '../primitives'

const NAV = ['Fitur', 'Keamanan', 'Harga', 'Dokumen']

export function Header() {
  const navigate = useNavigate()
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        padding: '16px clamp(18px, 5vw, 44px)',
        background: 'color-mix(in oklab, var(--bg) 86%, transparent)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--line)',
      }}
    >
      <Link to="/" style={{ display: 'inline-flex' }}>
        <Brand />
      </Link>
      <nav className="rtg-nav-links" style={{ display: 'flex', gap: 26, marginLeft: 18 }}>
        {NAV.map((l) => (
          <span key={l} style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink-2)', cursor: 'pointer' }}>
            {l}
          </span>
        ))}
      </nav>
      <div style={{ flex: 1 }} />
      <button
        onClick={() => navigate({ to: '/login' })}
        style={{
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          fontSize: 13.5,
          fontWeight: 600,
          color: 'var(--ink)',
          fontFamily: 'var(--f-sans)',
        }}
      >
        Masuk
      </button>
      <Btn variant="primary" icon="arrowUp" onClick={() => navigate({ to: '/signup' })}>
        Coba gratis
      </Btn>
    </header>
  )
}
