/** MaintenancePreview (client screen) + Toast + drawer/preview mounting. */
import { RelayMark } from './Brand'
import { Icon } from './Icon'
import { IconBtn } from './primitives'
import { TenantDrawer } from './drawer/TenantDrawer'
import { rpFull } from '~/lib/api'
import { useInstances } from '~/lib/queries'
import { useUI } from '~/store/ui'
import type { Instance } from '~/data/types'

function MaintenancePreview({ inst, message, onClose }: { inst: Instance; message: string; onClose: () => void }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 60,
        background: 'rgba(8,12,22,.6)',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        animation: 'rtgFade .2s',
      }}
    >
      <div style={{ width: '100%', maxWidth: 760, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 12,
              fontWeight: 600,
              color: '#fff',
              background: 'rgba(255,255,255,.14)',
              padding: '5px 12px',
              borderRadius: 999,
            }}
          >
            <Icon name="eye" size={14} /> PREVIEW — tampilan yang dilihat pengguna {inst.client}
          </span>
          <IconBtn name="x" onClick={onClose} />
        </div>
        <div
          style={{
            borderRadius: 16,
            overflow: 'hidden',
            boxShadow: '0 30px 80px rgba(0,0,0,.5)',
            background: '#15130d',
            backgroundImage: 'radial-gradient(1200px 500px at 50% -10%, rgba(237,162,51,.28), transparent)',
          }}
        >
          <div
            style={{
              padding: '56px 48px 48px',
              textAlign: 'center',
              color: '#fff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 20,
                background: 'rgba(255,255,255,.07)',
                border: '1px solid rgba(255,255,255,.12)',
                display: 'grid',
                placeItems: 'center',
                marginBottom: 24,
              }}
            >
              <Icon name="wrench" size={36} style={{ color: '#f0b766' }} />
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: '.14em',
                textTransform: 'uppercase',
                color: 'rgba(240,183,102,.9)',
                marginBottom: 12,
              }}
            >
              Sedang Dalam Pemeliharaan
            </div>
            <h1
              style={{
                margin: 0,
                fontFamily: 'var(--f-display)',
                fontWeight: 600,
                fontSize: 32,
                letterSpacing: '-0.02em',
                maxWidth: 520,
              }}
            >
              {inst.app}
            </h1>
            <p style={{ margin: '16px 0 0', fontSize: 15, lineHeight: 1.65, color: 'rgba(255,255,255,.72)', maxWidth: 520 }}>
              {message}
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap', justifyContent: 'center' }}>
              <div
                style={{
                  padding: '14px 20px',
                  borderRadius: 12,
                  background: 'rgba(255,255,255,.06)',
                  border: '1px solid rgba(255,255,255,.1)',
                  textAlign: 'left',
                  minWidth: 180,
                }}
              >
                <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.5)', marginBottom: 4 }}>Tagihan bulan ini</div>
                <div style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 22 }}>{rpFull(inst.mrr)}</div>
              </div>
              <div
                style={{
                  padding: '14px 20px',
                  borderRadius: 12,
                  background: 'rgba(255,255,255,.06)',
                  border: '1px solid rgba(255,255,255,.1)',
                  textAlign: 'left',
                  minWidth: 180,
                }}
              >
                <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.5)', marginBottom: 4 }}>Hubungi</div>
                <div style={{ fontFamily: 'var(--f-mono)', fontWeight: 500, fontSize: 15 }}>+62 812-3456-7890</div>
              </div>
            </div>
            <div
              style={{
                marginTop: 36,
                paddingTop: 22,
                borderTop: '1px solid rgba(255,255,255,.08)',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontSize: 12,
                color: 'rgba(255,255,255,.4)',
              }}
            >
              <RelayMark size={18} /> Dilindungi oleh Relay Tenant Guard
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Toast() {
  const toast = useUI((s) => s.toast)
  if (!toast) return null
  const C =
    (
      {
        ok: ['var(--ok)', 'check'],
        maint: ['var(--maint)', 'wrench'],
        crit: ['var(--crit)', 'ban'],
        info: ['var(--brand)', 'bell'],
      } as const
    )[toast.type] || (['var(--brand)', 'bell'] as const)
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 22,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 80,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '11px 16px',
        borderRadius: 11,
        background: 'var(--navy)',
        color: '#fff',
        boxShadow: '0 12px 32px rgba(0,0,0,.3)',
        fontSize: 13,
        fontWeight: 500,
        animation: 'rtgToast .3s cubic-bezier(.2,.8,.2,1)',
      }}
    >
      <span
        style={{
          width: 24,
          height: 24,
          borderRadius: 7,
          display: 'grid',
          placeItems: 'center',
          background: 'color-mix(in oklab,' + C[0] + ' 30%,transparent)',
          color: C[0],
        }}
      >
        <Icon name={C[1]} size={15} />
      </span>
      {toast.msg}
    </div>
  )
}

/** Mounts the drawer, preview and toast over the content area. */
export function Overlays() {
  const all = useInstances()
  const selId = useUI((s) => s.selId)
  const preview = useUI((s) => s.preview)
  const closePreview = useUI((s) => s.closePreview)
  const sel = selId ? all.find((i) => i.id === selId) : null
  return (
    <>
      {sel && <TenantDrawer inst={sel} />}
      {preview && <MaintenancePreview inst={preview.inst} message={preview.message} onClose={closePreview} />}
      <Toast />
    </>
  )
}
