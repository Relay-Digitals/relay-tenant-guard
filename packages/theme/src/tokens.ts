/**
 * Relay Tenant Guard design tokens — extracted verbatim from the Claude Design
 * prototype (`.design-reference/project/ui.jsx` + the HTML `:root`).
 * Warm cream surfaces, amber brand, navy sidebar.
 */
export const colors = {
  bg: '#F3EEE3',
  surface: '#FFFFFF',
  surface2: '#F7F2E8',
  ink: '#14161C',
  ink2: '#585E68',
  ink3: '#948F84',
  line: '#E9E2D3',
  line2: '#F1ECDF',

  navy: '#16171C',
  navy2: '#21232B',

  brand: '#BE6E16',
  brandInk: '#99560E',
  brandBg: '#FBEFD6',
  orange: '#EDA233',
  rust: '#BC4B1A',

  ok: '#2E885A',
  okBg: '#E4F1E5',
  warn: '#B07C12',
  warnBg: '#F8EDD0',
  crit: '#CF3A33',
  critBg: '#FBE6E0',
  maint: '#6E5AC6',
  maintBg: '#ECE7FA',
} as const

/** Device status meta (Online / Degraded / Offline / Maintenance). */
export const statusMeta = {
  online: { label: 'Online', c: colors.ok, bg: colors.okBg },
  degraded: { label: 'Degraded', c: colors.warn, bg: colors.warnBg },
  offline: { label: 'Offline', c: colors.crit, bg: colors.critBg },
  maintenance: { label: 'Maintenance', c: colors.maint, bg: colors.maintBg },
} as const

/** Subscription state (Lunas / Telat / Nunggak). */
export const subMeta = {
  paid: { label: 'Lunas', c: colors.ok, bg: colors.okBg },
  late: { label: 'Telat', c: colors.warn, bg: colors.warnBg },
  overdue: { label: 'Nunggak', c: colors.crit, bg: colors.critBg },
} as const

/** Integrity / anti-clone state. */
export const integrityMeta = {
  ok: { label: 'Verified', c: colors.ok, bg: colors.okBg, icon: 'shield' },
  mismatch: { label: 'Mismatch', c: colors.warn, bg: colors.warnBg, icon: 'triangle' },
  clone: { label: 'Clone!', c: colors.crit, bg: colors.critBg, icon: 'octagon' },
} as const

export const radius = { card: 18, base: 11, sm: 8 }
export const shadow = {
  card: '0 1px 2px rgba(40,30,12,.04), 0 2px 8px rgba(40,30,12,.05)',
  pop: '0 16px 40px rgba(30,22,8,.16), 0 2px 6px rgba(30,22,8,.08)',
}

export const fontDisplay = "'Hanken Grotesk', system-ui, sans-serif"
export const fontSans = "'Hanken Grotesk', system-ui, sans-serif"
export const fontSerif = "'Newsreader', Georgia, serif"
export const fontMono = "'IBM Plex Mono', ui-monospace, monospace"

/** IDR currency formatter. */
export function fmtIDR(n: number, opts: { compact?: boolean } = {}): string {
  if (opts.compact && Math.abs(n) >= 1_000_000)
    return `Rp ${(n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
  return `Rp ${n.toLocaleString('id-ID')}`
}
