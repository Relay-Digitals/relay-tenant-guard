/* Landing marketing sections: trust band, features, CTA, footer. */
import { Fragment } from 'react'
import { useNavigate } from '@tanstack/react-router'
import * as motion from 'motion/react-client'
import { Brand } from '../Brand'
import { KPIS, rp } from '../ConsolePreview'
import { Icon, type IconName } from '../icons'

const FEATURES: { icon: IconName; c: string; t: string; d: string }[] = [
  {
    icon: 'activity',
    c: 'var(--ok)',
    t: 'Uptime & heartbeat real-time',
    d: 'Pantau status, response time, dan resource (CPU/RAM/disk) tiap instance. Tahu lebih dulu sebelum client menelepon.',
  },
  {
    icon: 'shield',
    c: 'var(--rust)',
    t: 'Integritas & anti-clone',
    d: 'Fingerprint machine-ID, domain, dan IP. Deteksi instance yang dipindah, di-clone, atau berjalan di host tak dikenal.',
  },
  {
    icon: 'wrench',
    c: 'var(--maint)',
    t: 'Force maintenance jarak jauh',
    d: 'Tampilkan layar pemeliharaan ke pengguna client dengan satu klik — pesan bisa dikustom per instance.',
  },
  {
    icon: 'card',
    c: 'var(--brand)',
    t: 'Langganan & penagihan',
    d: 'Lacak MRR, grace period, dan tunggakan. Otomatis kunci akses saat tagihan lewat tempo.',
  },
]

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
}

export function TrustBand() {
  const stats: [string | number, string][] = [
    [KPIS.instances, 'instance dipantau'],
    [KPIS.clients, 'perusahaan client'],
    ['99.9%', 'uptime SLA'],
    [rp(KPIS.mrr), 'MRR diawasi'],
  ]
  return (
    <div
      className="rtg-trust"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 40,
        padding: '22px clamp(18px, 5vw, 44px)',
        borderTop: '1px solid var(--line)',
        borderBottom: '1px solid var(--line)',
        flexWrap: 'wrap',
      }}
    >
      {stats.map(([v, l], i) => (
        <Fragment key={l}>
          {i > 0 && <span className="rtg-trust-sep" style={{ width: 1, height: 34, background: 'var(--line)' }} />}
          <div>
            <div style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 26, color: 'var(--ink)', lineHeight: 1 }}>
              {v}
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 4 }}>{l}</div>
          </div>
        </Fragment>
      ))}
      <div style={{ flex: 1 }} />
      <span style={{ fontFamily: 'var(--f-serif)', fontStyle: 'italic', fontSize: 15, color: 'var(--ink-3)' }}>
        Dipercaya vendor SaaS di 11 kota.
      </span>
    </div>
  )
}

export function Features() {
  return (
    <div style={{ padding: '52px clamp(18px, 5vw, 44px) 30px' }}>
      <motion.h2
        {...reveal}
        style={{
          margin: 0,
          fontFamily: 'var(--f-display)',
          fontWeight: 600,
          fontSize: 'clamp(24px, 3.6vw, 30px)',
          letterSpacing: '-0.02em',
        }}
      >
        Satu console untuk seluruh armada deployment.
      </motion.h2>
      <p style={{ margin: '10px 0 30px', fontSize: 15, color: 'var(--ink-2)', maxWidth: 560 }}>
        Dari uptime sampai penagihan, semua yang Anda butuhkan untuk menjaga aplikasi client tetap hidup, aman, dan
        terbayar.
      </p>
      <div className="rtg-feature-grid">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.t}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: 'flex',
              gap: 15,
              padding: 20,
              borderRadius: 16,
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              boxShadow: 'var(--sh-card)',
            }}
          >
            <span
              style={{
                width: 44,
                height: 44,
                flexShrink: 0,
                borderRadius: 12,
                display: 'grid',
                placeItems: 'center',
                background: `color-mix(in oklab, ${f.c} 13%, transparent)`,
                color: f.c,
              }}
            >
              <Icon name={f.icon} size={22} />
            </span>
            <div>
              <div style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 16.5, color: 'var(--ink)' }}>
                {f.t}
              </div>
              <div style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--ink-2)', marginTop: 5 }}>{f.d}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function CTABand() {
  const navigate = useNavigate()
  return (
    <motion.div
      {...reveal}
      className="rtg-cta"
      style={{
        margin: '20px clamp(18px, 5vw, 44px) 0',
        borderRadius: 22,
        overflow: 'hidden',
        background: 'linear-gradient(120deg,#16171C,#211d14)',
        color: '#fff',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(600px 300px at 85% -20%, rgba(237,162,51,.28), transparent)',
        }}
      />
      <div className="rtg-cta-inner">
        <div style={{ flex: 1 }}>
          <h3
            style={{
              margin: 0,
              fontFamily: 'var(--f-display)',
              fontWeight: 600,
              fontSize: 'clamp(22px, 3.4vw, 28px)',
              letterSpacing: '-0.02em',
            }}
          >
            Pasang agent, lihat semua dalam{' '}
            <span style={{ fontFamily: 'var(--f-serif)', fontStyle: 'italic', color: 'var(--orange)' }}>2 menit</span>.
          </h3>
          <p style={{ margin: '10px 0 0', fontSize: 15, color: 'rgba(255,255,255,.7)', maxWidth: 440 }}>
            Buat akun, tambahkan instance pertama, dan mulai memantau. Gratis hingga 5 instance.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={() => navigate({ to: '/signup' })}
            style={{
              height: 48,
              padding: '0 26px',
              borderRadius: 999,
              border: 'none',
              background: '#fff',
              color: 'var(--ink)',
              fontSize: 14.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'var(--f-sans)',
              whiteSpace: 'nowrap',
            }}
          >
            Daftar sekarang
          </button>
          <button
            onClick={() => navigate({ to: '/login' })}
            style={{
              height: 44,
              padding: '0 26px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,.22)',
              background: 'transparent',
              color: '#fff',
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'var(--f-sans)',
              whiteSpace: 'nowrap',
            }}
          >
            Saya sudah punya akun
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export function Footer() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '30px clamp(18px, 5vw, 44px) 38px',
        color: 'var(--ink-3)',
        fontSize: 12.5,
        flexWrap: 'wrap',
      }}
    >
      <Brand mark={26} name={15} tag={12.5} />
      <div style={{ flex: 1 }} />
      <span>© 2026 Relay</span>
      <span>·</span>
      <span>Privasi</span>
      <span>·</span>
      <span>Ketentuan</span>
      <span>·</span>
      <span>Status</span>
    </div>
  )
}
