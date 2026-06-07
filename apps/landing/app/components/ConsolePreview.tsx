/* Marketing console snapshot — sells the product visually (ported from auth-landing.jsx). */
import { fmtIDR } from '@relay/theme/tokens'
import { IntegrityBadge, Sparkline, StatusBadge, StatusDot } from './primitives'

/** Representative fleet KPIs (the prototype computes these from randomized data). */
export const KPIS = {
  instances: 38,
  clients: 12,
  online: 27,
  offline: 4,
  integrity: 6,
  mrr: 81_200_000,
} as const

type RowStatus = 'online' | 'degraded' | 'offline' | 'maintenance'
type RowInteg = 'ok' | 'mismatch' | 'clone'

const ROWS: {
  app: string
  pt: string
  status: RowStatus
  spark: number[]
  integ: RowInteg
}[] = [
  { app: 'RetailPOS', pt: 'Garuda Retail', status: 'online', spark: [12, 14, 11, 16, 13, 15, 12, 14], integ: 'ok' },
  { app: 'Klinika HIS', pt: 'Mitra Sehat', status: 'degraded', spark: [10, 12, 18, 22, 17, 24, 20, 26], integ: 'mismatch' },
  { app: 'Inventory Sync', pt: 'Garuda Retail', status: 'offline', spark: [14, 9, 12, 7, 10, 4, 6, 3], integ: 'clone' },
  { app: 'Hotel PMS', pt: 'Bali Hospitality', status: 'maintenance', spark: [13, 12, 14, 12, 13, 12, 13, 12], integ: 'ok' },
]

export function ConsolePreview({ compact = false }: { compact?: boolean }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        borderRadius: 16,
        border: '1px solid var(--line)',
        boxShadow: 'var(--sh-card)',
        overflow: 'hidden',
      }}
    >
      {/* topbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '13px 16px',
          borderBottom: '1px solid var(--line-2)',
          background: 'var(--surface-2)',
        }}
      >
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--ok)' }} />
        <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink)' }}>Console</span>
        <span style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>Semua instance</span>
        <div style={{ flex: 1 }} />
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--ink-2)',
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 999,
            padding: '3px 10px',
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--ok)' }} /> Live
        </span>
      </div>

      {/* kpi tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, background: 'var(--line-2)' }}>
        {(
          [
            ['Instance', KPIS.instances, 'var(--ink)'],
            ['Online', KPIS.online, 'var(--ok)'],
            ['Offline', KPIS.offline, 'var(--crit)'],
            ['Integrity', KPIS.integrity, 'var(--rust)'],
          ] as const
        ).map(([l, v, c]) => (
          <div key={l} style={{ background: 'var(--surface)', padding: '12px 14px' }}>
            <div
              style={{
                fontSize: 10.5,
                color: 'var(--ink-3)',
                textTransform: 'uppercase',
                letterSpacing: '.05em',
                fontWeight: 600,
              }}
            >
              {l}
            </div>
            <div
              style={{
                fontFamily: 'var(--f-display)',
                fontWeight: 600,
                fontSize: 24,
                color: c,
                lineHeight: 1.1,
                marginTop: 2,
              }}
            >
              {v}
            </div>
          </div>
        ))}
      </div>

      {/* rows */}
      <div>
        {ROWS.map((r, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '13px 16px',
              borderTop: '1px solid var(--line-2)',
            }}
          >
            <StatusDot status={r.status} pulse />
            <div style={{ minWidth: 0, width: compact ? 120 : 150 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--ink)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {r.app}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--ink-3)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {r.pt}
              </div>
            </div>
            {!compact && (
              <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                <Sparkline
                  data={r.spark}
                  w={120}
                  h={30}
                  color={
                    r.status === 'offline'
                      ? 'var(--crit)'
                      : r.status === 'degraded'
                        ? 'var(--warn)'
                        : 'var(--brand)'
                  }
                />
              </div>
            )}
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7 }}>
              <IntegrityBadge integrity={r.integ} size="sm" />
              <StatusBadge status={r.status} size="sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Compact IDR helper matching the prototype's `rp`. */
export const rp = (n: number) => fmtIDR(n, { compact: true })
