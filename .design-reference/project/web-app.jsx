/* Relay Tenant Guard — drawer, client maintenance screen, root */
const { MapView, AlertsView, BillingView, LicensesView, MaintenanceView, SettingsView } = window.RTGViews2;

// ---------------------------------------------------------- drawer section
function DSec({ icon, title, children, accent = "var(--ink-2)", action }) {
  return (
    <div style={{ padding: "18px 22px", borderTop: "1px solid var(--line-2)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <Icon name={icon} size={16} style={{ color: accent }} />
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ink-2)", flex: 1 }}>{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}
function KV({ k, v, mono, c }) {
  return <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "5px 0", fontSize: 12.5 }}>
    <span style={{ color: "var(--ink-3)" }}>{k}</span>
    <span style={{ color: c || "var(--ink)", fontWeight: 600, fontFamily: mono ? "var(--f-mono)" : "var(--f-sans)", textAlign: "right" }}>{v}</span>
  </div>;
}
function FpRow({ label, reg, cur }) {
  const mis = reg !== cur;
  return (
    <div style={{ padding: "9px 11px", borderRadius: 9, background: mis ? "var(--crit-bg)" : "var(--surface-2)", marginBottom: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--ink-2)" }}>{label}</span>
        {mis ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 700, color: "var(--crit)" }}><Icon name="x" size={12} stroke={3} />MISMATCH</span>
          : <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 700, color: "var(--ok)" }}><Icon name="check" size={12} stroke={3} />MATCH</span>}
      </div>
      <Mono style={{ fontSize: 11, color: "var(--ink-3)", display: "block" }}>terdaftar: {reg}</Mono>
      {mis && <Mono style={{ fontSize: 11, color: "var(--crit)", display: "block" }}>aktual: {cur}</Mono>}
    </div>
  );
}

// ============================================================ TENANT DRAWER
function TenantDrawer({ inst, onClose, setOverride, openPreview, toast }) {
  const sm = STATUS_META[inst.status];
  const defaultMsg = `Mohon maaf, aplikasi ${inst.app} sedang dalam pemeliharaan terjadwal. Akses akan dipulihkan setelah tagihan langganan bulan ini (${rpFull(inst.mrr)}) diselesaikan. Hubungi tim kami untuk konfirmasi pembayaran.`;
  const [msg, setMsg] = useState(defaultMsg);
  const [confirm, setConfirm] = useState(false);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 40 }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(12,20,38,.42)", animation: "rtgFade .18s" }} />
      <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: 456, maxWidth: "92%", background: "var(--surface)",
        boxShadow: "-12px 0 40px rgba(0,0,0,.18)", display: "flex", flexDirection: "column", animation: "rtgSlide .24s cubic-bezier(.2,.8,.2,1)" }}>
        {/* header */}
        <div style={{ padding: "20px 22px 16px", borderBottom: "1px solid var(--line)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}><StatusDot status={inst.status} pulse /><StatusBadge status={inst.status} dot={false} size="sm" /><IntegrityBadge integrity={inst.integrity} size="sm" /></div>
              <h2 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 21, letterSpacing: "-0.01em", color: "var(--ink)" }}>{inst.app}</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 5, fontSize: 13, color: "var(--ink-2)" }}>
                <Avatar name={inst.pt} size={18} /> {inst.pt} <span style={{ color: "var(--ink-3)" }}>·</span> <Icon name="pin" size={13} style={{ color: "var(--ink-3)" }} /> {inst.city}
              </div>
            </div>
            <IconBtn name="x" onClick={onClose} />
          </div>
          <div style={{ display: "flex", gap: 7, marginTop: 14 }}>
            <Btn size="sm" icon="eye" onClick={() => openPreview(inst, msg)}>Preview layar client</Btn>
            <Btn size="sm" variant="default" icon="external">Buka app</Btn>
            <div style={{ flex: 1 }} />
            <Btn size="sm" variant="danger" icon="ban" onClick={() => setConfirm(true)}>Revoke</Btn>
          </div>
        </div>
        <div style={{ flex: 1, overflow: "auto" }}>
          {/* HEALTH */}
          <DSec icon="activity" title="Health & Resource" accent="var(--ok)">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
              <div style={{ padding: 12, borderRadius: 10, background: "var(--surface-2)" }}>
                <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Uptime 30 hari</div>
                <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 22, color: "var(--ink)" }}>{inst.uptime.toFixed(2)}%</div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: "var(--surface-2)" }}>
                <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Last heartbeat</div>
                <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 22, color: inst.status === "offline" ? "var(--crit)" : "var(--ink)" }}>{inst.lastBeat}</div>
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--ink-3)", marginBottom: 4 }}><span>Response time (24j)</span><span>{inst.respMs[inst.respMs.length - 1]} ms</span></div>
              <Sparkline data={inst.respMs} w={400} h={44} color={inst.status === "degraded" ? "var(--warn)" : "var(--brand)"} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <Meter label="CPU" value={inst.cpu} /><Meter label="RAM" value={inst.ram} /><Meter label="Disk" value={inst.disk} />
            </div>
            <div style={{ marginTop: 12 }}><KV k="User aktif" v={inst.users} mono /><KV k="Environment" v={inst.env} /></div>
          </DSec>
          {/* LICENSE / INTEGRITY */}
          <DSec icon="shield" title="Lisensi & Integrity" accent={inst.integrity === "ok" ? "var(--ok)" : "var(--crit)"}>
            {inst.integrity !== "ok" && (
              <div style={{ padding: "10px 12px", borderRadius: 10, background: "var(--crit-bg)", color: "var(--crit)", fontSize: 12.5, fontWeight: 600, marginBottom: 12, display: "flex", gap: 8 }}>
                <Icon name="octagon" size={16} />{inst.integrity === "clone" ? "Instance terdeteksi berjalan di host tak dikenal — kemungkinan clone / dipindah." : "Fingerprint berbeda dari yang terdaftar."}
              </div>
            )}
            <FpRow label="Machine ID" reg={inst.fp.machine} cur={inst.fp.curMachine || inst.fp.machine} />
            <FpRow label="Domain" reg={inst.fp.regDomain} cur={inst.fp.curDomain} />
            <FpRow label="IP Address" reg={inst.fp.regIp} cur={inst.fp.curIp} />
            <div style={{ marginTop: 10 }}>
              <KV k="License key" v={inst.license} mono />
              <KV k="Versi" v={`${inst.version}${inst.outdated ? " (lama)" : ""}`} mono c={inst.outdated ? "var(--warn)" : null} />
              <KV k="Diterbitkan" v={inst.issued} /><KV k="Berlaku s/d" v={inst.expires} c={inst.sub === "overdue" ? "var(--crit)" : null} />
            </div>
          </DSec>
          {/* SUBSCRIPTION */}
          <DSec icon="card" title="Langganan" accent="var(--brand)">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div><div style={{ fontSize: 11, color: "var(--ink-3)" }}>{inst.plan} · per bulan</div><div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 24, color: "var(--ink)" }}>{rpFull(inst.mrr)}</div></div>
              <SubBadge sub={inst.sub} />
            </div>
            {inst.sub !== "paid" && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 5 }}><span style={{ color: "var(--ink-3)" }}>Grace period</span>
                  <span style={{ fontWeight: 600, color: inst.dueDays < 0 ? "var(--crit)" : "var(--warn)" }}>{inst.dueDays < 0 ? `Lewat ${Math.abs(inst.dueDays)} hari` : `${inst.dueDays} hari tersisa`}</span></div>
                <div style={{ height: 7, borderRadius: 999, background: "var(--line-2)", overflow: "hidden" }}>
                  <div style={{ width: `${Math.max(6, Math.min(100, (1 - Math.max(0, inst.dueDays) / 7) * 100))}%`, height: "100%", background: inst.dueDays < 0 ? "var(--crit)" : "var(--warn)" }} />
                </div>
              </div>
            )}
            <div style={{ display: "flex", gap: 7 }}><Btn size="sm" variant="default" icon="send">Kirim pengingat</Btn><Btn size="sm" variant="default" icon="card">Buat invoice</Btn></div>
          </DSec>
          {/* MAINTENANCE */}
          <DSec icon="wrench" title="Force Maintenance" accent="var(--maint)"
            action={<Toggle on={inst.status === "maintenance"} color="var(--maint)" onChange={v => { setOverride(inst.id, { maintenance: v }); toast(v ? `Maintenance AKTIF: ${inst.app}` : `${inst.app} online kembali`, v ? "maint" : "ok"); }} />}>
            <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginBottom: 10, lineHeight: 1.5 }}>
              Saat aktif, pengguna client melihat layar pemeliharaan dan tidak bisa mengakses aplikasi. Pesan bisa dikustom:
            </div>
            <textarea value={msg} onChange={e => setMsg(e.target.value)} rows={4}
              style={{ width: "100%", padding: 11, borderRadius: 9, border: "1px solid var(--line)", fontSize: 12.5, fontFamily: "var(--f-sans)", resize: "vertical", lineHeight: 1.5, color: "var(--ink)", boxSizing: "border-box" }} />
            <div style={{ display: "flex", gap: 7, marginTop: 10 }}><Btn size="sm" variant="default" icon="eye" onClick={() => openPreview(inst, msg)}>Preview tampilan client</Btn></div>
          </DSec>
        </div>
        {confirm && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(12,20,38,.5)", display: "grid", placeItems: "center", zIndex: 5 }} onClick={() => setConfirm(false)}>
            <Card style={{ width: 320 }} onClick={e => e.stopPropagation()}>
              <div style={{ display: "flex", gap: 11, marginBottom: 12 }}>
                <span style={{ width: 38, height: 38, borderRadius: 10, background: "var(--crit-bg)", color: "var(--crit)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name="ban" size={20} /></span>
                <div><div style={{ fontWeight: 700, fontSize: 15, color: "var(--ink)" }}>Revoke lisensi?</div><div style={{ fontSize: 12.5, color: "var(--ink-2)", marginTop: 3 }}>Instance <strong>{inst.app}</strong> akan langsung diblokir & berhenti berjalan.</div></div>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <Btn size="sm" variant="ghost" onClick={() => setConfirm(false)}>Batal</Btn>
                <Btn size="sm" variant="danger" onClick={() => { setOverride(inst.id, { blocked: true }); setConfirm(false); toast(`Lisensi ${inst.app} di-revoke`, "crit"); }}>Ya, revoke</Btn>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================ CLIENT MAINTENANCE SCREEN
function MaintenancePreview({ inst, message, onClose }) {
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 60, background: "rgba(8,12,22,.6)", display: "grid", placeItems: "center", padding: 24, animation: "rtgFade .2s" }}>
      <div style={{ width: "100%", maxWidth: 760, position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12, fontWeight: 600, color: "#fff", background: "rgba(255,255,255,.14)", padding: "5px 12px", borderRadius: 999 }}>
            <Icon name="eye" size={14} /> PREVIEW — tampilan yang dilihat pengguna {inst.client}</span>
          <IconBtn name="x" onClick={onClose} />
        </div>
        {/* the actual client screen */}
        <div style={{ borderRadius: 16, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.5)", background: "#15130d",
          backgroundImage: "radial-gradient(1200px 500px at 50% -10%, rgba(237,162,51,.28), transparent)" }}>
          <div style={{ padding: "56px 48px 48px", textAlign: "center", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: 76, height: 76, borderRadius: 20, background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.12)", display: "grid", placeItems: "center", marginBottom: 24 }}>
              <Icon name="wrench" size={36} style={{ color: "#f0b766" }} />
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".14em", textTransform: "uppercase", color: "rgba(240,183,102,.9)", marginBottom: 12 }}>Sedang Dalam Pemeliharaan</div>
            <h1 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 32, letterSpacing: "-0.02em", maxWidth: 520 }}>{inst.app}</h1>
            <p style={{ margin: "16px 0 0", fontSize: 15, lineHeight: 1.65, color: "rgba(255,255,255,.72)", maxWidth: 520 }}>{message}</p>
            <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap", justifyContent: "center" }}>
              <div style={{ padding: "14px 20px", borderRadius: 12, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", textAlign: "left", minWidth: 180 }}>
                <div style={{ fontSize: 11.5, color: "rgba(255,255,255,.5)", marginBottom: 4 }}>Tagihan bulan ini</div>
                <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 22 }}>{rpFull(inst.mrr)}</div>
              </div>
              <div style={{ padding: "14px 20px", borderRadius: 12, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", textAlign: "left", minWidth: 180 }}>
                <div style={{ fontSize: 11.5, color: "rgba(255,255,255,.5)", marginBottom: 4 }}>Hubungi</div>
                <div style={{ fontFamily: "var(--f-mono)", fontWeight: 500, fontSize: 15 }}>+62 812-3456-7890</div>
              </div>
            </div>
            <div style={{ marginTop: 36, paddingTop: 22, borderTop: "1px solid rgba(255,255,255,.08)", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 12, color: "rgba(255,255,255,.4)" }}>
              <RelayMark size={18} /> Dilindungi oleh Relay Tenant Guard
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================ TOAST
function Toast({ toast }) {
  if (!toast) return null;
  const C = { ok: ["var(--ok)", "check"], maint: ["var(--maint)", "wrench"], crit: ["var(--crit)", "ban"], info: ["var(--brand)", "bell"] }[toast.type] || ["var(--brand)", "bell"];
  return (
    <div style={{ position: "absolute", bottom: 22, left: "50%", transform: "translateX(-50%)", zIndex: 80,
      display: "flex", alignItems: "center", gap: 10, padding: "11px 16px", borderRadius: 11, background: "var(--navy)", color: "#fff",
      boxShadow: "0 12px 32px rgba(0,0,0,.3)", fontSize: 13, fontWeight: 500, animation: "rtgToast .3s cubic-bezier(.2,.8,.2,1)" }}>
      <span style={{ width: 24, height: 24, borderRadius: 7, display: "grid", placeItems: "center", background: "color-mix(in oklab," + C[0] + " 30%,transparent)", color: C[0] }}><Icon name={C[1]} size={15} /></span>
      {toast.msg}
    </div>
  );
}

// ============================================================ ROOT
function WebApp() {
  const [view, setView] = useState("overview");
  const [query, setQuery] = useState("");
  const [selId, setSelId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [overrides, setOverrides] = useState({});
  const [grace, setGrace] = useState(7);
  const [toast, setToastState] = useState(null);
  const toastTimer = useRef();
  const showToast = (msg, type) => { setToastState({ msg, type }); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToastState(null), 2600); };
  const setOverride = (id, patch) => setOverrides(o => ({ ...o, [id]: { ...o[id], ...patch } }));
  const openPreview = (i, message) => setPreview({ inst: i, message: message || `Aplikasi ${i.app} sedang dalam pemeliharaan. Akses dipulihkan setelah tagihan langganan diselesaikan.` });

  const all = D.instances.map(i => applyOv(i, overrides[i.id]));
  const q = query.trim().toLowerCase();
  const list = q ? all.filter(i => [i.app, i.pt, i.client, i.fp.curDomain, i.ip, i.city].join(" ").toLowerCase().includes(q)) : all;
  const sel = selId ? all.find(i => i.id === selId) : null;
  const openInst = (i) => setSelId(i.id);
  const openByName = (name) => { const f = all.find(i => i.app === name); if (f) setSelId(f.id); };

  const views = {
    overview: <OverviewView list={list} kpis={D.kpis} openInst={openInst} setView={setView} />,
    tenants: <TenantsView list={list} openInst={openInst} />,
    map: <MapView list={list} openInst={openInst} />,
    alerts: <AlertsView openByName={openByName} />,
    billing: <BillingView list={list} kpis={D.kpis} openInst={openInst} setPreview={openPreview} />,
    licenses: <LicensesView list={list} openInst={openInst} />,
    maintenance: <MaintenanceView list={list} grace={grace} setGrace={setGrace} setOverride={setOverride} setPreview={openPreview} toast={showToast} />,
    settings: <SettingsView />,
  };

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", background: "var(--bg)", fontFamily: "var(--f-sans)", color: "var(--ink)", overflow: "hidden" }}>
      <Sidebar view={view} setView={setView} kpis={D.kpis} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Topbar view={view} query={query} setQuery={setQuery} />
        <div style={{ flex: 1, overflow: "auto", padding: 22 }}>{views[view]}</div>
      </div>
      {sel && <TenantDrawer inst={sel} onClose={() => setSelId(null)} setOverride={setOverride} openPreview={openPreview} toast={showToast} />}
      {preview && <MaintenancePreview inst={preview.inst} message={preview.message} onClose={() => setPreview(null)} />}
      <Toast toast={toast} />
    </div>
  );
}
window.WebApp = WebApp;
