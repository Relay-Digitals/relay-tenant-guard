/** Alerts view: severity tabs + alert feed; "Lihat" opens the named instance. */
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Btn, Card } from '../primitives'
import { AlertRow } from './shared'
import { api } from '~/lib/api'
import { useAlertsQuery, useInstances, findByName } from '~/lib/queries'
import { useUI } from '~/store/ui'
import type { Severity } from '~/data/types'

type SevFilter = 'all' | Severity

export function AlertsView() {
  const all = useInstances()
  const openInst = useUI((s) => s.openInst)
  const showToast = useUI((s) => s.showToast)
  const alertsAll = useAlertsQuery().data
  const qc = useQueryClient()
  const [sev, setSev] = useState<SevFilter>('all')
  const alerts = alertsAll.filter((a) => sev === 'all' || a.sev === sev)

  const openByName = (name: string) => {
    const f = findByName(all, name)
    if (f) openInst(f)
  }

  /** Acknowledge all alerts on the server, then re-fetch so acked ones drop. */
  const ackAll = async () => {
    showToast('Semua alert ditandai dibaca', 'ok')
    try {
      await api.ackAlerts()
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['alerts'] }),
        qc.invalidateQueries({ queryKey: ['bootstrap'] }),
      ])
    } catch {
      showToast('Gagal sinkron ke server', 'crit')
    }
  }

  const Tab = ({ v, n }: { v: SevFilter; n: string }) => (
    <button
      onClick={() => setSev(v)}
      style={{
        padding: '7px 14px',
        borderRadius: 8,
        border: 'none',
        cursor: 'pointer',
        background: sev === v ? 'var(--ink)' : 'transparent',
        color: sev === v ? '#fff' : 'var(--ink-2)',
        fontSize: 13,
        fontWeight: 600,
        fontFamily: 'var(--f-sans)',
      }}
    >
      {n}
    </button>
  )

  return (
    <Card>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
        <Tab v="all" n="Semua" />
        <Tab v="critical" n="Critical" />
        <Tab v="warning" n="Warning" />
        <Tab v="info" n="Info" />
        <div style={{ flex: 1 }} />
        <Btn size="sm" variant="ghost" icon="check" onClick={() => void ackAll()}>
          Tandai semua dibaca
        </Btn>
      </div>
      <div>
        {alerts.map((a, i) => (
          <AlertRow key={i} a={a} onView={() => openByName(a.inst)} />
        ))}
      </div>
    </Card>
  )
}
