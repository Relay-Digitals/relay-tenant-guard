/** Server Map view: large Leaflet map + per-city list. */
import { Icon } from '../Icon'
import { Card, SectionTitle } from '../primitives'
import { ServerMapClient } from '../ServerMap'
import { useFilteredInstances } from '~/lib/queries'
import { useUI } from '~/store/ui'
import type { Instance } from '~/data/types'

export function MapView() {
  const list = useFilteredInstances()
  const openInst = useUI((s) => s.openInst)
  const byCity: Record<string, Instance[]> = {}
  list.forEach((i) => {
    ;(byCity[i.city] = byCity[i.city] || []).push(i)
  })
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
      <Card>
        <ServerMapClient instances={list} height={560} large onPick={openInst} />
      </Card>
      <Card style={{ display: 'flex', flexDirection: 'column' }}>
        <SectionTitle>Per Lokasi</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, overflow: 'auto' }}>
          {Object.entries(byCity)
            .sort((a, b) => b[1].length - a[1].length)
            .map(([city, arr]) => {
              const off = arr.filter((i) => i.status === 'offline').length
              const issue = arr.filter((i) => i.integrity !== 'ok' || i.sub !== 'paid').length
              return (
                <div
                  key={city}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 6px', borderBottom: '1px solid var(--line-2)' }}
                >
                  <Icon name="pin" size={16} style={{ color: 'var(--brand)' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{city}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>
                      {arr.length} instance{off ? ` · ${off} offline` : ''}
                    </div>
                  </div>
                  {issue > 0 ? (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--crit)',
                        background: 'var(--crit-bg)',
                        padding: '2px 8px',
                        borderRadius: 999,
                      }}
                    >
                      {issue}
                    </span>
                  ) : (
                    <Icon name="check" size={16} style={{ color: 'var(--ok)' }} />
                  )}
                </div>
              )
            })}
        </div>
      </Card>
    </div>
  )
}
