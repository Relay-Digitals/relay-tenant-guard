/**
 * Typed API client for the Relay Tenant Guard backend.
 *
 * The Go backend exposes one aggregate endpoint — `GET /v1/bootstrap` returning
 * `{ me, kpis, tenants, alerts, map, billing }` — whose shapes differ slightly
 * from the console's mock `Dataset`. This client fetches bootstrap once, maps
 * the backend payload onto the console's existing TS types (so nothing in the
 * views/components changes), and derives every per-view slice from it.
 *
 * Every method falls back to the bundled mock dataset (`app/data/seed.ts`) on
 * any error, so every view renders before/without the API.
 */
import seed, { rp, rpFull } from '~/data/seed'
import type { Alert, Client, Dataset, Geo, Instance, Kpis } from '~/data/types'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8090'

export { rp, rpFull }

// ── backend wire shapes (mirror services/api/internal/domain/*) ──────────────

interface BackendFingerprint {
  machine: string
  regDomain: string
  regIp: string
  curDomain: string
  curIp: string
  curMachine: string | null
}

/** Backend `tenants.Tenant` — maps ~1:1 onto the console `Instance`. */
interface BackendTenant {
  id: string
  app: string
  pt: string
  client: string
  clientId: string
  city: string
  env: string
  domain: string
  ip: string
  version: string
  latest: string
  outdated: boolean
  status: Instance['status']
  maintenance: boolean
  uptime: number
  lastBeat: string
  cpu: number
  ram: number
  disk: number
  users: number
  respMs: number[]
  plan: string
  mrr: number
  sub: Instance['sub']
  dueDays: number
  integrity: Instance['integrity']
  license: string
  fp: BackendFingerprint
  issued: string
  expires: string
  blocked: boolean
}

/** Backend `servermap.Point` — a per-city aggregate carrying geo. */
interface BackendMapPoint {
  id: string
  name: string
  city: string
  lat: number
  lng: number
  x: number
  y: number
  status: string
  count: number
  offline: number
  issues: number
}

interface BackendBootstrap {
  me: { name: string; role: string; email?: string }
  kpis: Kpis
  tenants: BackendTenant[]
  alerts: Alert[]
  map: BackendMapPoint[]
  billing: { mrr: number; atRisk: number; overdue: number; late: number }
}

// ── mappers ──────────────────────────────────────────────────────────────────

/** Map a backend Tenant onto the console's Instance, sourcing per-instance geo
 *  from the city→geo lookup built from the bootstrap `map` points. */
export function mapInstance(t: BackendTenant, cityGeo: Record<string, Geo>): Instance {
  return {
    id: t.id,
    app: t.app,
    pt: t.pt,
    client: t.client,
    clientId: t.clientId,
    city: t.city,
    geo: cityGeo[t.city] ?? seed.city[t.city] ?? { x: 0, y: 0, lat: 0, lng: 0 },
    env: t.env,
    domain: t.domain,
    ip: t.ip,
    version: t.version,
    latest: t.latest,
    outdated: t.outdated,
    status: t.status,
    maintenance: t.maintenance,
    uptime: t.uptime,
    lastBeat: t.lastBeat,
    cpu: t.cpu,
    ram: t.ram,
    disk: t.disk,
    users: t.users,
    respMs: t.respMs ?? [],
    plan: t.plan,
    mrr: t.mrr,
    sub: t.sub,
    dueDays: t.dueDays,
    integrity: t.integrity,
    license: t.license,
    fp: {
      machine: t.fp.machine,
      regDomain: t.fp.regDomain,
      regIp: t.fp.regIp,
      curDomain: t.fp.curDomain,
      curIp: t.fp.curIp,
      curMachine: t.fp.curMachine,
    },
    issued: t.issued,
    expires: t.expires,
    blocked: t.blocked,
  }
}

/** Build the console `Dataset` from the backend bootstrap payload. */
function mapDataset(b: BackendBootstrap): Dataset {
  // city → geo, sourced from the map aggregate points.
  const cityGeo: Record<string, Geo> = {}
  for (const p of b.map ?? []) {
    cityGeo[p.city] = { x: p.x, y: p.y, lat: p.lat, lng: p.lng }
  }

  const instances = (b.tenants ?? []).map((t) => mapInstance(t, cityGeo))

  // Derive the client catalog from the instances (the backend bootstrap does
  // not return a clients list; the console only needs pt/short/city/apps).
  const byClient = new Map<string, Client>()
  for (const i of instances) {
    const existing = byClient.get(i.pt)
    if (existing) {
      if (!existing.apps.includes(i.app)) existing.apps.push(i.app)
    } else {
      byClient.set(i.pt, { pt: i.pt, short: i.client, city: i.city, apps: [i.app] })
    }
  }

  const latest = instances.find((i) => i.latest)?.latest ?? seed.latest

  return {
    instances,
    clients: [...byClient.values()],
    alerts: b.alerts ?? [],
    kpis: b.kpis,
    city: Object.keys(cityGeo).length ? cityGeo : seed.city,
    latest,
  }
}

// ── bootstrap cache ───────────────────────────────────────────────────────────

let datasetPromise: Promise<Dataset> | null = null

/** Fetch + map the bootstrap dataset once; fall back to seed on any error. */
async function fetchDataset(): Promise<Dataset> {
  if (datasetPromise) return datasetPromise
  datasetPromise = (async () => {
    try {
      const res = await fetch(`${BASE}/v1/bootstrap`, {
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return mapDataset((await res.json()) as BackendBootstrap)
    } catch {
      // Backend not available — serve mock data so the UI is fully explorable.
      return seed
    }
  })()
  return datasetPromise
}

/** Generic request helper for non-bootstrap (mutation) endpoints. */
async function req<T>(path: string, fallback: () => T, init?: RequestInit): Promise<T> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      ...init,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()) as T
  } catch {
    return fallback()
  }
}

export interface Me {
  name: string
  role: string
}

export interface MaintenanceState {
  grace: number
  overrides: Record<string, never>
}

export const api = {
  /** Full mapped dataset (live bootstrap → seed fallback). */
  bootstrap: () => fetchDataset(),

  overview: async (): Promise<{ kpis: Kpis; instances: Instance[]; alerts: Alert[] }> => {
    const d = await fetchDataset()
    return { kpis: d.kpis, instances: d.instances, alerts: d.alerts }
  },

  tenants: async (): Promise<Instance[]> => (await fetchDataset()).instances,

  tenant: async (id: string): Promise<Instance | undefined> =>
    (await fetchDataset()).instances.find((i) => i.id === id),

  /** ServerMap aggregates cities itself, so it just needs the instance list. */
  map: async (): Promise<Instance[]> => (await fetchDataset()).instances,

  alerts: async (): Promise<Alert[]> => (await fetchDataset()).alerts,

  /** Bulk acknowledge — backend `POST /v1/alerts/ack`. */
  ackAlerts: () => req<{ ok: true }>('/v1/alerts/ack', () => ({ ok: true }), { method: 'POST' }),

  billing: async (): Promise<{ kpis: Kpis; instances: Instance[] }> => {
    const d = await fetchDataset()
    return { kpis: d.kpis, instances: d.instances }
  },

  licenses: async (): Promise<Instance[]> => (await fetchDataset()).instances,

  maintenance: () =>
    req<MaintenanceState>('/v1/maintenance', () => ({ grace: 7, overrides: {} })),

  /** Toggle remote maintenance — backend `POST /v1/maintenance/{tenantId}`. */
  toggleMaintenance: (id: string, on: boolean, message?: string) =>
    req<{ ok: true }>(`/v1/maintenance/${id}`, () => ({ ok: true }), {
      method: 'POST',
      body: JSON.stringify({ enabled: on, message }),
    }),

  /** Block/restore a tenant's license — backend `POST /v1/licenses/{id}/revoke`. */
  revokeLicense: (id: string, blocked: boolean) =>
    req<{ ok: true }>(`/v1/licenses/${id}/revoke`, () => ({ ok: true }), {
      method: 'POST',
      body: JSON.stringify({ blocked }),
    }),

  me: () => req<Me>('/v1/me', () => ({ name: 'Reza Pratama', role: 'IT Consultant · Admin' })),

  logout: () => req<{ ok: boolean }>('/v1/auth/logout', () => ({ ok: true }), { method: 'POST' }),
}

export type Api = typeof api
