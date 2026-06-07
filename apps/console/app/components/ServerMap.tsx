/**
 * Relay-themed Leaflet server map. Client-only: Leaflet needs `window`, so the
 * whole component is guarded behind a mount flag and `leaflet` is imported
 * dynamically inside the effect (never during SSR).
 */
import { useEffect, useRef, useState } from 'react'
import type { Map as LMap, LayerGroup } from 'leaflet'
import type { Instance } from '~/data/types'

const MAP_COL: Record<string, string> = {
  crit: '#CF3A33',
  maint: '#6E5AC6',
  warn: '#B07C12',
  ok: '#2E885A',
}

function worstBucket(arr: Instance[]): keyof typeof MAP_COL {
  if (arr.some((i) => i.integrity === 'clone' || i.status === 'offline' || i.sub === 'overdue')) return 'crit'
  if (arr.some((i) => i.status === 'maintenance')) return 'maint'
  if (arr.some((i) => i.integrity === 'mismatch' || i.status === 'degraded' || i.sub === 'late')) return 'warn'
  return 'ok'
}

export function ServerMap({
  instances,
  height = 300,
  large = false,
  onPick,
}: {
  instances: Instance[]
  height?: number
  large?: boolean
  onPick?: (i: Instance) => void
}) {
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LMap | null>(null)
  const layerRef = useRef<LayerGroup | null>(null)
  const onPickRef = useRef(onPick)
  onPickRef.current = onPick
  const [ready, setReady] = useState(false)
  const LRef = useRef<typeof import('leaflet') | null>(null)

  // init once (client-only)
  useEffect(() => {
    let ro: ResizeObserver | undefined
    let cancelled = false
    ;(async () => {
      const L = (await import('leaflet')).default
      if (cancelled || !elRef.current) return
      LRef.current = L
      const map = L.map(elRef.current, {
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: large,
        dragging: true,
        keyboard: false,
        minZoom: 3,
        maxZoom: 12,
      })
      map.setView([-2.6, 113], large ? 4.4 : 4.1)
      map.zoomControl.setPosition('bottomright')
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        detectRetina: true,
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap &copy; CARTO',
      }).addTo(map)
      layerRef.current = L.layerGroup().addTo(map)
      mapRef.current = map
      ro = new ResizeObserver(() => map.invalidateSize())
      ro.observe(elRef.current)
      setTimeout(() => map.invalidateSize(), 60)
      setReady(true)
    })()
    return () => {
      cancelled = true
      ro?.disconnect()
      mapRef.current?.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // (re)draw markers when data changes
  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    const L = LRef.current
    if (!map || !layer || !L) return
    layer.clearLayers()
    const byCity: Record<string, Instance[]> = {}
    instances.forEach((i) => {
      if (i.geo && i.geo.lat != null) (byCity[i.city] = byCity[i.city] || []).push(i)
    })
    const pts: [number, number][] = []
    Object.entries(byCity).forEach(([city, arr]) => {
      const g = arr[0]!.geo
      const b = worstBucket(arr)
      const col = MAP_COL[b]
      const num = arr.length
      pts.push([g.lat, g.lng])
      const html =
        `<div class="rtg-marker">` +
        (b !== 'ok' ? `<div class="rtg-ring" style="background:${col}"></div>` : '') +
        `<div class="rtg-pin" style="background:${col}"></div>` +
        (num > 1 ? `<div class="rtg-count">${num}</div>` : '') +
        `</div>`
      const marker = L.marker([g.lat, g.lng], {
        icon: L.divIcon({ className: '', html, iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -11] }),
      })
      marker.bindTooltip(`${city} · ${num}`, { direction: 'top', offset: [0, -8], className: 'rtg-tip', opacity: 1 })

      const wrap = document.createElement('div')
      const off = arr.filter((i) => i.status === 'offline').length
      wrap.innerHTML =
        `<div style="padding:11px 13px 7px;border-bottom:1px solid var(--line-2)">
           <div style="font:700 13px var(--f-sans);color:var(--ink)">${city}</div>
           <div style="font:500 11px var(--f-sans);color:var(--ink-3);margin-top:1px">${num} instance${off ? ' · ' + off + ' offline' : ''}</div>
         </div><div style="max-height:188px;overflow:auto"></div>`
      const listEl = wrap.querySelector('div:last-child') as HTMLDivElement
      arr.forEach((i) => {
        const dotc = MAP_COL[worstBucket([i])]
        const row = document.createElement('div')
        row.className = 'rtg-poprow'
        row.style.cssText =
          'display:flex;align-items:center;gap:8px;padding:8px 13px;cursor:pointer;border-bottom:1px solid var(--line-2)'
        row.innerHTML =
          `<span style="width:8px;height:8px;border-radius:50%;background:${dotc};flex:none"></span>
           <span style="flex:1;min-width:0;font:600 12px var(--f-sans);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${i.app}</span>
           <span style="font:500 10.5px var(--f-sans);color:var(--ink-3);white-space:nowrap">${i.client}</span>`
        row.onclick = () => {
          map.closePopup()
          onPickRef.current && onPickRef.current(i)
        }
        listEl.appendChild(row)
      })
      marker.bindPopup(wrap, { className: 'rtg-pop', closeButton: true, maxWidth: 240, autoPan: true })
      marker.addTo(layer)
    })
    if (pts.length) {
      try {
        map.fitBounds(pts, { padding: [34, 34], maxZoom: large ? 6.4 : 5.2 })
      } catch {
        /* ignore */
      }
    }
  }, [instances, large, ready])

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid var(--line)',
      }}
    >
      <div ref={elRef} className="rtg-map" style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
      <div
        style={{
          position: 'absolute',
          left: 12,
          bottom: 11,
          zIndex: 500,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px 12px',
          background: 'rgba(255,255,255,.86)',
          backdropFilter: 'blur(4px)',
          padding: '7px 11px',
          borderRadius: 10,
          boxShadow: 'var(--sh-card)',
          fontSize: 10.5,
          fontWeight: 600,
          color: 'var(--ink-2)',
          fontFamily: 'var(--f-sans)',
          maxWidth: large ? 460 : 230,
        }}
      >
        {(
          [
            ['Healthy', MAP_COL.ok],
            ['Perlu perhatian', MAP_COL.warn],
            ['Maintenance', MAP_COL.maint],
            ['Kritis', MAP_COL.crit],
          ] as const
        ).map(([t, c]) => (
          <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}

/** SSR-safe wrapper: render nothing until mounted on the client. */
export function ServerMapClient(props: Parameters<typeof ServerMap>[0]) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted)
    return (
      <div
        style={{
          width: '100%',
          height: props.height ?? 300,
          borderRadius: 12,
          border: '1px solid var(--line)',
          background: '#ECE6D8',
        }}
      />
    )
  return <ServerMap {...props} />
}
