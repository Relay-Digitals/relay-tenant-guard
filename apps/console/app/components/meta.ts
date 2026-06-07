/** Status / subscription / integrity / severity meta — CSS-var driven. */
import type { Integrity, Severity, Status, SubState } from '~/data/types'

export const STATUS_META: Record<Status, { label: string; c: string; bg: string; dot: string }> = {
  online: { label: 'Online', c: 'var(--ok)', bg: 'var(--ok-bg)', dot: 'var(--ok)' },
  degraded: { label: 'Degraded', c: 'var(--warn)', bg: 'var(--warn-bg)', dot: 'var(--warn)' },
  offline: { label: 'Offline', c: 'var(--crit)', bg: 'var(--crit-bg)', dot: 'var(--crit)' },
  maintenance: { label: 'Maintenance', c: 'var(--maint)', bg: 'var(--maint-bg)', dot: 'var(--maint)' },
}

export const SUB_META: Record<SubState, { label: string; c: string; bg: string }> = {
  paid: { label: 'Lunas', c: 'var(--ok)', bg: 'var(--ok-bg)' },
  late: { label: 'Telat', c: 'var(--warn)', bg: 'var(--warn-bg)' },
  overdue: { label: 'Nunggak', c: 'var(--crit)', bg: 'var(--crit-bg)' },
}

export const INTEG_META: Record<Integrity, { label: string; c: string; bg: string; icon: string }> = {
  ok: { label: 'Verified', c: 'var(--ok)', bg: 'var(--ok-bg)', icon: 'shield' },
  mismatch: { label: 'Mismatch', c: 'var(--warn)', bg: 'var(--warn-bg)', icon: 'triangle' },
  clone: { label: 'Clone!', c: 'var(--crit)', bg: 'var(--crit-bg)', icon: 'octagon' },
}

export const SEV_META: Record<Severity, { c: string; bg: string; icon: string }> = {
  critical: { c: 'var(--crit)', bg: 'var(--crit-bg)', icon: 'octagon' },
  warning: { c: 'var(--warn)', bg: 'var(--warn-bg)', icon: 'triangle' },
  info: { c: 'var(--brand)', bg: 'var(--brand-bg)', icon: 'bell' },
}
