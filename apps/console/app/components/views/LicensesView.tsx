/** Lisensi & Integrity view: fingerprints + clone detection table. */
import { Icon } from '../Icon'
import { IntegrityBadge } from '../badges'
import { Card, Mono } from '../primitives'
import { useFilteredInstances } from '~/lib/queries'
import { useUI } from '~/store/ui'
import type { Integrity } from '~/data/types'

const RANK: Record<Integrity, number> = { clone: 0, mismatch: 1, ok: 2 }
const HEADS = ['Instance', 'Lisensi', 'Domain (terdaftar → aktual)', 'IP (terdaftar → aktual)', 'Integrity', '']

export function LicensesView() {
  const list = useFilteredInstances()
  const openInst = useUI((s) => s.openInst)
  const sorted = [...list].sort((a, b) => RANK[a.integrity] - RANK[b.integrity])
  const verified = list.filter((i) => i.integrity === 'ok').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Card
        style={{
          display: 'flex',
          gap: 16,
          alignItems: 'center',
          background: 'linear-gradient(100deg,var(--navy),#23252e)',
          border: 'none',
          color: '#fff',
        }}
      >
        <span
          style={{
            width: 46,
            height: 46,
            borderRadius: 12,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(255,255,255,.1)',
          }}
        >
          <Icon name="shield" size={24} />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 16 }}>
            Integrity Guard aktif di semua instance
          </div>
          <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.6)' }}>
            Setiap install dikunci ke fingerprint unik (machine ID + domain + IP). Mismatch otomatis di-flag.
          </div>
        </div>
        <Mono style={{ color: 'rgba(255,255,255,.55)', fontSize: 12 }}>
          {verified}/{list.length} verified
        </Mono>
      </Card>
      <Card pad={0}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)' }}>
                {HEADS.map((h, i) => (
                  <th
                    key={i}
                    style={{
                      textAlign: 'left',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '.04em',
                      textTransform: 'uppercase',
                      color: 'var(--ink-3)',
                      padding: '11px 16px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((i) => {
                const dMis = i.fp.regDomain !== i.fp.curDomain
                const iMis = i.fp.regIp !== i.fp.curIp
                return (
                  <tr
                    key={i.id}
                    onClick={() => openInst(i)}
                    style={{
                      cursor: 'pointer',
                      borderBottom: '1px solid var(--line-2)',
                      background: i.integrity === 'clone' ? 'color-mix(in oklab,var(--crit-bg) 50%,transparent)' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{i.app}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{i.client}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <Mono style={{ fontSize: 11.5 }}>{i.license}</Mono>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <Mono style={{ fontSize: 11, color: 'var(--ink-3)' }}>{i.fp.regDomain}</Mono>
                      {dMis && (
                        <div>
                          <Mono style={{ fontSize: 11, color: 'var(--crit)' }}>→ {i.fp.curDomain}</Mono>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <Mono style={{ fontSize: 11, color: 'var(--ink-3)' }}>{i.fp.regIp}</Mono>
                      {iMis && (
                        <div>
                          <Mono style={{ fontSize: 11, color: 'var(--crit)' }}>→ {i.fp.curIp}</Mono>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <IntegrityBadge integrity={i.integrity} size="sm" />
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <Icon name="chevronR" size={16} style={{ color: 'var(--ink-3)' }} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
