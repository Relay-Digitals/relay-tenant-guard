/* Relay Tenant Guard — Web views part 2 + drawer + preview + root */
const { applyOv, KpiCard, AlertRow, OverviewView, TenantsView, TenantRow } = window.RTGViews1;

// ============================================================ MAP
function MapView({ list, openInst }) {
  const byCity = {}; list.forEach(i => { (byCity[i.city] = byCity[i.city] || []).push(i); });
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
      <Card><ServerMap instances={list} height={560} large onPick={openInst} /></Card>
      <Card style={{ display: "flex", flexDirection: "column" }}>
        <SectionTitle>Per Lokasi</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, overflow: "auto" }}>
          {Object.entries(byCity).sort((a, b) => b[1].length - a[1].length).map(([city, arr]) => {
            const off = arr.filter(i => i.status === "offline").length;
            const issue = arr.filter(i => i.integrity !== "ok" || i.sub !== "paid").length;
            return (
              <div key={city} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 6px", borderBottom: "1px solid var(--line-2)" }}>
                <Icon name="pin" size={16} style={{ color: "var(--brand)" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{city}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{arr.length} instance{off ? ` · ${off} offline` : ""}</div>
                </div>
                {issue > 0 ? <span style={{ fontSize: 11, fontWeight: 700, color: "var(--crit)", background: "var(--crit-bg)", padding: "2px 8px", borderRadius: 999 }}>{issue}</span>
                  : <Icon name="check" size={16} style={{ color: "var(--ok)" }} />}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ============================================================ ALERTS
function AlertsView({ openByName }) {
  const [sev, setSev] = useState("all");
  const alerts = D.alerts.filter(a => sev === "all" || a.sev === sev);
  const Tab = ({ v, n }) => (
    <button onClick={() => setSev(v)} style={{ padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer",
      background: sev === v ? "var(--ink)" : "transparent", color: sev === v ? "#fff" : "var(--ink-2)", fontSize: 13, fontWeight: 600, fontFamily: "var(--f-sans)" }}>{n}</button>
  );
  return (
    <Card>
      <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 8 }}>
        <Tab v="all" n="Semua" /><Tab v="critical" n="Critical" /><Tab v="warning" n="Warning" /><Tab v="info" n="Info" />
        <div style={{ flex: 1 }} />
        <Btn size="sm" variant="ghost" icon="check">Tandai semua dibaca</Btn>
      </div>
      <div>{alerts.map((a, i) => <AlertRow key={i} a={a} onView={() => openByName(a.inst)} />)}</div>
    </Card>
  );
}

// ============================================================ BILLING
function BillingView({ list, kpis, openInst, setPreview }) {
  const risk = list.filter(i => i.sub !== "paid").sort((a, b) => a.dueDays - b.dueDays);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
        <KpiCard icon="card" label="MRR" value={rp(kpis.mrr)} sub="total langganan aktif" accent="var(--brand)" />
        <KpiCard icon="arrowDown" label="Berisiko" value={rp(kpis.atRisk)} sub={`${((kpis.atRisk / kpis.mrr) * 100).toFixed(0)}% dari MRR`} accent="var(--crit)" />
        <KpiCard icon="clock" label="Telat Bayar" value={kpis.late} sub="dalam grace period" accent="var(--warn)" />
        <KpiCard icon="ban" label="Nunggak" value={kpis.overdue} sub="grace period habis" accent="var(--crit)" />
      </div>
      <Card pad={0}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)" }}><SectionTitle sub="Diurutkan dari paling kritis">Pembayaran Bermasalah</SectionTitle></div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 820 }}>
            <thead><tr style={{ background: "var(--surface-2)" }}>
              {["Instance", "Client (PT)", "Plan", "Tagihan/bln", "Status", "Jatuh Tempo", "Aksi"].map((h, i) =>
                <th key={i} style={{ textAlign: i >= 3 && i <= 3 ? "right" : "left", fontSize: 11, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--ink-3)", padding: "10px 16px", whiteSpace: "nowrap" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {risk.map(i => (
                <tr key={i.id} style={{ borderBottom: "1px solid var(--line-2)" }}>
                  <td style={{ padding: "12px 16px" }}><div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", cursor: "pointer" }} onClick={() => openInst(i)}>{i.app}</div></td>
                  <td style={{ padding: "12px 16px", fontSize: 12.5, color: "var(--ink-2)" }}>{i.pt}</td>
                  <td style={{ padding: "12px 16px", fontSize: 12.5, color: "var(--ink-2)" }}>{i.plan}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontFamily: "var(--f-mono)", fontSize: 12.5, color: "var(--ink)" }}>{rpFull(i.mrr)}</td>
                  <td style={{ padding: "12px 16px" }}><SubBadge sub={i.sub} size="sm" /></td>
                  <td style={{ padding: "12px 16px", fontSize: 12.5, fontWeight: 600, color: i.dueDays < 0 ? "var(--crit)" : "var(--warn)" }}>
                    {i.dueDays < 0 ? `Lewat ${Math.abs(i.dueDays)} hari` : `${i.dueDays} hari lagi`}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <Btn size="sm" variant="ghost" icon="send">Ingatkan</Btn>
                      {i.sub === "overdue" && <Btn size="sm" variant="danger" icon="wrench" onClick={() => setPreview(i)}>Maintenance</Btn>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ============================================================ LICENSES / INTEGRITY
function LicensesView({ list, openInst }) {
  const sorted = [...list].sort((a, b) => ({ clone: 0, mismatch: 1, ok: 2 }[a.integrity] - { clone: 0, mismatch: 1, ok: 2 }[b.integrity]));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <Card style={{ display: "flex", gap: 16, alignItems: "center", background: "linear-gradient(100deg,var(--navy),#23252e)", border: "none", color: "#fff" }}>
        <span style={{ width: 46, height: 46, borderRadius: 12, display: "grid", placeItems: "center", background: "rgba(255,255,255,.1)" }}><Icon name="shield" size={24} /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 16 }}>Integrity Guard aktif di semua instance</div>
          <div style={{ fontSize: 12.5, color: "rgba(255,255,255,.6)" }}>Setiap install dikunci ke fingerprint unik (machine ID + domain + IP). Mismatch otomatis di-flag.</div>
        </div>
        <Mono style={{ color: "rgba(255,255,255,.55)", fontSize: 12 }}>{list.filter(i => i.integrity === "ok").length}/{list.length} verified</Mono>
      </Card>
      <Card pad={0}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
            <thead><tr style={{ background: "var(--surface-2)" }}>
              {["Instance", "Lisensi", "Domain (terdaftar → aktual)", "IP (terdaftar → aktual)", "Integrity", ""].map((h, i) =>
                <th key={i} style={{ textAlign: "left", fontSize: 11, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--ink-3)", padding: "11px 16px", whiteSpace: "nowrap" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {sorted.map(i => {
                const dMis = i.fp.regDomain !== i.fp.curDomain, iMis = i.fp.regIp !== i.fp.curIp;
                return (
                  <tr key={i.id} onClick={() => openInst(i)} style={{ cursor: "pointer", borderBottom: "1px solid var(--line-2)",
                    background: i.integrity === "clone" ? "color-mix(in oklab,var(--crit-bg) 50%,transparent)" : "transparent" }}>
                    <td style={{ padding: "12px 16px" }}><div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{i.app}</div><div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{i.client}</div></td>
                    <td style={{ padding: "12px 16px" }}><Mono style={{ fontSize: 11.5 }}>{i.license}</Mono></td>
                    <td style={{ padding: "12px 16px" }}>
                      <Mono style={{ fontSize: 11, color: "var(--ink-3)" }}>{i.fp.regDomain}</Mono>
                      {dMis && <div><Mono style={{ fontSize: 11, color: "var(--crit)" }}>→ {i.fp.curDomain}</Mono></div>}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <Mono style={{ fontSize: 11, color: "var(--ink-3)" }}>{i.fp.regIp}</Mono>
                      {iMis && <div><Mono style={{ fontSize: 11, color: "var(--crit)" }}>→ {i.fp.curIp}</Mono></div>}
                    </td>
                    <td style={{ padding: "12px 16px" }}><IntegrityBadge integrity={i.integrity} size="sm" /></td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}><Icon name="chevronR" size={16} style={{ color: "var(--ink-3)" }} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ============================================================ MAINTENANCE CONTROL
function MaintenanceView({ list, grace, setGrace, setOverride, setPreview, toast }) {
  const active = list.filter(i => i.status === "maintenance");
  const overdue = list.filter(i => i.sub === "overdue" && i.status !== "maintenance");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 16, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Card>
          <SectionTitle sub="Aktifkan / matikan layar maintenance dari jarak jauh per instance">Kendali Per Instance</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {list.map(i => (
              <div key={i.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 4px", borderBottom: "1px solid var(--line-2)" }}>
                <StatusDot status={i.status} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{i.app}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{i.client} · {i.sub === "paid" ? "Lunas" : i.sub === "late" ? `Telat ${i.dueDays}h` : `Nunggak ${Math.abs(i.dueDays)}h`}</div>
                </div>
                <Btn size="sm" variant="ghost" icon="eye" onClick={() => setPreview(i)}>Preview</Btn>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: i.status === "maintenance" ? "var(--maint)" : "var(--ink-3)", width: 64, textAlign: "right" }}>
                    {i.status === "maintenance" ? "Maintenance" : "Aktif"}</span>
                  <Toggle on={i.status === "maintenance"} color="var(--maint)" onChange={(v) => { setOverride(i.id, { maintenance: v }); toast(v ? `Layar maintenance AKTIF untuk ${i.app}` : `${i.app} kembali online`, v ? "maint" : "ok"); }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Card>
          <SectionTitle sub="Otomatis aktifkan maintenance saat nunggak">Auto Grace Period</SectionTitle>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
            <span style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 40, color: "var(--ink)" }}>{grace}</span>
            <span style={{ fontSize: 14, color: "var(--ink-2)" }}>hari setelah jatuh tempo</span>
          </div>
          <input type="range" min="0" max="30" value={grace} onChange={e => setGrace(+e.target.value)} style={{ width: "100%", accentColor: "var(--brand)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--ink-3)", marginTop: 4 }}><span>Langsung</span><span>30 hari</span></div>
          <div style={{ marginTop: 14, padding: 12, borderRadius: 10, background: "var(--warn-bg)", fontSize: 12.5, color: "var(--warn)", lineHeight: 1.5 }}>
            <Icon name="triangle" size={14} style={{ verticalAlign: -2, marginRight: 5 }} />
            <strong>{overdue.length} instance</strong> sudah lewat grace period & akan otomatis masuk maintenance.
          </div>
        </Card>
        <Card>
          <SectionTitle>Sedang Maintenance</SectionTitle>
          {active.length === 0 ? <div style={{ fontSize: 12.5, color: "var(--ink-3)", padding: "8px 0" }}>Tidak ada instance dalam maintenance.</div>
            : active.map(i => (
              <div key={i.id} style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 0", borderBottom: "1px solid var(--line-2)" }}>
                <span style={{ width: 28, height: 28, borderRadius: 7, display: "grid", placeItems: "center", background: "var(--maint-bg)", color: "var(--maint)" }}><Icon name="wrench" size={15} /></span>
                <div style={{ flex: 1 }}><div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink)" }}>{i.app}</div><div style={{ fontSize: 11, color: "var(--ink-3)" }}>{i.client}</div></div>
                <Btn size="sm" variant="ghost" onClick={() => setOverride(i.id, { maintenance: false })}>Aktifkan</Btn>
              </div>
            ))}
        </Card>
      </div>
    </div>
  );
}

// ============================================================ SETTINGS
function SettingsView() {
  const snippet = `curl -fsSL https://relay.guard/agent.sh | sh -s -- \\
  --license RTG-XXXX-XXXX-XXXX \\
  --tenant "PT Client" --app "App Name"`;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 920 }}>
      <Card>
        <SectionTitle sub="Identitas yang tampil di layar client">Workspace</SectionTitle>
        {[["Nama workspace", "Relay IT Consulting"], ["Kontak billing", "billing@relay.id"], ["No. WhatsApp", "+62 812-3456-7890"]].map(([l, v]) => (
          <Field key={l} label={l}><input defaultValue={v} style={{ padding: "9px 11px", borderRadius: 8, border: "1px solid var(--line)", fontSize: 13, fontFamily: "var(--f-sans)", marginBottom: 12 }} /></Field>
        ))}
      </Card>
      <Card>
        <SectionTitle sub="Jalankan di server client untuk mendaftarkan instance">Install Agent</SectionTitle>
        <pre style={{ background: "var(--navy)", color: "#e9e0cd", padding: 14, borderRadius: 10, fontFamily: "var(--f-mono)", fontSize: 12, lineHeight: 1.7, overflowX: "auto", whiteSpace: "pre-wrap" }}>{snippet}</pre>
        <div style={{ marginTop: 12 }}><SectionTitle>Channel Notifikasi</SectionTitle></div>
        {[["WhatsApp", true], ["Email", true], ["Telegram", false]].map(([l, on]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid var(--line-2)" }}>
            <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{l}</span><Toggle on={on} onChange={() => {}} />
          </div>
        ))}
      </Card>
    </div>
  );
}

window.RTGViews2 = { MapView, AlertsView, BillingView, LicensesView, MaintenanceView, SettingsView };
