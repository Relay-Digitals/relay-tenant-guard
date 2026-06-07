/** TanStack Query hooks + derived instance selectors with override/search. */
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { api } from './api'
import { applyOv, useUI } from '~/store/ui'
import seed from '~/data/seed'
import type { Instance, Kpis } from '~/data/types'

export function useBootstrap() {
  return useQuery({ queryKey: ['bootstrap'], queryFn: api.bootstrap, initialData: seed })
}

export function useTenantsQuery() {
  return useQuery({ queryKey: ['tenants'], queryFn: api.tenants, initialData: seed.instances })
}

export function useAlertsQuery() {
  return useQuery({ queryKey: ['alerts'], queryFn: api.alerts, initialData: seed.alerts })
}

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: api.me,
    initialData: { name: 'Reza Pratama', role: 'IT Consultant · Admin' },
  })
}

/** All instances with local overrides applied. */
export function useInstances(): Instance[] {
  const { data } = useTenantsQuery()
  const overrides = useUI((s) => s.overrides)
  return useMemo(() => (data ?? []).map((i) => applyOv(i, overrides[i.id])), [data, overrides])
}

/** Instances filtered by the topbar search query. */
export function useFilteredInstances(): Instance[] {
  const all = useInstances()
  const query = useUI((s) => s.query)
  return useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return all
    return all.filter((i) =>
      [i.app, i.pt, i.client, i.fp.curDomain, i.ip, i.city].join(' ').toLowerCase().includes(q),
    )
  }, [all, query])
}

/** KPIs recomputed from the (override-aware) instance list. */
export function useKpis(): Kpis {
  const all = useInstances()
  return useMemo(() => {
    const online = all.filter((i) => i.status === 'online' || i.status === 'degraded').length
    return {
      instances: all.length,
      clients: new Set(all.map((i) => i.pt)).size,
      online,
      offline: all.filter((i) => i.status === 'offline').length,
      maintenance: all.filter((i) => i.status === 'maintenance').length,
      overdue: all.filter((i) => i.sub === 'overdue').length,
      late: all.filter((i) => i.sub === 'late').length,
      integrity: all.filter((i) => i.integrity !== 'ok').length,
      clones: all.filter((i) => i.integrity === 'clone').length,
      mrr: all.reduce((s, i) => s + i.mrr, 0),
      atRisk: all.filter((i) => i.sub !== 'paid').reduce((s, i) => s + i.mrr, 0),
    }
  }, [all])
}

export function findByName(all: Instance[], name: string): Instance | undefined {
  return all.find((i) => i.app === name)
}
