import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { Sidebar } from '~/components/Sidebar'
import { Topbar } from '~/components/Topbar'
import { Overlays } from '~/components/Overlays'
import type { Me } from '~/lib/api'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8090'
const LANDING = import.meta.env.VITE_LANDING_URL ?? 'http://localhost:3000'

export const Route = createFileRoute('/_app')({
  /**
   * Auth guard. The session cookie is httpOnly and scoped to the API origin
   * (cross-port, same-site), so it is only present in the *browser*. During SSR
   * the Start server has no cookie — we skip the check there and let the client
   * re-run beforeLoad on hydration. On 401 we bounce to the landing login.
   */
  beforeLoad: async (): Promise<{ me: Me | null }> => {
    if (typeof window === 'undefined') return { me: null }
    try {
      const res = await fetch(`${BASE}/v1/me`, {
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
      })
      if (res.status === 401) {
        window.location.href = `${LANDING}/login`
        throw redirect({ href: `${LANDING}/login` })
      }
      if (!res.ok) return { me: null }
      const me = (await res.json()) as Me
      return { me }
    } catch (err) {
      // A thrown redirect must propagate; network errors fall through to render.
      if (err && typeof err === 'object' && 'href' in err) throw err
      return { me: null }
    }
  },
  component: AppLayout,
})

/**
 * Full-bleed shell — fills the viewport (no browser/device frame). Sidebar +
 * Topbar wrap the active view; the drawer/preview/toast overlays mount on top
 * of the scrolling content area.
 */
function AppLayout() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        background: 'var(--bg)',
        fontFamily: 'var(--f-sans)',
        color: 'var(--ink)',
        overflow: 'hidden',
      }}
    >
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Topbar />
        <div style={{ position: 'relative', flex: 1, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, overflow: 'auto', padding: 22 }}>
            <Outlet />
          </div>
        </div>
      </div>
      {/* Drawer / maintenance-preview / toast overlay the entire shell
          (backdrop dims the sidebar too) — matches the reference WebApp. */}
      <Overlays />
    </div>
  )
}
