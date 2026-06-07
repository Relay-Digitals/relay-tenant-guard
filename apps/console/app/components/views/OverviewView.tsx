/** Overview view: KPI tiles, server map, attention list, recent alerts, revenue. */
import { useNavigate } from '@tanstack/react-router'
import { Btn, Card, SectionTitle } from '../primitives'
import { ServerMapClient } from '../ServerMap'
import { AlertRow, AttentionRow, KpiCard, sevRank } from './shared'
import { rp, rpFull } from '~/lib/api'
import { useAlertsQuery, useFilteredInstances, useKpis } from '~/lib/queries'
import { useUI } from '~/store/ui'
import { VIEW_PATH } from '../nav'

const spk = (a: number, b: number) => Array.from({ length: 12 }, (_, i) => a + Math.round(Math.sin(i / 2) * b + (i % 3)))

export function OverviewView() {
  const list = useFilteredInstances()
  const kpis = useKpis()
  const openInst = useUI((s) => s.openInst)
  const alerts = useAlertsQuery().data
  const navigate = useNavigate()

  const attention = list
    .filter((i) => i.integrity !== 'ok' || i.status === 'offline' || i.sub !== 'paid' || i.status === 'maintenance')
    .sort((a, b) => sevRank(b) - sevRank(a))
    .slice(0, 6)

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 14 }}>
        <KpiCard icon="server" label="Total Instance" value={kpis.instances} sub={`di ${kpis.clients} client (PT)`} spark={spk(28, 2)} />
        <KpiCard
          icon="pulse"
          label="Online"
          value={kpis.online}
          sub={`${((kpis.online / kpis.instances) * 100).toFixed(0)}% sehat`}
          accent="var(--ok)"
          spark={spk(24, 1)}
        />
        <KpiCard
          icon="wifiOff"
          label="Offline"
          value={kpis.offline}
          sub="butuh investigasi"
          accent="var(--crit)"
          onClick={() => navigate({ to: VIEW_PATH.alerts })}
        />
        <KpiCard
          icon="octagon"
          label="Integrity Alert"
          value={kpis.integrity}
          sub={`${kpis.clones} clone terdeteksi`}
          accent="var(--crit)"
          onClick={() => navigate({ to: VIEW_PATH.licenses })}
        />
        <KpiCard
          icon="card"
          label="Pendapatan Berisiko"
          value={rp(kpis.atRisk)}
          sub={`${kpis.overdue} nunggak · ${kpis.late} telat`}
          accent="var(--warn)"
          onClick={() => navigate({ to: VIEW_PATH.billing })}
        />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 16 }}>
        <Card>
          <SectionTitle
            sub="Klik node untuk detail"
            right={
              <Btn size="sm" variant="ghost" icon="external" onClick={() => navigate({ to: VIEW_PATH.map })}>
                Perbesar
              </Btn>
            }
          >
            Server Locations
          </SectionTitle>
          <ServerMapClient instances={list} height={326} onPick={openInst} />
        </Card>
        <Card style={{ display: 'flex', flexDirection: 'column' }}>
          <SectionTitle
            right={
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: 'var(--crit)',
                  background: 'var(--crit-bg)',
                  padding: '2px 8px',
                  borderRadius: 999,
                }}
              >
                {attention.length}
              </span>
            }
          >
            Perlu Perhatian
          </SectionTitle>
          <div style={{ flex: 1, overflow: 'auto', margin: '0 -6px' }}>
            {attention.map((i) => (
              <AttentionRow key={i.id} inst={i} onClick={() => openInst(i)} />
            ))}
          </div>
        </Card>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 16 }}>
        <Card>
          <SectionTitle
            sub="8 alert terbaru"
            right={
              <Btn size="sm" variant="ghost" onClick={() => navigate({ to: VIEW_PATH.alerts })}>
                Semua alert
              </Btn>
            }
          >
            Recent Alerts
          </SectionTitle>
          <div>
            {alerts.slice(0, 5).map((a, i) => (
              <AlertRow key={i} a={a} />
            ))}
          </div>
        </Card>
        <Card>
          <SectionTitle
            right={
              <Btn size="sm" variant="ghost" onClick={() => navigate({ to: VIEW_PATH.billing })}>
                Detail
              </Btn>
            }
          >
            Revenue
          </SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>Monthly Recurring Revenue</div>
              <div
                style={{
                  fontFamily: 'var(--f-display)',
                  fontWeight: 600,
                  fontSize: 30,
                  color: 'var(--ink)',
                  letterSpacing: '-0.02em',
                }}
              >
                {rpFull(kpis.mrr)}
              </div>
            </div>
            <div style={{ height: 1, background: 'var(--line-2)' }} />
            {(
              [
                ['Lunas', kpis.mrr - kpis.atRisk, 'var(--ok)'],
                ['Berisiko (telat/nunggak)', kpis.atRisk, 'var(--crit)'],
              ] as const
            ).map(([t, v, c]) => (
              <div key={t} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, color: 'var(--ink-2)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
                  {t}
                </span>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                  {rpFull(v)}
                </span>
              </div>
            ))}
            <div style={{ height: 9, borderRadius: 999, overflow: 'hidden', display: 'flex', background: 'var(--line-2)' }}>
              <div style={{ width: ((kpis.mrr - kpis.atRisk) / kpis.mrr) * 100 + '%', background: 'var(--ok)' }} />
              <div style={{ flex: 1, background: 'var(--crit)' }} />
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
