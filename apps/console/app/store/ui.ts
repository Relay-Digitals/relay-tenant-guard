/** Client-side UI state: search, instance overrides, drawer/preview/toast. */
import { create } from 'zustand'
import type { Instance, OverridePatch } from '~/data/types'

export interface ToastState {
  msg: string
  type: 'ok' | 'maint' | 'crit' | 'info'
}

export interface PreviewState {
  inst: Instance
  message: string
}

interface UIState {
  query: string
  setQuery: (q: string) => void

  /** local in-memory overrides applied on top of server instances */
  overrides: Record<string, OverridePatch>
  setOverride: (id: string, patch: OverridePatch) => void

  grace: number
  setGrace: (g: number) => void

  selId: string | null
  openInst: (i: Instance) => void
  closeDrawer: () => void

  preview: PreviewState | null
  openPreview: (inst: Instance, message?: string) => void
  closePreview: () => void

  toast: ToastState | null
  showToast: (msg: string, type: ToastState['type']) => void
}

let toastTimer: ReturnType<typeof setTimeout> | undefined

export const useUI = create<UIState>((set) => ({
  query: '',
  setQuery: (query) => set({ query }),

  overrides: {},
  setOverride: (id, patch) =>
    set((s) => ({ overrides: { ...s.overrides, [id]: { ...s.overrides[id], ...patch } } })),

  grace: 7,
  setGrace: (grace) => set({ grace }),

  selId: null,
  openInst: (i) => set({ selId: i.id }),
  closeDrawer: () => set({ selId: null }),

  preview: null,
  openPreview: (inst, message) =>
    set({
      preview: {
        inst,
        message:
          message ||
          `Aplikasi ${inst.app} sedang dalam pemeliharaan. Akses dipulihkan setelah tagihan langganan diselesaikan.`,
      },
    }),
  closePreview: () => set({ preview: null }),

  toast: null,
  showToast: (msg, type) => {
    set({ toast: { msg, type } })
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => set({ toast: null }), 2600)
  },
}))

/** Apply a local override patch on top of a server instance (port of applyOv). */
export function applyOv(inst: Instance, ov?: OverridePatch): Instance {
  if (!ov) return inst
  const o: Instance = { ...inst }
  if (ov.maintenance !== undefined) {
    o.maintenance = ov.maintenance
    o.status = ov.maintenance ? 'maintenance' : inst.maintenance ? 'online' : inst.status
  }
  if (ov.blocked) {
    o.blocked = true
    o.status = 'offline'
    o.integrity = 'clone'
  }
  if (ov.acked) o.acked = true
  return o
}
