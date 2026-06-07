/* Relay Tenant Guard — Web views + drawer + maintenance preview + root */

function applyOv(inst, ov) {
  if (!ov) return inst;
  const o = { ...inst };
  if (ov.maintenance !== undefined) { o.maintenance = ov.maintenance; o.status = ov.maintenance ? "maintenance" : (inst.maintenance ? "online" : inst.status); }
  if (ov.blocked) { o.blocked = true; o.status = "offline"; o.integrity = "clone"; }
  if (ov.acked) o.acked = true;
  return o;
}

// ---------------------------------------------------------- KPI card
function KpiCard({ icon, label, value, sub, accent = "var(--brand)", spark, onClick }) {
  return (
    <Card pad={16} style={{ cursor: onClick ? "pointer" : "default", display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9 }} onClick={onClick}>
        <span style={{ width: 30, height: 30, borderRadius: 8, display: "grid", placeItems: "center",
          background: "color-mix(in oklab," + accent + " 12%,transparent)", color: accent }}><Icon name={icon} size={17} /></span>
        <span style={{ fontSize: 12.5, color: "var(--ink-2)", fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 27, letterSpacing: "-0.02em", color: "var(--ink)", lineHeight: 1 }}>{value}</div>
          {sub && <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 5 }}>{sub}</div>}
        </div>
        {spark && <Sparkline data={spark} w={70} h={30} color={accent} />}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------- attention list
function AttentionRow({ inst, onClick }) {
  const reason = inst.integrity === "clone" ? ["Clone terdeteksi", "var(--crit)", "octagon"]
    : inst.status === "offline" ? ["Offline", "var(--crit)", "wifiOff"]
    : inst.sub === "overdue" ? [`Nunggak ${Math.abs(inst.dueDays)} hari`, "var(--crit)", "card"]
    : inst.integrity === "mismatch" ? ["IP mismatch", "var(--warn)", "triangle"]
    : inst.status === "maintenance" ? ["Maintenance aktif", "var(--maint)", "wrench"]
    : inst.sub === "late" ? [`Telat ${inst.dueDays} hari`, "var(--warn)", "clock"]
    : ["Degraded", "var(--warn)", "activity"];
  return (
    <button onClick={onClick} style={{ width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "10px 6px",
      border: "none", borderBottom: "1px solid var(--line-2)", background: "transparent", cursor: "pointer", textAlign: "left" }}
      onMouseEnter={e => e.currentTarget.style.background = "var(--surface-2)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
      <span style={{ width: 30, height: 30, borderRadius: 8, display: "grid", placeItems: "center", flexShrink: 0,
        background: "color-mix(in oklab," + reason[1] + " 12%,transparent)", color: reason[1] }}><Icon name={reason[2]} size={16} /></span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{inst.app}</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{inst.pt}</div>
      </div>
      <span style={{ fontSize: 11.5, fontWeight: 600, color: reason[1], whiteSpace: "nowrap" }}>{reason[0]}</span>
      <Icon name="chevronR" size={15} style={{ color: "var(--ink-3)" }} />
    </button>
  );
}

// ---------------------------------------------------------- alert row
function AlertRow({ a, onView }) {
  const m = SEV_META[a.sev];
  return (
    <div style={{ display: "flex", gap: 12, padding: "12px 4px", borderBottom: "1px solid var(--line-2)" }}>
      <span style={{ width: 32, height: 32, borderRadius: 8, display: "grid", placeItems: "center", flexShrink: 0,
        background: m.bg, color: m.c }}><Icon name={m.icon} size={17} /></span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: "var(--ink)", lineHeight: 1.4 }}>{a.msg}</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3 }}>
          <strong style={{ color: "var(--ink-2)", fontWeight: 600 }}>{a.inst}</strong> · {a.pt} · {a.time}
        </div>
      </div>
      {onView && <Btn size="sm" variant="ghost" onClick={onView}>Lihat</Btn>}
    </div>
  );
}

// ============================================================ OVERVIEW
function OverviewView({ list, kpis, openInst, setView }) {
  const attention = list.filter(i => i.integrity !== "ok" || i.status === "offline" || i.sub !== "paid" || i.status === "maintenance")
    .sort((a, b) => sevRank(b) - sevRank(a)).slice(0, 6);
  function sevRank(i) { return (i.integrity === "clone" ? 5 : 0) + (i.status === "offline" ? 4 : 0) + (i.sub === "overdue" ? 3 : 0) + (i.integrity === "mismatch" ? 2 : 0) + (i.sub === "late" ? 1 : 0); }
  const spk = (a, b) => Array.from({ length: 12 }, (_, i) => a + Math.round(Math.sin(i / 2) * b + (i % 3)));
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14 }}>
        <KpiCard icon="server" label="Total Instance" value={kpis.instances} sub={`di ${kpis.clients} client (PT)`} spark={spk(28, 2)} />
        <KpiCard icon="pulse" label="Online" value={kpis.online} sub={`${((kpis.online / kpis.instances) * 100).toFixed(0)}% sehat`} accent="var(--ok)" spark={spk(24, 1)} />
        <KpiCard icon="wifiOff" label="Offline" value={kpis.offline} sub="butuh investigasi" accent="var(--crit)" onClick={() => setView("alerts")} />
        <KpiCard icon="octagon" label="Integrity Alert" value={kpis.integrity} sub={`${kpis.clones} clone terdeteksi`} accent="var(--crit)" onClick={() => setView("licenses")} />
        <KpiCard icon="card" label="Pendapatan Berisiko" value={rp(kpis.atRisk)} sub={`${kpis.overdue} nunggak · ${kpis.late} telat`} accent="var(--warn)" onClick={() => setView("billing")} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 16 }}>
        <Card>
          <SectionTitle sub="Klik node untuk detail" right={<Btn size="sm" variant="ghost" icon="external" onClick={() => setView("map")}>Perbesar</Btn>}>Server Locations</SectionTitle>
          <ServerMap instances={list} height={326} onPick={openInst} />
        </Card>
        <Card style={{ display: "flex", flexDirection: "column" }}>
          <SectionTitle right={<span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--crit)", background: "var(--crit-bg)", padding: "2px 8px", borderRadius: 999 }}>{attention.length}</span>}>Perlu Perhatian</SectionTitle>
          <div style={{ flex: 1, overflow: "auto", margin: "0 -6px" }}>
            {attention.map(i => <AttentionRow key={i.id} inst={i} onClick={() => openInst(i)} />)}
          </div>
        </Card>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 16 }}>
        <Card>
          <SectionTitle sub="8 alert terbaru" right={<Btn size="sm" variant="ghost" onClick={() => setView("alerts")}>Semua alert</Btn>}>Recent Alerts</SectionTitle>
          <div>{D.alerts.slice(0, 5).map((a, i) => <AlertRow key={i} a={a} />)}</div>
        </Card>
        <Card>
          <SectionTitle right={<Btn size="sm" variant="ghost" onClick={() => setView("billing")}>Detail</Btn>}>Revenue</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ fontSize: 12, color: "var(--ink-3)" }}>Monthly Recurring Revenue</div>
              <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 30, color: "var(--ink)", letterSpacing: "-0.02em" }}>{rpFull(kpis.mrr)}</div>
            </div>
            <div style={{ height: 1, background: "var(--line-2)" }} />
            {[["Lunas", kpis.mrr - kpis.atRisk, "var(--ok)"], ["Berisiko (telat/nunggak)", kpis.atRisk, "var(--crit)"]].map(([t, v, c]) => (
              <div key={t} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: "var(--ink-2)" }}><span style={{ width: 8, height: 8, borderRadius: 2, background: c }} />{t}</span>
                <span style={{ fontFamily: "var(--f-mono)", fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{rpFull(v)}</span>
              </div>
            ))}
            <div style={{ height: 9, borderRadius: 999, overflow: "hidden", display: "flex", background: "var(--line-2)" }}>
              <div style={{ width: ((kpis.mrr - kpis.atRisk) / kpis.mrr * 100) + "%", background: "var(--ok)" }} />
              <div style={{ flex: 1, background: "var(--crit)" }} />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ============================================================ TENANTS table
function TenantsView({ list, openInst }) {
  const [fStatus, setFStatus] = useState("all");
  const [fSub, setFSub] = useState("all");
  const [grouped, setGrouped] = useState(true);
  const filtered = list.filter(i =>
    (fStatus === "all" || (fStatus === "issues" ? (i.status === "offline" || i.status === "degraded" || i.status === "maintenance") : i.status === fStatus)) &&
    (fSub === "all" || i.sub === fSub));
  const Chip = ({ v, set, val, children }) => (
    <button onClick={() => set(val)} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid " + (v === val ? "var(--brand)" : "var(--line)"),
      background: v === val ? "var(--brand-bg)" : "var(--surface)", color: v === val ? "var(--brand)" : "var(--ink-2)",
      fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "var(--f-sans)" }}>{children}</button>
  );
  // group
  const groups = {};
  filtered.forEach(i => { (groups[i.pt] = groups[i.pt] || []).push(i); });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Chip v={fStatus} set={setFStatus} val="all">Semua status</Chip>
        <Chip v={fStatus} set={setFStatus} val="online">Online</Chip>
        <Chip v={fStatus} set={setFStatus} val="offline">Offline</Chip>
        <Chip v={fStatus} set={setFStatus} val="maintenance">Maintenance</Chip>
        <span style={{ width: 1, height: 22, background: "var(--line)", margin: "0 4px" }} />
        <Chip v={fSub} set={setFSub} val="all">Semua langganan</Chip>
        <Chip v={fSub} set={setFSub} val="overdue">Nunggak</Chip>
        <Chip v={fSub} set={setFSub} val="late">Telat</Chip>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12.5, color: "var(--ink-3)" }}>{filtered.length} instance</span>
        <button onClick={() => setGrouped(!grouped)} style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 12px", borderRadius: 8,
          border: "1px solid var(--line)", background: grouped ? "var(--brand-bg)" : "var(--surface)", color: grouped ? "var(--brand)" : "var(--ink-2)",
          fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "var(--f-sans)" }}>
          <Icon name="building" size={15} /> Group per PT
        </button>
      </div>
      <Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 940 }}>
            <thead>
              <tr style={{ background: "var(--surface-2)" }}>
                {["", "Instance / App", "Client (PT)", "Lokasi", "Endpoint", "Versi", "User", "Langganan", "Integrity", ""].map((h, i) => (
                  <th key={i} style={{ textAlign: i === 6 ? "right" : "left", fontSize: 11, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase",
                    color: "var(--ink-3)", padding: "11px 14px", borderBottom: "1px solid var(--line)", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grouped
                ? Object.entries(groups).map(([pt, arr]) => (
                  <React.Fragment key={pt}>
                    <tr><td colSpan={10} style={{ background: "var(--surface-2)", padding: "7px 14px", borderBottom: "1px solid var(--line)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <Avatar name={pt} size={22} />
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>{pt}</span>
                        <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>· {arr.length} aplikasi · {rp(arr.reduce((s, x) => s + x.mrr, 0))}/bln</span>
                      </div>
                    </td></tr>
                    {arr.map(i => <TenantRow key={i.id} i={i} onClick={() => openInst(i)} />)}
                  </React.Fragment>
                ))
                : filtered.map(i => <TenantRow key={i.id} i={i} onClick={() => openInst(i)} showPt />)}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
function TenantRow({ i, onClick, showPt }) {
  return (
    <tr onClick={onClick} style={{ cursor: "pointer", borderBottom: "1px solid var(--line-2)" }}
      onMouseEnter={e => e.currentTarget.style.background = "var(--surface-2)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
      <td style={{ padding: "12px 14px", paddingRight: 0 }}><StatusDot status={i.status} pulse /></td>
      <td style={{ padding: "12px 14px" }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>{i.app}</div>
        <div style={{ fontSize: 11, color: "var(--ink-3)" }}>{i.env}</div>
      </td>
      <td style={{ padding: "12px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Avatar name={i.pt} size={22} /><span style={{ fontSize: 12.5, color: "var(--ink-2)", whiteSpace: "nowrap" }}>{i.client}</span></div>
      </td>
      <td style={{ padding: "12px 14px", fontSize: 12.5, color: "var(--ink-2)", whiteSpace: "nowrap" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Icon name="pin" size={13} style={{ color: "var(--ink-3)" }} />{i.city}</span>
      </td>
      <td style={{ padding: "12px 14px" }}>
        <Mono style={{ fontSize: 11.5, color: i.integrity === "clone" ? "var(--crit)" : "var(--ink-2)" }}>{i.fp.curDomain}</Mono>
        <div><Mono style={{ fontSize: 11, color: "var(--ink-3)" }}>{i.ip}</Mono></div>
      </td>
      <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
        <Mono style={{ color: "var(--ink)" }}>{i.version}</Mono>
        {i.outdated && <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, color: "var(--warn)", background: "var(--warn-bg)", padding: "1px 5px", borderRadius: 4 }}>lama</span>}
      </td>
      <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: "var(--f-mono)", fontSize: 12.5, color: "var(--ink-2)" }}>{i.users || "—"}</td>
      <td style={{ padding: "12px 14px" }}><SubBadge sub={i.sub} size="sm" /></td>
      <td style={{ padding: "12px 14px" }}><IntegrityBadge integrity={i.integrity} size="sm" /></td>
      <td style={{ padding: "12px 14px", textAlign: "right" }}><Icon name="chevronR" size={16} style={{ color: "var(--ink-3)" }} /></td>
    </tr>
  );
}

window.RTGViews1 = { applyOv, KpiCard, AttentionRow, AlertRow, OverviewView, TenantsView, TenantRow };
Object.assign(window, { applyOv, KpiCard, AttentionRow, AlertRow, OverviewView, TenantsView, TenantRow });
