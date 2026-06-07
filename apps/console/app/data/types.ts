/** Domain types for Relay Tenant Guard (mirrors data.js shapes). */

export type Status = 'online' | 'degraded' | 'offline' | 'maintenance'
export type SubState = 'paid' | 'late' | 'overdue'
export type Integrity = 'ok' | 'mismatch' | 'clone'
export type Severity = 'critical' | 'warning' | 'info'

export interface Geo {
  x: number
  y: number
  lat: number
  lng: number
}

export interface Fingerprint {
  machine: string
  regDomain: string
  regIp: string
  curDomain: string
  curIp: string
  curMachine: string | null
}

export interface Instance {
  id: string
  app: string
  pt: string
  client: string
  clientId: string
  city: string
  geo: Geo
  env: string
  domain: string
  ip: string
  version: string
  latest: string
  outdated: boolean
  status: Status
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
  sub: SubState
  dueDays: number
  integrity: Integrity
  license: string
  fp: Fingerprint
  issued: string
  expires: string
  /** runtime override flag */
  blocked?: boolean
  acked?: boolean
}

export interface Client {
  pt: string
  short: string
  city: string
  apps: string[]
}

export interface Alert {
  type: string
  sev: Severity
  inst: string
  pt: string
  msg: string
  time: string
}

export interface Kpis {
  instances: number
  clients: number
  online: number
  offline: number
  maintenance: number
  overdue: number
  late: number
  integrity: number
  clones: number
  mrr: number
  atRisk: number
}

export interface Dataset {
  instances: Instance[]
  clients: Client[]
  alerts: Alert[]
  kpis: Kpis
  city: Record<string, Geo>
  latest: string
}

export interface OverridePatch {
  maintenance?: boolean
  blocked?: boolean
  acked?: boolean
}
