/**
 * Relay Tenant Guard — mock dataset, ported verbatim from
 * `.design-reference/project/data.js`. Deterministic seeded generation so
 * numbers are stable across reloads. Used as the offline fallback for every
 * view before the backend is live.
 */
import type {
  Alert,
  Client,
  Dataset,
  Fingerprint,
  Geo,
  Instance,
  Integrity,
  Kpis,
  Status,
  SubState,
} from './types'

// ---- seeded PRNG (mulberry32) ----
function mulberry32(a: number) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rnd = mulberry32(20260604)
const pick = <T>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)]!
const between = (lo: number, hi: number) => lo + (hi - lo) * rnd()
const intB = (lo: number, hi: number) => Math.floor(between(lo, hi + 1))

// ---- geo (real lat/lng + stylized x/y fallback) ----
const CITY: Record<string, Geo> = {
  Jakarta: { x: 30.5, y: 66, lat: -6.2088, lng: 106.8456 },
  Tangerang: { x: 28, y: 65, lat: -6.1781, lng: 106.63 },
  Bekasi: { x: 32.5, y: 65, lat: -6.2349, lng: 106.9896 },
  Bandung: { x: 33, y: 70.5, lat: -6.9175, lng: 107.6191 },
  Semarang: { x: 40, y: 67.5, lat: -6.9667, lng: 110.4167 },
  Yogyakarta: { x: 39, y: 73, lat: -7.7956, lng: 110.3695 },
  Surabaya: { x: 46, y: 69.5, lat: -7.2575, lng: 112.7521 },
  Denpasar: { x: 52, y: 76, lat: -8.6705, lng: 115.2126 },
  Medan: { x: 14, y: 26, lat: 3.5952, lng: 98.6722 },
  Makassar: { x: 60, y: 64, lat: -5.1477, lng: 119.4327 },
  Singapore: { x: 22, y: 41, lat: 1.3521, lng: 103.8198 },
}

// ---- IP helpers ----
const ipv4 = () => `${intB(36, 180)}.${intB(0, 255)}.${intB(0, 255)}.${intB(2, 250)}`
const hexId = (n: number) =>
  Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(rnd() * 16)]).join('')
const machineId = () => `${hexId(8)}-${hexId(4)}-${hexId(4)}-${hexId(12)}`
const sparil = (n: number, lo: number, hi: number) =>
  Array.from({ length: n }, () => Math.round(between(lo, hi)))

// ---- client + app catalog ----
const CATALOG: Client[] = [
  { pt: 'PT Sinar Abadi Logistik', short: 'Sinar Abadi', city: 'Jakarta', apps: ['FleetTrack ERP', 'Gudang WMS'] },
  { pt: 'PT Garuda Retail Group', short: 'Garuda Retail', city: 'Bekasi', apps: ['RetailPOS', 'Loyalty Hub', 'Inventory Sync'] },
  { pt: 'PT Mitra Sehat Nusantara', short: 'Mitra Sehat', city: 'Surabaya', apps: ['Klinika HIS', 'Apotek POS'] },
  { pt: 'PT Anugrah Finansial', short: 'Anugrah', city: 'Jakarta', apps: ['LoanFlow', 'Collections Engine'] },
  { pt: 'PT Cahaya Edukasi', short: 'Cahaya Edukasi', city: 'Yogyakarta', apps: ['Kampus SIS', 'eLearning LMS'] },
  { pt: 'PT Bali Hospitality Group', short: 'Bali Hospitality', city: 'Denpasar', apps: ['Hotel PMS', 'Resto POS'] },
  { pt: 'PT Bumi Karya Konstruksi', short: 'Bumi Karya', city: 'Bandung', apps: ['ProjEx PM'] },
  { pt: 'PT Samudra Pangan', short: 'Samudra Pangan', city: 'Medan', apps: ['DistribusiKu', 'Sales Force'] },
  { pt: 'PT Niaga Digital', short: 'Niaga Digital', city: 'Tangerang', apps: ['eCommerce Core', 'Payment Gateway'] },
  { pt: 'PT Wahana Otomotif', short: 'Wahana Otomotif', city: 'Bekasi', apps: ['BengkelPro'] },
  { pt: 'CV Tirta Makmur', short: 'Tirta Makmur', city: 'Semarang', apps: ['Air Galon Distribusi'] },
  { pt: 'PT Sentosa Asuransi', short: 'Sentosa Asuransi', city: 'Makassar', apps: ['Polis Manager', 'Klaim Online'] },
]

const LATEST = '4.8.2'
const VERSIONS = ['4.8.2', '4.8.1', '4.7.0', '4.6.3', '4.5.1', '3.9.4']
const PLANS = [
  { plan: 'Enterprise', mrr: 18500000 },
  { plan: 'Business', mrr: 9500000 },
  { plan: 'Business', mrr: 7500000 },
  { plan: 'Standard', mrr: 4500000 },
  { plan: 'Standard', mrr: 3200000 },
]

interface Story {
  status?: Status
  integrity?: Integrity
  sub?: SubState
  dueDays?: number
  maintenance?: boolean
}
const STORY: Record<string, Story> = {
  'Garuda Retail|Inventory Sync': { status: 'offline', integrity: 'clone', sub: 'overdue', dueDays: -14, maintenance: false },
  'Anugrah|Collections Engine': { status: 'online', integrity: 'mismatch', sub: 'late', dueDays: 3 },
  'Bali Hospitality|Resto POS': { status: 'maintenance', integrity: 'ok', sub: 'overdue', dueDays: -9, maintenance: true },
  'Mitra Sehat|Apotek POS': { status: 'degraded', integrity: 'ok', sub: 'paid', dueDays: 12 },
  'Tirta Makmur|Air Galon Distribusi': { status: 'offline', integrity: 'ok', sub: 'overdue', dueDays: -21, maintenance: false },
  'Samudra Pangan|Sales Force': { status: 'online', integrity: 'mismatch', sub: 'late', dueDays: 1 },
  'Niaga Digital|Payment Gateway': { status: 'degraded', integrity: 'ok', sub: 'paid', dueDays: 20 },
  'Sentosa Asuransi|Klaim Online': { status: 'maintenance', integrity: 'ok', sub: 'overdue', dueDays: -6, maintenance: true },
}

const STATUS_POOL: Status[] = ['online', 'online', 'online', 'online', 'online', 'degraded', 'offline']
const SUB_POOL: SubState[] = ['paid', 'paid', 'paid', 'paid', 'late', 'paid']

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const instances: Instance[] = []
let n = 0
CATALOG.forEach((c, ci) => {
  c.apps.forEach((app) => {
    n++
    const key = `${c.short}|${app}`
    const story = STORY[key] || {}
    const status: Status = story.status || pick(STATUS_POOL)
    const sub: SubState = story.sub || pick(SUB_POOL)
    const dueDays =
      story.dueDays !== undefined
        ? story.dueDays
        : sub === 'late'
          ? intB(1, 6)
          : sub === 'overdue'
            ? -intB(2, 20)
            : intB(8, 28)
    const integrity: Integrity = story.integrity || 'ok'
    const maintenance = story.maintenance !== undefined ? story.maintenance : status === 'maintenance'
    const planObj = PLANS[ci % PLANS.length]!
    const ver = status === 'offline' ? pick(VERSIONS) : rnd() < 0.55 ? LATEST : pick(VERSIONS.slice(1))
    const regDomain = `${slug(app)}.${slug(c.short)}.co.id`
    const regIp = ipv4()
    const curDomain = integrity === 'clone' ? `${slug(app)}-staging.unknown-host.net` : regDomain
    const curIp = integrity === 'clone' || integrity === 'mismatch' ? ipv4() : regIp
    const online = status === 'online' || status === 'degraded'

    const fp: Fingerprint = {
      machine: machineId(),
      regDomain,
      regIp,
      curDomain,
      curIp,
      curMachine: integrity === 'clone' ? machineId() : null,
    }

    instances.push({
      id: `inst_${String(n).padStart(3, '0')}`,
      app,
      pt: c.pt,
      client: c.short,
      clientId: slug(c.short),
      city: c.city,
      geo: CITY[c.city]!,
      env: ci % 4 === 0 ? 'On-Premise (Client Server)' : ci % 4 === 1 ? 'Client VPS' : 'Self-Hosted (Our DC)',
      domain: regDomain,
      ip: curIp,
      version: ver,
      latest: LATEST,
      outdated: ver !== LATEST,
      status,
      maintenance,
      uptime: status === 'offline' ? between(40, 92) : between(98.2, 99.99),
      lastBeat:
        status === 'offline'
          ? `${intB(2, 36)} jam lalu`
          : status === 'maintenance'
            ? `${intB(1, 20)} mnt lalu`
            : `${intB(3, 55)} dtk lalu`,
      cpu: online ? intB(8, 78) : 0,
      ram: online ? intB(22, 86) : 0,
      disk: intB(35, 92),
      users: online ? intB(4, 320) : 0,
      respMs: sparil(24, status === 'degraded' ? 180 : 40, status === 'degraded' ? 520 : 220),
      plan: planObj.plan,
      mrr: planObj.mrr,
      sub,
      dueDays,
      integrity,
      license: `RTG-${hexId(4).toUpperCase()}-${hexId(4).toUpperCase()}-${hexId(4).toUpperCase()}`,
      fp,
      issued: '12 Jan 2025',
      expires: sub === 'overdue' ? 'Lewat tempo' : '11 Jan 2027',
    })
  })
})

// ---- alerts feed (derived + authored) ----
const alerts: Alert[] = [
  { type: 'clone', sev: 'critical', inst: 'Inventory Sync', pt: 'PT Garuda Retail Group', msg: 'Integrity mismatch — instance terdeteksi berjalan di host tak dikenal', time: '8 mnt lalu' },
  { type: 'offline', sev: 'critical', inst: 'Air Galon Distribusi', pt: 'CV Tirta Makmur', msg: 'Instance offline > 6 jam — heartbeat berhenti', time: '21 mnt lalu' },
  { type: 'overdue', sev: 'warning', inst: 'Resto POS', pt: 'PT Bali Hospitality Group', msg: 'Subscription nunggak 9 hari — grace period habis', time: '1 jam lalu' },
  { type: 'mismatch', sev: 'warning', inst: 'Collections Engine', pt: 'PT Anugrah Finansial', msg: 'IP server berubah dari yang terdaftar (fingerprint mismatch)', time: '2 jam lalu' },
  { type: 'maintenance', sev: 'info', inst: 'Klaim Online', pt: 'PT Sentosa Asuransi', msg: 'Layar maintenance diaktifkan otomatis (nunggak 6 hari)', time: '3 jam lalu' },
  { type: 'resource', sev: 'warning', inst: 'Apotek POS', pt: 'PT Mitra Sehat Nusantara', msg: 'Disk usage 88% — mendekati kapasitas', time: '5 jam lalu' },
  { type: 'version', sev: 'info', inst: 'FleetTrack ERP', pt: 'PT Sinar Abadi Logistik', msg: 'Versi 3.9.4 tertinggal 4 rilis dari 4.8.2', time: 'kemarin' },
  { type: 'overdue', sev: 'warning', inst: 'Inventory Sync', pt: 'PT Garuda Retail Group', msg: 'Invoice INV-2026-0418 jatuh tempo 14 hari lalu', time: 'kemarin' },
]

// ---- formatting helpers ----
export function rp(num: number): string {
  if (num >= 1e9) return 'Rp ' + (num / 1e9).toFixed(num % 1e9 === 0 ? 0 : 1) + ' M'
  if (num >= 1e6) return 'Rp ' + (num / 1e6).toFixed(num % 1e6 === 0 ? 0 : 1) + ' jt'
  return 'Rp ' + num.toLocaleString('id-ID')
}
export function rpFull(num: number): string {
  return 'Rp ' + num.toLocaleString('id-ID')
}

// ---- KPIs ----
const kpis: Kpis = {
  instances: instances.length,
  clients: CATALOG.length,
  online: instances.filter((i) => i.status === 'online' || i.status === 'degraded').length,
  offline: instances.filter((i) => i.status === 'offline').length,
  maintenance: instances.filter((i) => i.status === 'maintenance').length,
  overdue: instances.filter((i) => i.sub === 'overdue').length,
  late: instances.filter((i) => i.sub === 'late').length,
  integrity: instances.filter((i) => i.integrity !== 'ok').length,
  clones: instances.filter((i) => i.integrity === 'clone').length,
  mrr: instances.reduce((s, i) => s + i.mrr, 0),
  atRisk: instances.filter((i) => i.sub !== 'paid').reduce((s, i) => s + i.mrr, 0),
}

export const seed: Dataset = {
  instances,
  clients: CATALOG,
  alerts,
  kpis,
  city: CITY,
  latest: LATEST,
}

export default seed
