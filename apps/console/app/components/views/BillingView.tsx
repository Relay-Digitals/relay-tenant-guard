/** Billing view: MRR/at-risk KPIs + problematic-payments table. */
import { Btn, Card, SectionTitle } from '../primitives'
import { SubBadge } from '../badges'
import { KpiCard } from './shared'
import { rp, rpFull } from '~/lib/api'
import { useFilteredInstances, useKpis } from '~/lib/queries'
import { useUI } from '~/store/ui'

const HEADS = ['Instance', 'Client (PT)', 'Plan', 'Tagihan/bln', 'Status', 'Jatuh Tempo', 'Aksi']

export function BillingView() {
  const list = useFilteredInstances()
  const kpis = useKpis()
  const openInst = useUI((s) => s.openInst)
  const openPreview = useUI((s) => s.openPreview)
  const risk = list.filter((i) => i.sub !== 'paid').sort((a, b) => a.dueDays - b.dueDays)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        <KpiCard icon="card" label="MRR" value={rp(kpis.mrr)} sub="total langganan aktif" accent="var(--brand)" />
        <KpiCard
          icon="arrowDown"
          label="Berisiko"
          value={rp(kpis.atRisk)}
          sub={`${((kpis.atRisk / kpis.mrr) * 100).toFixed(0)}% dari MRR`}
          accent="var(--crit)"
        />
        <KpiCard icon="clock" label="Telat Bayar" value={kpis.late} sub="dalam grace period" accent="var(--warn)" />
        <KpiCard icon="ban" label="Nunggak" value={kpis.overdue} sub="grace period habis" accent="var(--crit)" />
      </div>
      <Card pad={0}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)' }}>
          <SectionTitle sub="Diurutkan dari paling kritis">Pembayaran Bermasalah</SectionTitle>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 820 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)' }}>
                {HEADS.map((h, i) => (
                  <th
                    key={i}
                    style={{
                      textAlign: i === 3 ? 'right' : 'left',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '.04em',
                      textTransform: 'uppercase',
                      color: 'var(--ink-3)',
                      padding: '10px 16px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {risk.map((i) => (
                <tr key={i.id} style={{ borderBottom: '1px solid var(--line-2)' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div
                      style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', cursor: 'pointer' }}
                      onClick={() => openInst(i)}
                    >
                      {i.app}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12.5, color: 'var(--ink-2)' }}>{i.pt}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12.5, color: 'var(--ink-2)' }}>{i.plan}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', fontFamily: 'var(--f-mono)', fontSize: 12.5, color: 'var(--ink)' }}>
                    {rpFull(i.mrr)}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <SubBadge sub={i.sub} size="sm" />
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: i.dueDays < 0 ? 'var(--crit)' : 'var(--warn)',
                    }}
                  >
                    {i.dueDays < 0 ? `Lewat ${Math.abs(i.dueDays)} hari` : `${i.dueDays} hari lagi`}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Btn size="sm" variant="ghost" icon="send">
                        Ingatkan
                      </Btn>
                      {i.sub === 'overdue' && (
                        <Btn size="sm" variant="danger" icon="wrench" onClick={() => openPreview(i)}>
                          Maintenance
                        </Btn>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
