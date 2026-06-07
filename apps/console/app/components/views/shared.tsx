/** Shared view widgets: KpiCard, AttentionRow, AlertRow. */
import type { ReactNode } from 'react'
import { Icon } from '../Icon'
import { Sparkline } from '../badges'
import { Btn, Card } from '../primitives'
import { SEV_META } from '../meta'
import type { Alert, Instance } from '~/data/types'

export function KpiCard({
  icon,
  label,
  value,
  sub,
  accent = 'var(--brand)',
  spark,
  onClick,
}: {
  icon: string
  label: string
  value: ReactNode
  sub?: ReactNode
  accent?: string
  spark?: number[]
  onClick?: () => void
}) {
  return (
    <Card pad={16} style={{ cursor: onClick ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }} onClick={onClick}>
        <span
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            display: 'grid',
            placeItems: 'center',
            background: 'color-mix(in oklab,' + accent + ' 12%,transparent)',
            color: accent,
          }}
        >
          <Icon name={icon} size={17} />
        </span>
        <span style={{ fontSize: 12.5, color: 'var(--ink-2)', fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <div
            style={{
              fontFamily: 'var(--f-display)',
              fontWeight: 600,
              fontSize: 27,
              letterSpacing: '-0.02em',
              color: 'var(--ink)',
              lineHeight: 1,
            }}
          >
            {value}
          </div>
          {sub && <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 5 }}>{sub}</div>}
        </div>
        {spark && <Sparkline data={spark} w={70} h={30} color={accent} />}
      </div>
    </Card>
  )
}

export function AttentionRow({ inst, onClick }: { inst: Instance; onClick: () => void }) {
  const reason: [string, string, string] =
    inst.integrity === 'clone'
      ? ['Clone terdeteksi', 'var(--crit)', 'octagon']
      : inst.status === 'offline'
        ? ['Offline', 'var(--crit)', 'wifiOff']
        : inst.sub === 'overdue'
          ? [`Nunggak ${Math.abs(inst.dueDays)} hari`, 'var(--crit)', 'card']
          : inst.integrity === 'mismatch'
            ? ['IP mismatch', 'var(--warn)', 'triangle']
            : inst.status === 'maintenance'
              ? ['Maintenance aktif', 'var(--maint)', 'wrench']
              : inst.sub === 'late'
                ? [`Telat ${inst.dueDays} hari`, 'var(--warn)', 'clock']
                : ['Degraded', 'var(--warn)', 'activity']
  return (
    <button
      onClick={onClick}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-2)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '10px 6px',
        border: 'none',
        borderBottom: '1px solid var(--line-2)',
        background: 'transparent',
        cursor: 'pointer',
        textAlign: 'left',
      }}
    >
      <span
        style={{
          width: 30,
          height: 30,
          borderRadius: 8,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          background: 'color-mix(in oklab,' + reason[1] + ' 12%,transparent)',
          color: reason[1],
        }}
      >
        <Icon name={reason[2]} size={16} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
        >
          {inst.app}
        </div>
        <div
          style={{ fontSize: 11.5, color: 'var(--ink-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
        >
          {inst.pt}
        </div>
      </div>
      <span style={{ fontSize: 11.5, fontWeight: 600, color: reason[1], whiteSpace: 'nowrap' }}>{reason[0]}</span>
      <Icon name="chevronR" size={15} style={{ color: 'var(--ink-3)' }} />
    </button>
  )
}

export function AlertRow({ a, onView }: { a: Alert; onView?: () => void }) {
  const m = SEV_META[a.sev]
  return (
    <div style={{ display: 'flex', gap: 12, padding: '12px 4px', borderBottom: '1px solid var(--line-2)' }}>
      <span
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          background: m.bg,
          color: m.c,
        }}
      >
        <Icon name={m.icon} size={17} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: 'var(--ink)', lineHeight: 1.4 }}>{a.msg}</div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 3 }}>
          <strong style={{ color: 'var(--ink-2)', fontWeight: 600 }}>{a.inst}</strong> · {a.pt} · {a.time}
        </div>
      </div>
      {onView && (
        <Btn size="sm" variant="ghost" onClick={onView}>
          Lihat
        </Btn>
      )}
    </div>
  )
}

export function sevRank(i: Instance) {
  return (
    (i.integrity === 'clone' ? 5 : 0) +
    (i.status === 'offline' ? 4 : 0) +
    (i.sub === 'overdue' ? 3 : 0) +
    (i.integrity === 'mismatch' ? 2 : 0) +
    (i.sub === 'late' ? 1 : 0)
  )
}
