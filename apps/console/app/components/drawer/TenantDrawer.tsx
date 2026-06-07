/** Tenant detail drawer — ported from web-app.jsx TenantDrawer. */
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Icon } from '../Icon'
import { Avatar, IntegrityBadge, Meter, Sparkline, StatusBadge, StatusDot, SubBadge } from '../badges'
import { Btn, Card, IconBtn, Toggle } from '../primitives'
import { STATUS_META } from '../meta'
import { DSec, FpRow, KV } from './parts'
import { api, rpFull } from '~/lib/api'
import { useUI } from '~/store/ui'
import type { Instance } from '~/data/types'

export function TenantDrawer({ inst }: { inst: Instance }) {
  const closeDrawer = useUI((s) => s.closeDrawer)
  const setOverride = useUI((s) => s.setOverride)
  const openPreview = useUI((s) => s.openPreview)
  const toast = useUI((s) => s.showToast)
  const qc = useQueryClient()

  const _sm = STATUS_META[inst.status]
  void _sm
  const defaultMsg = `Mohon maaf, aplikasi ${inst.app} sedang dalam pemeliharaan terjadwal. Akses akan dipulihkan setelah tagihan langganan bulan ini (${rpFull(
    inst.mrr,
  )}) diselesaikan. Hubungi tim kami untuk konfirmasi pembayaran.`
  const [msg, setMsg] = useState(defaultMsg)
  const [confirm, setConfirm] = useState(false)
  const lastResp = inst.respMs[inst.respMs.length - 1] ?? 0

  /** Optimistic local flip + persist to backend, then re-sync from server. */
  const toggleMaint = async (on: boolean) => {
    setOverride(inst.id, { maintenance: on })
    toast(on ? `Maintenance AKTIF: ${inst.app}` : `${inst.app} online kembali`, on ? 'maint' : 'ok')
    try {
      // Send the custom client-facing message alongside the toggle.
      await api.toggleMaintenance(inst.id, on, on ? msg : undefined)
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['bootstrap'] }),
        qc.invalidateQueries({ queryKey: ['tenants'] }),
      ])
    } catch {
      toast('Gagal sinkron ke server — perubahan hanya lokal', 'crit')
    }
  }

  /** Optimistic block/restore flip + persist to backend, then re-sync.
   *  `applyOv` flips status→offline while `blocked` is set; clearing it (false)
   *  reverts to the server status, which the bootstrap refetch confirms (online). */
  const setBlocked = async (blocked: boolean) => {
    setOverride(inst.id, { blocked })
    toast(
      blocked ? `Lisensi ${inst.app} di-revoke` : `Lisensi ${inst.app} dipulihkan`,
      blocked ? 'crit' : 'ok',
    )
    try {
      await api.revokeLicense(inst.id, blocked)
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['bootstrap'] }),
        qc.invalidateQueries({ queryKey: ['tenants'] }),
      ])
    } catch {
      toast('Gagal sinkron ke server — perubahan hanya lokal', 'crit')
    }
  }

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 40 }}>
      <div
        onClick={closeDrawer}
        style={{ position: 'absolute', inset: 0, background: 'rgba(12,20,38,.42)', animation: 'rtgFade .18s' }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: 456,
          maxWidth: '92%',
          background: 'var(--surface)',
          boxShadow: '-12px 0 40px rgba(0,0,0,.18)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'rtgSlide .24s cubic-bezier(.2,.8,.2,1)',
        }}
      >
        {/* header */}
        <div style={{ padding: '20px 22px 16px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <StatusDot status={inst.status} pulse />
                <StatusBadge status={inst.status} dot={false} size="sm" />
                <IntegrityBadge integrity={inst.integrity} size="sm" />
              </div>
              <h2
                style={{
                  margin: 0,
                  fontFamily: 'var(--f-display)',
                  fontWeight: 600,
                  fontSize: 21,
                  letterSpacing: '-0.01em',
                  color: 'var(--ink)',
                }}
              >
                {inst.app}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 5, fontSize: 13, color: 'var(--ink-2)' }}>
                <Avatar name={inst.pt} size={18} /> {inst.pt} <span style={{ color: 'var(--ink-3)' }}>·</span>{' '}
                <Icon name="pin" size={13} style={{ color: 'var(--ink-3)' }} /> {inst.city}
              </div>
            </div>
            <IconBtn name="x" onClick={closeDrawer} />
          </div>
          <div style={{ display: 'flex', gap: 7, marginTop: 14 }}>
            <Btn size="sm" icon="eye" onClick={() => openPreview(inst, msg)}>
              Preview layar client
            </Btn>
            <Btn size="sm" variant="default" icon="external">
              Buka app
            </Btn>
            <div style={{ flex: 1 }} />
            {inst.blocked ? (
              <Btn size="sm" variant="default" icon="check" onClick={() => void setBlocked(false)}>
                Pulihkan lisensi
              </Btn>
            ) : (
              <Btn size="sm" variant="danger" icon="ban" onClick={() => setConfirm(true)}>
                Revoke
              </Btn>
            )}
          </div>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          {/* HEALTH */}
          <DSec icon="activity" title="Health & Resource" accent="var(--ok)">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)' }}>
                <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>Uptime 30 hari</div>
                <div style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 22, color: 'var(--ink)' }}>
                  {inst.uptime.toFixed(2)}%
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)' }}>
                <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>Last heartbeat</div>
                <div
                  style={{
                    fontFamily: 'var(--f-display)',
                    fontWeight: 600,
                    fontSize: 22,
                    color: inst.status === 'offline' ? 'var(--crit)' : 'var(--ink)',
                  }}
                >
                  {inst.lastBeat}
                </div>
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--ink-3)', marginBottom: 4 }}>
                <span>Response time (24j)</span>
                <span>{lastResp} ms</span>
              </div>
              <Sparkline
                data={inst.respMs}
                w={400}
                h={44}
                color={inst.status === 'degraded' ? 'var(--warn)' : 'var(--brand)'}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <Meter label="CPU" value={inst.cpu} />
              <Meter label="RAM" value={inst.ram} />
              <Meter label="Disk" value={inst.disk} />
            </div>
            <div style={{ marginTop: 12 }}>
              <KV k="User aktif" v={inst.users} mono />
              <KV k="Environment" v={inst.env} />
            </div>
          </DSec>
          {/* LICENSE / INTEGRITY */}
          <DSec icon="shield" title="Lisensi & Integrity" accent={inst.integrity === 'ok' ? 'var(--ok)' : 'var(--crit)'}>
            {inst.integrity !== 'ok' && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--crit-bg)',
                  color: 'var(--crit)',
                  fontSize: 12.5,
                  fontWeight: 600,
                  marginBottom: 12,
                  display: 'flex',
                  gap: 8,
                }}
              >
                <Icon name="octagon" size={16} />
                {inst.integrity === 'clone'
                  ? 'Instance terdeteksi berjalan di host tak dikenal — kemungkinan clone / dipindah.'
                  : 'Fingerprint berbeda dari yang terdaftar.'}
              </div>
            )}
            <FpRow label="Machine ID" reg={inst.fp.machine} cur={inst.fp.curMachine || inst.fp.machine} />
            <FpRow label="Domain" reg={inst.fp.regDomain} cur={inst.fp.curDomain} />
            <FpRow label="IP Address" reg={inst.fp.regIp} cur={inst.fp.curIp} />
            <div style={{ marginTop: 10 }}>
              <KV k="License key" v={inst.license} mono />
              <KV
                k="Versi"
                v={`${inst.version}${inst.outdated ? ' (lama)' : ''}`}
                mono
                c={inst.outdated ? 'var(--warn)' : null}
              />
              <KV k="Diterbitkan" v={inst.issued} />
              <KV k="Berlaku s/d" v={inst.expires} c={inst.sub === 'overdue' ? 'var(--crit)' : null} />
            </div>
          </DSec>
          {/* SUBSCRIPTION */}
          <DSec icon="card" title="Langganan" accent="var(--brand)">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{inst.plan} · per bulan</div>
                <div style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 24, color: 'var(--ink)' }}>
                  {rpFull(inst.mrr)}
                </div>
              </div>
              <SubBadge sub={inst.sub} />
            </div>
            {inst.sub !== 'paid' && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 5 }}>
                  <span style={{ color: 'var(--ink-3)' }}>Grace period</span>
                  <span style={{ fontWeight: 600, color: inst.dueDays < 0 ? 'var(--crit)' : 'var(--warn)' }}>
                    {inst.dueDays < 0 ? `Lewat ${Math.abs(inst.dueDays)} hari` : `${inst.dueDays} hari tersisa`}
                  </span>
                </div>
                <div style={{ height: 7, borderRadius: 999, background: 'var(--line-2)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.max(6, Math.min(100, (1 - Math.max(0, inst.dueDays) / 7) * 100))}%`,
                      height: '100%',
                      background: inst.dueDays < 0 ? 'var(--crit)' : 'var(--warn)',
                    }}
                  />
                </div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 7 }}>
              <Btn size="sm" variant="default" icon="send">
                Kirim pengingat
              </Btn>
              <Btn size="sm" variant="default" icon="card">
                Buat invoice
              </Btn>
            </div>
          </DSec>
          {/* MAINTENANCE */}
          <DSec
            icon="wrench"
            title="Force Maintenance"
            accent="var(--maint)"
            action={
              <Toggle
                on={inst.status === 'maintenance'}
                color="var(--maint)"
                onChange={(v) => void toggleMaint(v)}
              />
            }
          >
            <div style={{ fontSize: 12.5, color: 'var(--ink-2)', marginBottom: 10, lineHeight: 1.5 }}>
              Saat aktif, pengguna client melihat layar pemeliharaan dan tidak bisa mengakses aplikasi. Pesan bisa
              dikustom:
            </div>
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              rows={4}
              style={{
                width: '100%',
                padding: 11,
                borderRadius: 9,
                border: '1px solid var(--line)',
                fontSize: 12.5,
                fontFamily: 'var(--f-sans)',
                resize: 'vertical',
                lineHeight: 1.5,
                color: 'var(--ink)',
                boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: 7, marginTop: 10 }}>
              <Btn size="sm" variant="default" icon="eye" onClick={() => openPreview(inst, msg)}>
                Preview tampilan client
              </Btn>
            </div>
          </DSec>
        </div>
        {confirm && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(12,20,38,.5)',
              display: 'grid',
              placeItems: 'center',
              zIndex: 5,
            }}
            onClick={() => setConfirm(false)}
          >
            <Card style={{ width: 320 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', gap: 11, marginBottom: 12 }}>
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: 'var(--crit-bg)',
                    color: 'var(--crit)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon name="ban" size={20} />
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>Revoke lisensi?</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-2)', marginTop: 3 }}>
                    Instance <strong>{inst.app}</strong> akan langsung diblokir &amp; berhenti berjalan.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <Btn size="sm" variant="ghost" onClick={() => setConfirm(false)}>
                  Batal
                </Btn>
                <Btn
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    setConfirm(false)
                    void setBlocked(true)
                  }}
                >
                  Ya, revoke
                </Btn>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
