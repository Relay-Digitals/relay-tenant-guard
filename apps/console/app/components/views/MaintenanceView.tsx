/** Maintenance Control view: per-instance remote maintenance toggles + grace. */
import { useQueryClient } from '@tanstack/react-query'
import { Icon } from '../Icon'
import { StatusDot } from '../badges'
import { Btn, Card, SectionTitle, Toggle } from '../primitives'
import { api } from '~/lib/api'
import { useFilteredInstances } from '~/lib/queries'
import { useUI } from '~/store/ui'

export function MaintenanceView() {
  const list = useFilteredInstances()
  const grace = useUI((s) => s.grace)
  const setGrace = useUI((s) => s.setGrace)
  const setOverride = useUI((s) => s.setOverride)
  const openPreview = useUI((s) => s.openPreview)
  const toast = useUI((s) => s.showToast)
  const qc = useQueryClient()

  /** Optimistic local flip + persist to backend, then re-sync from server. */
  const toggleMaint = async (id: string, app: string, on: boolean) => {
    setOverride(id, { maintenance: on })
    toast(on ? `Layar maintenance AKTIF untuk ${app}` : `${app} kembali online`, on ? 'maint' : 'ok')
    try {
      await api.toggleMaintenance(id, on)
      // Backend flips the tenant's status; re-fetch so the UI reflects the server.
      // The overview/KPIs derive from these queries, so they re-sync too.
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['bootstrap'] }),
        qc.invalidateQueries({ queryKey: ['tenants'] }),
      ])
    } catch {
      // Keep the optimistic state; just surface a subtle failure hint.
      toast('Gagal sinkron ke server — perubahan hanya lokal', 'crit')
    }
  }

  const active = list.filter((i) => i.status === 'maintenance')
  const overdue = list.filter((i) => i.sub === 'overdue' && i.status !== 'maintenance')

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Card>
          <SectionTitle sub="Aktifkan / matikan layar maintenance dari jarak jauh per instance">
            Kendali Per Instance
          </SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {list.map((i) => (
              <div
                key={i.id}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 4px', borderBottom: '1px solid var(--line-2)' }}
              >
                <StatusDot status={i.status} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{i.app}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>
                    {i.client} ·{' '}
                    {i.sub === 'paid' ? 'Lunas' : i.sub === 'late' ? `Telat ${i.dueDays}h` : `Nunggak ${Math.abs(i.dueDays)}h`}
                  </div>
                </div>
                <Btn size="sm" variant="ghost" icon="eye" onClick={() => openPreview(i)}>
                  Preview
                </Btn>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      color: i.status === 'maintenance' ? 'var(--maint)' : 'var(--ink-3)',
                      width: 64,
                      textAlign: 'right',
                    }}
                  >
                    {i.status === 'maintenance' ? 'Maintenance' : 'Aktif'}
                  </span>
                  <Toggle
                    on={i.status === 'maintenance'}
                    color="var(--maint)"
                    onChange={(v) => void toggleMaint(i.id, i.app, v)}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Card>
          <SectionTitle sub="Otomatis aktifkan maintenance saat nunggak">Auto Grace Period</SectionTitle>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
            <span style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 40, color: 'var(--ink)' }}>{grace}</span>
            <span style={{ fontSize: 14, color: 'var(--ink-2)' }}>hari setelah jatuh tempo</span>
          </div>
          <input
            type="range"
            min="0"
            max="30"
            value={grace}
            onChange={(e) => setGrace(+e.target.value)}
            style={{ width: '100%', accentColor: 'var(--brand)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ink-3)', marginTop: 4 }}>
            <span>Langsung</span>
            <span>30 hari</span>
          </div>
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 10,
              background: 'var(--warn-bg)',
              fontSize: 12.5,
              color: 'var(--warn)',
              lineHeight: 1.5,
            }}
          >
            <Icon name="triangle" size={14} style={{ verticalAlign: -2, marginRight: 5 }} />
            <strong>{overdue.length} instance</strong> sudah lewat grace period &amp; akan otomatis masuk maintenance.
          </div>
        </Card>
        <Card>
          <SectionTitle>Sedang Maintenance</SectionTitle>
          {active.length === 0 ? (
            <div style={{ fontSize: 12.5, color: 'var(--ink-3)', padding: '8px 0' }}>
              Tidak ada instance dalam maintenance.
            </div>
          ) : (
            active.map((i) => (
              <div
                key={i.id}
                style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '9px 0', borderBottom: '1px solid var(--line-2)' }}
              >
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 7,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'var(--maint-bg)',
                    color: 'var(--maint)',
                  }}
                >
                  <Icon name="wrench" size={15} />
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink)' }}>{i.app}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{i.client}</div>
                </div>
                <Btn size="sm" variant="ghost" onClick={() => void toggleMaint(i.id, i.app, false)}>
                  Aktifkan
                </Btn>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  )
}
