/** White topbar with title/sub, ⌘K search, Live pill, refresh, bell. */
import { useRouterState } from '@tanstack/react-router'
import { useHotkeys } from '@mantine/hooks'
import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Icon } from './Icon'
import { IconBtn } from './primitives'
import { VIEW_PATH, VIEW_TITLES, type ViewId } from './nav'
import { useUI } from '~/store/ui'

const PATH_VIEW: Record<string, ViewId> = Object.fromEntries(
  Object.entries(VIEW_PATH).map(([k, v]) => [v, k as ViewId]),
) as Record<string, ViewId>

export function Topbar() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const view = PATH_VIEW[path] ?? 'overview'
  const [t, sub] = VIEW_TITLES[view] ?? VIEW_TITLES.overview
  const query = useUI((s) => s.query)
  const setQuery = useUI((s) => s.setQuery)
  const inputRef = useRef<HTMLInputElement>(null)
  const qc = useQueryClient()

  useHotkeys([['mod+K', () => inputRef.current?.focus()]])
  // keep focus stable when navigating
  useEffect(() => {}, [view])

  return (
    <header
      style={{
        height: 62,
        flexShrink: 0,
        background: 'var(--surface)',
        borderBottom: '1px solid var(--line)',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '0 22px',
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 16.5, color: 'var(--ink)', lineHeight: 1.1 }}>
          {t}
        </div>
        <div
          style={{ fontSize: 12, color: 'var(--ink-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
        >
          {sub}
        </div>
      </div>
      <div style={{ flex: 1 }} />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'var(--surface-2)',
          border: '1px solid var(--line)',
          borderRadius: 9,
          padding: '0 11px',
          height: 38,
          width: 270,
        }}
      >
        <Icon name="search" size={16} style={{ color: 'var(--ink-3)' }} />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari instance, PT, domain…"
          style={{
            flex: 1,
            border: 'none',
            background: 'transparent',
            outline: 'none',
            fontSize: 13,
            color: 'var(--ink)',
            fontFamily: 'var(--f-sans)',
          }}
        />
        <kbd
          style={{
            fontSize: 10.5,
            color: 'var(--ink-3)',
            border: '1px solid var(--line)',
            borderRadius: 5,
            padding: '1px 5px',
            fontFamily: 'var(--f-mono)',
          }}
        >
          ⌘K
        </kbd>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          padding: '5px 10px 5px 8px',
          borderRadius: 999,
          background: 'var(--ok-bg)',
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: 'var(--ok)',
            boxShadow: '0 0 0 3px color-mix(in oklab,var(--ok) 22%,transparent)',
          }}
        />
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ok)' }}>Live</span>
      </div>
      <IconBtn name="refresh" title="Refresh" onClick={() => qc.invalidateQueries()} />
      <IconBtn name="bell" title="Alerts" />
    </header>
  )
}
