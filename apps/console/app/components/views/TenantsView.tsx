/** Tenants view: filterable, optionally PT-grouped table of app instances. */
import { Fragment, useState } from 'react'
import { Icon } from '../Icon'
import { Avatar, IntegrityBadge, StatusDot, SubBadge } from '../badges'
import { Card, Mono } from '../primitives'
import { rp } from '~/lib/api'
import { useFilteredInstances } from '~/lib/queries'
import { useUI } from '~/store/ui'
import type { Instance, Status, SubState } from '~/data/types'

type StatusFilter = 'all' | Status | 'issues'
type SubFilter = 'all' | SubState

function Chip<T extends string>({
  v,
  set,
  val,
  children,
}: {
  v: T
  set: (val: T) => void
  val: T
  children: React.ReactNode
}) {
  return (
    <button
      onClick={() => set(val)}
      style={{
        padding: '6px 12px',
        borderRadius: 8,
        border: '1px solid ' + (v === val ? 'var(--brand)' : 'var(--line)'),
        background: v === val ? 'var(--brand-bg)' : 'var(--surface)',
        color: v === val ? 'var(--brand)' : 'var(--ink-2)',
        fontSize: 12.5,
        fontWeight: 600,
        cursor: 'pointer',
        fontFamily: 'var(--f-sans)',
      }}
    >
      {children}
    </button>
  )
}

function TenantRow({ i, onClick }: { i: Instance; onClick: () => void }) {
  return (
    <tr
      onClick={onClick}
      style={{ cursor: 'pointer', borderBottom: '1px solid var(--line-2)' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-2)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <td style={{ padding: '12px 14px', paddingRight: 0 }}>
        <StatusDot status={i.status} pulse />
      </td>
      <td style={{ padding: '12px 14px' }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>{i.app}</div>
        <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{i.env}</div>
      </td>
      <td style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar name={i.pt} size={22} />
          <span style={{ fontSize: 12.5, color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>{i.client}</span>
        </div>
      </td>
      <td style={{ padding: '12px 14px', fontSize: 12.5, color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Icon name="pin" size={13} style={{ color: 'var(--ink-3)' }} />
          {i.city}
        </span>
      </td>
      <td style={{ padding: '12px 14px' }}>
        <Mono style={{ fontSize: 11.5, color: i.integrity === 'clone' ? 'var(--crit)' : 'var(--ink-2)' }}>
          {i.fp.curDomain}
        </Mono>
        <div>
          <Mono style={{ fontSize: 11, color: 'var(--ink-3)' }}>{i.ip}</Mono>
        </div>
      </td>
      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
        <Mono style={{ color: 'var(--ink)' }}>{i.version}</Mono>
        {i.outdated && (
          <span
            style={{
              marginLeft: 6,
              fontSize: 10,
              fontWeight: 700,
              color: 'var(--warn)',
              background: 'var(--warn-bg)',
              padding: '1px 5px',
              borderRadius: 4,
            }}
          >
            lama
          </span>
        )}
      </td>
      <td style={{ padding: '12px 14px', textAlign: 'right', fontFamily: 'var(--f-mono)', fontSize: 12.5, color: 'var(--ink-2)' }}>
        {i.users || '—'}
      </td>
      <td style={{ padding: '12px 14px' }}>
        <SubBadge sub={i.sub} size="sm" />
      </td>
      <td style={{ padding: '12px 14px' }}>
        <IntegrityBadge integrity={i.integrity} size="sm" />
      </td>
      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
        <Icon name="chevronR" size={16} style={{ color: 'var(--ink-3)' }} />
      </td>
    </tr>
  )
}

const HEADS = ['', 'Instance / App', 'Client (PT)', 'Lokasi', 'Endpoint', 'Versi', 'User', 'Langganan', 'Integrity', '']

export function TenantsView() {
  const list = useFilteredInstances()
  const openInst = useUI((s) => s.openInst)
  const [fStatus, setFStatus] = useState<StatusFilter>('all')
  const [fSub, setFSub] = useState<SubFilter>('all')
  const [grouped, setGrouped] = useState(true)

  const filtered = list.filter(
    (i) =>
      (fStatus === 'all' ||
        (fStatus === 'issues'
          ? i.status === 'offline' || i.status === 'degraded' || i.status === 'maintenance'
          : i.status === fStatus)) &&
      (fSub === 'all' || i.sub === fSub),
  )

  const groups: Record<string, Instance[]> = {}
  filtered.forEach((i) => {
    ;(groups[i.pt] = groups[i.pt] || []).push(i)
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Chip v={fStatus} set={setFStatus} val="all">
          Semua status
        </Chip>
        <Chip v={fStatus} set={setFStatus} val="online">
          Online
        </Chip>
        <Chip v={fStatus} set={setFStatus} val="offline">
          Offline
        </Chip>
        <Chip v={fStatus} set={setFStatus} val="maintenance">
          Maintenance
        </Chip>
        <span style={{ width: 1, height: 22, background: 'var(--line)', margin: '0 4px' }} />
        <Chip v={fSub} set={setFSub} val="all">
          Semua langganan
        </Chip>
        <Chip v={fSub} set={setFSub} val="overdue">
          Nunggak
        </Chip>
        <Chip v={fSub} set={setFSub} val="late">
          Telat
        </Chip>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>{filtered.length} instance</span>
        <button
          onClick={() => setGrouped(!grouped)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '6px 12px',
            borderRadius: 8,
            border: '1px solid var(--line)',
            background: grouped ? 'var(--brand-bg)' : 'var(--surface)',
            color: grouped ? 'var(--brand)' : 'var(--ink-2)',
            fontSize: 12.5,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'var(--f-sans)',
          }}
        >
          <Icon name="building" size={15} /> Group per PT
        </button>
      </div>
      <Card pad={0} style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 940 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)' }}>
                {HEADS.map((h, i) => (
                  <th
                    key={i}
                    style={{
                      textAlign: i === 6 ? 'right' : 'left',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '.04em',
                      textTransform: 'uppercase',
                      color: 'var(--ink-3)',
                      padding: '11px 14px',
                      borderBottom: '1px solid var(--line)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grouped
                ? Object.entries(groups).map(([pt, arr]) => (
                    <Fragment key={pt}>
                      <tr>
                        <td
                          colSpan={10}
                          style={{ background: 'var(--surface-2)', padding: '7px 14px', borderBottom: '1px solid var(--line)' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            <Avatar name={pt} size={22} />
                            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink)' }}>{pt}</span>
                            <span style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>
                              · {arr.length} aplikasi · {rp(arr.reduce((s, x) => s + x.mrr, 0))}/bln
                            </span>
                          </div>
                        </td>
                      </tr>
                      {arr.map((i) => (
                        <TenantRow key={i.id} i={i} onClick={() => openInst(i)} />
                      ))}
                    </Fragment>
                  ))
                : filtered.map((i) => <TenantRow key={i.id} i={i} onClick={() => openInst(i)} />)}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
