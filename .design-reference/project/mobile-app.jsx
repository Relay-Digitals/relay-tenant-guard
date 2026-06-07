/* Relay Tenant Guard — Android companion app */
const { useState: mUseState, useRef: mUseRef } = React;
const MD = window.RTG;
const mrp = MD.fmt.rp, mrpFull = MD.fmt.rpFull;

function MTile({ icon, label, value, accent, onClick }) {
  return (
    <button onClick={onClick} style={{ flex: 1, textAlign: "left", border: "1px solid var(--line)", background: "var(--surface)", borderRadius: 14, padding: "12px 13px", cursor: "pointer", fontFamily: "var(--f-sans)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ width: 28, height: 28, borderRadius: 8, display: "grid", placeItems: "center", background: "color-mix(in oklab," + accent + " 13%,transparent)", color: accent }}><Icon name={icon} size={16} /></span>
      </div>
      <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 24, color: "var(--ink)", marginTop: 9, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3 }}>{label}</div>
    </button>
  );
}
function MAttn({ inst, onClick }) {
  const r = inst.integrity === "clone" ? ["Clone", "var(--crit)", "octagon"] : inst.status === "offline" ? ["Offline", "var(--crit)", "wifiOff"]
    : inst.sub === "overdue" ? [`Nunggak ${Math.abs(inst.dueDays)}h`, "var(--crit)", "card"] : inst.status === "maintenance" ? ["Maintenance", "var(--maint)", "wrench"]
    : inst.integrity === "mismatch" ? ["Mismatch", "var(--warn)", "triangle"] : [`Telat ${inst.dueDays}h`, "var(--warn)", "clock"];
  return (
    <button onClick={onClick} style={{ width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "11px 14px", border: "none", borderBottom: "1px solid var(--line-2)", background: "var(--surface)", cursor: "pointer", textAlign: "left" }}>
      <span style={{ width: 32, height: 32, borderRadius: 9, display: "grid", placeItems: "center", flexShrink: 0, background: "color-mix(in oklab," + r[1] + " 13%,transparent)", color: r[1] }}><Icon name={r[2]} size={16} /></span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{inst.app}</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{inst.client}</div>
      </div>
      <span style={{ fontSize: 11.5, fontWeight: 700, color: r[1] }}>{r[0]}</span>
      <Icon name="chevronR" size={16} style={{ color: "var(--ink-3)" }} />
    </button>
  );
}

function MobileApp() {
  const [tab, setTab] = mUseState("home");
  const [detailId, setDetailId] = mUseState(null);
  const [clientScreen, setClientScreen] = mUseState(null);
  const [overrides, setOverrides] = mUseState({});
  const [confirm, setConfirm] = mUseState(null);
  const [toast, setToastS] = mUseState(null);
  const tt = mUseRef();
  const showToast = (msg, type) => { setToastS({ msg, type }); clearTimeout(tt.current); tt.current = setTimeout(() => setToastS(null), 2400); };
  const setOv = (id, p) => setOverrides(o => ({ ...o, [id]: { ...o[id], ...p } }));
  const all = MD.instances.map(i => window.RTGViews1.applyOv(i, overrides[i.id]));
  const k = MD.kpis;
  const detail = detailId ? all.find(i => i.id === detailId) : null;

  const TABS = [["home", "Home", "grid"], ["tenants", "Tenants", "server"], ["alerts", "Alerts", "bell"], ["billing", "Billing", "card"]];
  const attention = all.filter(i => i.integrity !== "ok" || i.status === "offline" || i.sub !== "paid" || i.status === "maintenance");

  // ---- screens ----
  const Home = (
    <div>
      <div style={{ background: "linear-gradient(160deg,var(--navy),#23252e)", color: "#fff", padding: "18px 18px 22px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <Wordmark light />
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 600, background: "rgba(255,255,255,.12)", padding: "5px 10px", borderRadius: 999 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ok)" }} /> Live</span>
        </div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,.6)" }}>Selamat siang, Reza</div>
        <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 21, marginTop: 2 }}>{k.instances} instance · {k.clients} client</div>
      </div>
      <div style={{ padding: 16, marginTop: -16 }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
          <MTile icon="pulse" label="Online" value={k.online} accent="var(--ok)" onClick={() => setTab("tenants")} />
          <MTile icon="wifiOff" label="Offline" value={k.offline} accent="var(--crit)" onClick={() => setTab("alerts")} />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <MTile icon="ban" label="Nunggak" value={k.overdue} accent="var(--warn)" onClick={() => setTab("billing")} />
          <MTile icon="octagon" label="Integrity" value={k.integrity} accent="var(--crit)" onClick={() => setTab("alerts")} />
        </div>
        <div style={{ marginTop: 18, border: "1px solid var(--line)", borderRadius: 16, overflow: "hidden", background: "var(--surface)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 14px" }}>
            <span style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 14.5, color: "var(--ink)" }}>Perlu Perhatian</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--crit)", background: "var(--crit-bg)", padding: "2px 8px", borderRadius: 999 }}>{attention.length}</span>
          </div>
          {attention.slice(0, 6).map(i => <MAttn key={i.id} inst={i} onClick={() => setDetailId(i.id)} />)}
        </div>
        <div style={{ marginTop: 16, padding: 16, borderRadius: 16, background: "linear-gradient(120deg,#1b1812,#2a2016)", color: "#fff" }}>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,.6)" }}>Pendapatan berisiko</div>
          <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 26, marginTop: 3 }}>{mrpFull(k.atRisk)}</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,.55)", marginTop: 4 }}>{k.overdue} nunggak · {k.late} telat dari {mrp(k.mrr)} MRR</div>
        </div>
      </div>
    </div>
  );

  const TenantsScreen = (() => {
    const groups = {}; all.forEach(i => { (groups[i.pt] = groups[i.pt] || []).push(i); });
    return (
      <div style={{ padding: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 11, padding: "0 12px", height: 42, marginBottom: 14 }}>
          <Icon name="search" size={16} style={{ color: "var(--ink-3)" }} />
          <span style={{ fontSize: 13.5, color: "var(--ink-3)" }}>Cari instance / PT…</span>
        </div>
        {Object.entries(groups).map(([pt, arr]) => (
          <div key={pt} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "0 2px 8px" }}>
              <Avatar name={pt} size={22} /><span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>{pt}</span>
              <span style={{ fontSize: 11, color: "var(--ink-3)" }}>· {arr.length} app</span>
            </div>
            <div style={{ border: "1px solid var(--line)", borderRadius: 14, overflow: "hidden", background: "var(--surface)" }}>
              {arr.map(i => (
                <button key={i.id} onClick={() => setDetailId(i.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "12px 14px", border: "none", borderBottom: "1px solid var(--line-2)", background: "var(--surface)", cursor: "pointer", textAlign: "left" }}>
                  <StatusDot status={i.status} pulse />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>{i.app}</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{i.city} · v{i.version}</div>
                  </div>
                  <SubBadge sub={i.sub} size="sm" />
                  <Icon name="chevronR" size={16} style={{ color: "var(--ink-3)" }} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  })();

  const AlertsScreen = (
    <div style={{ padding: 16 }}>
      {MD.alerts.map((a, idx) => {
        const m = SEV_META[a.sev];
        return (
          <div key={idx} style={{ display: "flex", gap: 12, padding: 14, marginBottom: 10, border: "1px solid var(--line)", borderRadius: 14, background: "var(--surface)" }}>
            <span style={{ width: 34, height: 34, borderRadius: 9, display: "grid", placeItems: "center", flexShrink: 0, background: m.bg, color: m.c }}><Icon name={m.icon} size={17} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, color: "var(--ink)", lineHeight: 1.4 }}>{a.msg}</div>
              <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 4 }}><strong style={{ color: "var(--ink-2)" }}>{a.inst}</strong> · {a.time}</div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const BillingScreen = (() => {
    const risk = all.filter(i => i.sub !== "paid").sort((a, b) => a.dueDays - b.dueDays);
    return (
      <div style={{ padding: 16 }}>
        <div style={{ padding: 16, borderRadius: 16, background: "linear-gradient(120deg,var(--navy),#23252e)", color: "#fff", marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,.6)" }}>Monthly Recurring Revenue</div>
          <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 28, marginTop: 3 }}>{mrpFull(k.mrr)}</div>
          <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
            <div><div style={{ fontSize: 11, color: "rgba(255,255,255,.5)" }}>Berisiko</div><div style={{ fontWeight: 600, color: "#f0a89f" }}>{mrp(k.atRisk)}</div></div>
            <div><div style={{ fontSize: 11, color: "rgba(255,255,255,.5)" }}>Nunggak</div><div style={{ fontWeight: 600 }}>{k.overdue}</div></div>
            <div><div style={{ fontSize: 11, color: "rgba(255,255,255,.5)" }}>Telat</div><div style={{ fontWeight: 600 }}>{k.late}</div></div>
          </div>
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink-2)", marginBottom: 10, letterSpacing: ".04em", textTransform: "uppercase" }}>Pembayaran bermasalah</div>
        <div style={{ border: "1px solid var(--line)", borderRadius: 14, overflow: "hidden", background: "var(--surface)" }}>
          {risk.map(i => (
            <button key={i.id} onClick={() => setDetailId(i.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "12px 14px", border: "none", borderBottom: "1px solid var(--line-2)", background: "var(--surface)", cursor: "pointer", textAlign: "left" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>{i.app}</div>
                <div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{i.client} · {mrpFull(i.mrr)}</div>
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: i.dueDays < 0 ? "var(--crit)" : "var(--warn)" }}>{i.dueDays < 0 ? `−${Math.abs(i.dueDays)}h` : `${i.dueDays}h`}</span>
              <SubBadge sub={i.sub} size="sm" />
            </button>
          ))}
        </div>
      </div>
    );
  })();

  // ---- detail screen ----
  const DetailScreen = detail && (
    <div style={{ position: "absolute", inset: 0, background: "var(--bg)", zIndex: 20, display: "flex", flexDirection: "column", animation: "rtgSlideUp .26s cubic-bezier(.2,.8,.2,1)" }}>
      <div style={{ background: "linear-gradient(160deg,var(--navy),#23252e)", color: "#fff", padding: "14px 16px 18px" }}>
        <button onClick={() => setDetailId(null)} style={{ display: "inline-flex", alignItems: "center", gap: 5, border: "none", background: "transparent", color: "rgba(255,255,255,.75)", fontSize: 13, fontWeight: 600, cursor: "pointer", marginBottom: 12, fontFamily: "var(--f-sans)" }}>
          <Icon name="chevronR" size={16} style={{ transform: "rotate(180deg)" }} /> Kembali
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}><StatusBadge status={detail.status} size="sm" /><IntegrityBadge integrity={detail.integrity} size="sm" /></div>
        <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 22 }}>{detail.app}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "rgba(255,255,255,.65)", marginTop: 4 }}><Avatar name={detail.pt} size={18} /> {detail.pt}</div>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          <div style={{ flex: 1, padding: 12, border: "1px solid var(--line)", borderRadius: 12, background: "var(--surface)" }}>
            <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Uptime</div><div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 19, color: "var(--ink)" }}>{detail.uptime.toFixed(1)}%</div></div>
          <div style={{ flex: 1, padding: 12, border: "1px solid var(--line)", borderRadius: 12, background: "var(--surface)" }}>
            <div style={{ fontSize: 11, color: "var(--ink-3)" }}>User aktif</div><div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 19, color: "var(--ink)" }}>{detail.users}</div></div>
          <div style={{ flex: 1, padding: 12, border: "1px solid var(--line)", borderRadius: 12, background: "var(--surface)" }}>
            <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Versi</div><div style={{ fontFamily: "var(--f-mono)", fontWeight: 600, fontSize: 15, color: "var(--ink)", marginTop: 3 }}>{detail.version}</div></div>
        </div>
        <div style={{ padding: 14, border: "1px solid var(--line)", borderRadius: 14, background: "var(--surface)", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}><Icon name="shield" size={15} style={{ color: detail.integrity === "ok" ? "var(--ok)" : "var(--crit)" }} /><span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em", color: "var(--ink-2)" }}>Integrity</span></div>
          {detail.integrity !== "ok" && <div style={{ padding: "9px 11px", borderRadius: 9, background: "var(--crit-bg)", color: "var(--crit)", fontSize: 12, fontWeight: 600, marginBottom: 10 }}>{detail.integrity === "clone" ? "Terdeteksi berjalan di host tak dikenal" : "IP server berbeda dari terdaftar"}</div>}
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "3px 0" }}><span style={{ color: "var(--ink-3)" }}>Domain</span><span style={{ fontFamily: "var(--f-mono)", fontSize: 11, color: detail.fp.regDomain !== detail.fp.curDomain ? "var(--crit)" : "var(--ink)" }}>{detail.fp.curDomain}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "3px 0" }}><span style={{ color: "var(--ink-3)" }}>IP</span><span style={{ fontFamily: "var(--f-mono)", fontSize: 11, color: detail.fp.regIp !== detail.fp.curIp ? "var(--crit)" : "var(--ink)" }}>{detail.fp.curIp}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "3px 0" }}><span style={{ color: "var(--ink-3)" }}>Lisensi</span><span style={{ fontFamily: "var(--f-mono)", fontSize: 11, color: "var(--ink)" }}>{detail.license}</span></div>
        </div>
        <div style={{ padding: 14, border: "1px solid var(--line)", borderRadius: 14, background: "var(--surface)", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div><div style={{ fontSize: 11, color: "var(--ink-3)" }}>{detail.plan} · langganan</div><div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 19, color: "var(--ink)" }}>{mrpFull(detail.mrr)}</div></div>
            <SubBadge sub={detail.sub} />
          </div>
        </div>
        {/* maintenance control */}
        <div style={{ padding: 14, border: "1px solid " + (detail.status === "maintenance" ? "var(--maint)" : "var(--line)"), borderRadius: 14, background: detail.status === "maintenance" ? "var(--maint-bg)" : "var(--surface)", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 34, height: 34, borderRadius: 9, display: "grid", placeItems: "center", background: "var(--maint-bg)", color: "var(--maint)" }}><Icon name="wrench" size={17} /></span>
            <div style={{ flex: 1 }}><div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>Force Maintenance</div><div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{detail.status === "maintenance" ? "Aktif — client tidak bisa akses" : "Aplikasi berjalan normal"}</div></div>
            <Toggle on={detail.status === "maintenance"} color="var(--maint)" onChange={v => { setOv(detail.id, { maintenance: v }); showToast(v ? "Maintenance diaktifkan" : "Aplikasi online kembali", v ? "maint" : "ok"); }} />
          </div>
          <button onClick={() => setClientScreen(detail.id)} style={{ width: "100%", marginTop: 12, padding: "10px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface)", color: "var(--ink-2)", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontFamily: "var(--f-sans)" }}>
            <Icon name="eye" size={16} /> Lihat layar client
          </button>
        </div>
        <button onClick={() => setConfirm(detail.id)} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "none", background: "var(--crit-bg)", color: "var(--crit)", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "var(--f-sans)" }}>
          <Icon name="ban" size={17} /> Revoke lisensi
        </button>
      </div>
    </div>
  );

  // ---- client maintenance screen (mobile) ----
  const csInst = clientScreen ? all.find(i => i.id === clientScreen) : null;
  const ClientScreen = csInst && (
    <div style={{ position: "absolute", inset: 0, zIndex: 40, background: "#15130d", backgroundImage: "radial-gradient(600px 300px at 50% -5%, rgba(237,162,51,.30), transparent)", color: "#fff", display: "flex", flexDirection: "column", animation: "rtgFade .2s" }}>
      <div style={{ padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,.7)", background: "rgba(255,255,255,.12)", padding: "4px 10px", borderRadius: 999 }}>PREVIEW · layar client</span>
        <button onClick={() => setClientScreen(null)} style={{ border: "none", background: "rgba(255,255,255,.12)", color: "#fff", width: 30, height: 30, borderRadius: 9, cursor: "pointer", display: "grid", placeItems: "center" }}><Icon name="x" size={16} /></button>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 28px 40px" }}>
        <div style={{ width: 70, height: 70, borderRadius: 18, background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.12)", display: "grid", placeItems: "center", marginBottom: 22 }}><Icon name="wrench" size={32} style={{ color: "#f0b766" }} /></div>
        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".14em", textTransform: "uppercase", color: "rgba(240,183,102,.9)", marginBottom: 10 }}>Sedang Dalam Pemeliharaan</div>
        <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 24 }}>{csInst.app}</div>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: "rgba(255,255,255,.72)", marginTop: 14 }}>Akses dipulihkan setelah tagihan langganan ({mrpFull(csInst.mrr)}) diselesaikan.</p>
        <div style={{ marginTop: 22, padding: "14px 18px", borderRadius: 12, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", width: "100%" }}>
          <div style={{ fontSize: 11.5, color: "rgba(255,255,255,.5)" }}>Hubungi</div>
          <div style={{ fontFamily: "var(--f-mono)", fontSize: 16, marginTop: 3 }}>+62 812-3456-7890</div>
        </div>
        <div style={{ marginTop: 28, display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, color: "rgba(255,255,255,.4)" }}><RelayMark size={16} /> Relay Tenant Guard</div>
      </div>
    </div>
  );

  const screens = { home: Home, tenants: TenantsScreen, alerts: AlertsScreen, billing: BillingScreen };
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "var(--bg)", position: "relative", fontFamily: "var(--f-sans)" }}>
      <div style={{ flex: 1, overflow: "auto", paddingBottom: 6 }}>{screens[tab]}</div>
      {/* bottom nav */}
      <div style={{ display: "flex", borderTop: "1px solid var(--line)", background: "var(--surface)", padding: "6px 6px 4px" }}>
        {TABS.map(([id, label, icon]) => {
          const a = tab === id;
          const badge = id === "alerts" ? k.offline + k.clones : id === "billing" ? k.overdue : 0;
          return (
            <button key={id} onClick={() => { setTab(id); setDetailId(null); }} style={{ flex: 1, border: "none", background: "transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 0", position: "relative" }}>
              <div style={{ position: "relative" }}>
                <Icon name={icon} size={21} style={{ color: a ? "var(--brand)" : "var(--ink-3)" }} stroke={a ? 2.3 : 1.9} />
                {badge > 0 && <span style={{ position: "absolute", top: -4, right: -7, fontSize: 9, fontWeight: 700, color: "#fff", background: "var(--crit)", minWidth: 14, height: 14, borderRadius: 7, display: "grid", placeItems: "center", padding: "0 3px" }}>{badge}</span>}
              </div>
              <span style={{ fontSize: 10.5, fontWeight: a ? 700 : 500, color: a ? "var(--brand)" : "var(--ink-3)" }}>{label}</span>
            </button>
          );
        })}
      </div>
      {DetailScreen}
      {ClientScreen}
      {/* confirm revoke */}
      {confirm && (
        <div style={{ position: "absolute", inset: 0, zIndex: 50, background: "rgba(8,12,22,.55)", display: "flex", alignItems: "flex-end" }} onClick={() => setConfirm(null)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "100%", background: "var(--surface)", borderRadius: "20px 20px 0 0", padding: 20, animation: "rtgSlideUp .26s cubic-bezier(.2,.8,.2,1)" }}>
            <div style={{ width: 36, height: 4, borderRadius: 2, background: "var(--line)", margin: "0 auto 16px" }} />
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <span style={{ width: 40, height: 40, borderRadius: 11, background: "var(--crit-bg)", color: "var(--crit)", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon name="ban" size={20} /></span>
              <div><div style={{ fontWeight: 700, fontSize: 16, color: "var(--ink)" }}>Revoke lisensi?</div><div style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 3 }}>Instance akan langsung diblokir & berhenti berjalan di server client.</div></div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setConfirm(null)} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid var(--line)", background: "var(--surface)", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "var(--f-sans)" }}>Batal</button>
              <button onClick={() => { setOv(confirm, { blocked: true }); setConfirm(null); showToast("Lisensi di-revoke", "crit"); }} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "var(--crit)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "var(--f-sans)" }}>Revoke</button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div style={{ position: "absolute", bottom: 76, left: "50%", transform: "translateX(-50%)", zIndex: 60, display: "flex", alignItems: "center", gap: 9, padding: "10px 15px", borderRadius: 11, background: "var(--navy)", color: "#fff", fontSize: 13, fontWeight: 500, boxShadow: "0 12px 30px rgba(0,0,0,.3)", whiteSpace: "nowrap", animation: "rtgToast .3s" }}>
          <Icon name={toast.type === "crit" ? "ban" : toast.type === "maint" ? "wrench" : "check"} size={15} style={{ color: toast.type === "crit" ? "#f0a89f" : toast.type === "maint" ? "#c4b0ff" : "#7fe3b4" }} /> {toast.msg}
        </div>
      )}
    </div>
  );
}
window.MobileApp = MobileApp;
