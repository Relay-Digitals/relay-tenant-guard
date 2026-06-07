/* Landing hero (ported from auth-landing.jsx LandingWeb hero). */
import { useNavigate } from '@tanstack/react-router'
import * as motion from 'motion/react-client'
import { ConsolePreview } from '../ConsolePreview'
import { Icon } from '../icons'
import { Btn } from '../primitives'

const CHECKS = ['Tanpa kartu kredit', 'Agent ringan 1 baris', 'Server di Indonesia']

export function Hero() {
  const navigate = useNavigate()
  return (
    <div className="rtg-hero">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 12px 5px 6px',
            borderRadius: 999,
            background: 'var(--brand-bg)',
            color: 'var(--brand-ink)',
            fontSize: 12,
            fontWeight: 600,
            marginBottom: 22,
          }}
        >
          <span
            style={{
              background: 'var(--brand)',
              color: '#fff',
              fontSize: 10.5,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 999,
            }}
          >
            BARU
          </span>
          Deteksi clone instance otomatis
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--f-display)',
            fontWeight: 700,
            fontSize: 'clamp(34px, 5.2vw, 52px)',
            lineHeight: 1.04,
            letterSpacing: '-0.025em',
          }}
        >
          Kendali penuh atas setiap{' '}
          <span style={{ fontFamily: 'var(--f-serif)', fontStyle: 'italic', fontWeight: 500, color: 'var(--brand)' }}>
            instance
          </span>{' '}
          aplikasi client.
        </h1>
        <p style={{ margin: '20px 0 0', fontSize: 17, lineHeight: 1.6, color: 'var(--ink-2)', maxWidth: 480 }}>
          Relay Tenant Guard memantau uptime, integritas lisensi, dan tagihan dari seluruh deployment multi-tenant
          Anda — dalam satu console yang ringkas.
        </p>
        <div style={{ display: 'flex', gap: 12, marginTop: 30, flexWrap: 'wrap' }}>
          <Btn
            variant="primary"
            icon="arrowUp"
            onClick={() => navigate({ to: '/signup' })}
            style={{ height: 48, padding: '0 22px', fontSize: 14.5 }}
          >
            Mulai pantau gratis
          </Btn>
          <Btn
            variant="default"
            icon="eye"
            onClick={() => navigate({ to: '/login' })}
            style={{ height: 48, padding: '0 20px', fontSize: 14.5 }}
          >
            Lihat demo console
          </Btn>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            marginTop: 26,
            color: 'var(--ink-3)',
            fontSize: 12.5,
            flexWrap: 'wrap',
          }}
        >
          {CHECKS.map((c) => (
            <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Icon name="check" size={15} style={{ color: 'var(--ok)' }} /> {c}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        style={{ position: 'relative' }}
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '-8% -6%',
            background: 'radial-gradient(420px 320px at 70% 20%, rgba(237,162,51,.18), transparent)',
            zIndex: 0,
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <ConsolePreview />
        </div>
      </motion.div>
    </div>
  )
}
