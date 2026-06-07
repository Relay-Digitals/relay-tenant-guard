/** NAV groups + VIEW_TITLES, ported from web-shell.jsx. Routes use the view ids. */

export type ViewId =
  | 'overview'
  | 'tenants'
  | 'map'
  | 'alerts'
  | 'billing'
  | 'licenses'
  | 'maintenance'
  | 'settings'

export interface NavItem {
  id: ViewId
  label: string
  icon: string
}

export const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: 'Monitoring',
    items: [
      { id: 'overview', label: 'Overview', icon: 'grid' },
      { id: 'tenants', label: 'Tenants', icon: 'server' },
      { id: 'map', label: 'Server Map', icon: 'map' },
      { id: 'alerts', label: 'Alerts', icon: 'bell' },
    ],
  },
  {
    group: 'Revenue',
    items: [
      { id: 'billing', label: 'Billing', icon: 'card' },
      { id: 'licenses', label: 'Lisensi & Integrity', icon: 'key' },
    ],
  },
  {
    group: 'Control',
    items: [{ id: 'maintenance', label: 'Maintenance', icon: 'wrench' }],
  },
]

export const VIEW_TITLES: Record<ViewId, [string, string]> = {
  overview: ['Overview', 'Pantauan menyeluruh seluruh deployment client'],
  tenants: ['Tenants', 'Semua instance aplikasi yang ter-deploy'],
  map: ['Server Map', 'Sebaran lokasi server & status real-time'],
  alerts: ['Alerts', 'Notifikasi integrity, uptime & pembayaran'],
  billing: ['Billing', 'Langganan, MRR & pendapatan berisiko'],
  licenses: ['Lisensi & Integrity', 'Fingerprint, lisensi & deteksi clone'],
  maintenance: ['Maintenance Control', 'Kendali layar maintenance jarak jauh'],
  settings: ['Settings', 'Konfigurasi workspace'],
}

/** Route path per view id. */
export const VIEW_PATH: Record<ViewId, string> = {
  overview: '/',
  tenants: '/tenants',
  map: '/map',
  alerts: '/alerts',
  billing: '/billing',
  licenses: '/licenses',
  maintenance: '/maintenance',
  settings: '/settings',
}
