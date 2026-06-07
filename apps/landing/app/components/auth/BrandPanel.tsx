/* Navy brand side panel for the auth split layout (ported from auth-forms.jsx BrandPanel). */
import { Link } from '@tanstack/react-router'
import { Brand } from '../Brand'
import { ConsolePreview } from '../ConsolePreview'
import { Icon } from '../icons'

const QUOTES = {
  login: {
    eyebrow: 'Selamat datang kembali',
    line: 'Armada deployment Anda menunggu.',
    sub: 'Lihat status seluruh instance client begitu Anda masuk.',
  },
  register: {
    eyebrow: 'Mulai memantau',
    line: 'Satu console untuk semua tenant.',
    sub: 'Tambahkan instance pertama dan dapatkan visibilitas penuh dalam hitungan menit.',
  },
} as const

export function BrandPanel({ mode }: { mode: 'login' | 'register' }) {
  const q = QUOTES[mode]
  return (
    <div
      className="rtg-brand-panel"
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(160deg,#191a20,#0f1014 62%)',
        color: '#fff',
        padding: '40px 40px 36px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(560px 360px at 18% 8%, rgba(237,162,51,.16), transparent)',
        }}
      />
      {/* faint console echo */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          right: -40,
          bottom: -84,
          opacity: 0.36,
          transform: 'scale(.94)',
          transformOrigin: 'bottom left',
          pointerEvents: 'none',
        }}
      >
        <ConsolePreview compact />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 340,
          background: 'linear-gradient(to top, #0f1014 38%, transparent)',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <Link to="/" style={{ display: 'inline-flex' }}>
          <Brand onDark />
        </Link>
      </div>
      <div style={{ position: 'relative', zIndex: 2, marginTop: 'auto', paddingTop: 40 }}>
        <div
          style={{
            fontSize: 12.5,
            fontWeight: 600,
            letterSpacing: '.1em',
            textTransform: 'uppercase',
            color: 'var(--orange)',
            marginBottom: 14,
          }}
        >
          {q.eyebrow}
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: 'var(--f-display)',
            fontWeight: 600,
            fontSize: 30,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            maxWidth: 320,
          }}
        >
          {q.line}
        </h2>
        <p style={{ margin: '14px 0 0', fontSize: 14.5, lineHeight: 1.6, color: 'rgba(255,255,255,.62)', maxWidth: 320 }}>
          {q.sub}
        </p>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            marginTop: 26,
            fontSize: 12.5,
            color: 'rgba(255,255,255,.5)',
          }}
        >
          <Icon name="shield" size={16} style={{ color: 'var(--ok)' }} /> Data dienkripsi · server di Indonesia
        </div>
      </div>
    </div>
  )
}
