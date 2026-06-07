/** Navy sidebar with amber active accent — ported from web-shell.jsx Sidebar. */
import { Link, useRouterState } from '@tanstack/react-router'
import { useState } from 'react'
import { Wordmark } from './Brand'
import { Icon } from './Icon'
import { Avatar } from './badges'
import { NAV, VIEW_PATH, type ViewId } from './nav'
import { useKpis, useMe } from '~/lib/queries'
import { api } from '~/lib/api'

const LANDING = import.meta.env.VITE_LANDING_URL ?? 'http://localhost:3000'

/** Log out on the backend, then bounce to the landing login. */
async function handleLogout() {
  try {
    await api.logout()
  } finally {
    if (typeof window !== 'undefined') window.location.href = `${LANDING}/login`
  }
}

function NavButton({ id, label, icon, badge }: { id: ViewId; label: string; icon: string; badge?: number }) {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const active = path === VIEW_PATH[id]
  const [h, setH] = useState(false)
  return (
    <Link
      to={VIEW_PATH[id]}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '8px 10px',
        marginBottom: 2,
        borderRadius: 9,
        textDecoration: 'none',
        textAlign: 'left',
        background: active ? 'rgba(237,162,51,.20)' : h ? 'rgba(255,255,255,.05)' : 'transparent',
        color: active ? '#fff' : 'rgba(255,255,255,.66)',
        fontSize: 13.5,
        fontWeight: active ? 600 : 500,
        fontFamily: 'var(--f-sans)',
        position: 'relative',
        transition: 'background .12s',
      }}
    >
      {active && (
        <span
          style={{ position: 'absolute', left: -12, top: 8, bottom: 8, width: 3, borderRadius: 3, background: 'var(--brand)' }}
        />
      )}
      <Icon name={icon} size={17} stroke={active ? 2.2 : 1.9} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge && badge > 0 ? (
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            color: '#fff',
            background: id === 'billing' ? 'var(--warn)' : 'var(--crit)',
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            display: 'grid',
            placeItems: 'center',
            padding: '0 5px',
          }}
        >
          {badge}
        </span>
      ) : null}
    </Link>
  )
}

export function Sidebar() {
  const kpis = useKpis()
  const me = useMe().data
  const path = useRouterState({ select: (s) => s.location.pathname })
  const settingsActive = path === VIEW_PATH.settings
  const badges: Partial<Record<ViewId, number>> = {
    alerts: kpis.offline + kpis.clones,
    maintenance: kpis.maintenance,
    billing: kpis.overdue + kpis.late,
  }
  return (
    <aside
      style={{
        width: 232,
        background: 'var(--navy)',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        borderRight: '1px solid rgba(255,255,255,.06)',
      }}
    >
      <div style={{ padding: '18px 18px 16px' }}>
        <Wordmark light />
      </div>
      <nav style={{ flex: 1, overflow: 'auto', padding: '4px 12px' }}>
        {NAV.map((sec) => (
          <div key={sec.group} style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '.14em',
                color: 'rgba(255,255,255,.34)',
                padding: '0 10px 7px',
                textTransform: 'uppercase',
              }}
            >
              {sec.group}
            </div>
            {sec.items.map((it) => (
              <NavButton key={it.id} id={it.id} label={it.label} icon={it.icon} badge={badges[it.id]} />
            ))}
          </div>
        ))}
      </nav>
      <div style={{ padding: 12, borderTop: '1px solid rgba(255,255,255,.07)' }}>
        <Link
          to={VIEW_PATH.settings}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            padding: '8px 10px',
            borderRadius: 9,
            textDecoration: 'none',
            background: settingsActive ? 'rgba(255,255,255,.08)' : 'transparent',
            color: 'rgba(255,255,255,.66)',
            fontSize: 13.5,
            fontWeight: 500,
            fontFamily: 'var(--f-sans)',
            marginBottom: 6,
          }}
        >
          <Icon name="settings" size={17} /> Settings
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 6px' }}>
          <Avatar name={me.name} size={32} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {me.name}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.45)' }}>{me.role}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar"
            title="Keluar"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 4,
              border: 'none',
              borderRadius: 7,
              background: 'transparent',
              color: 'rgba(255,255,255,.4)',
              cursor: 'pointer',
            }}
          >
            <Icon name="logout" size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}
