/* Relay Tenant Guard — Web dashboard: shell, views, drawer */

// ---- nav config ----
const NAV = [
  { group: "Monitoring", items: [
    { id: "overview", label: "Overview", icon: "grid" },
    { id: "tenants", label: "Tenants", icon: "server" },
    { id: "map", label: "Server Map", icon: "map" },
    { id: "alerts", label: "Alerts", icon: "bell" },
  ]},
  { group: "Revenue", items: [
    { id: "billing", label: "Billing", icon: "card" },
    { id: "licenses", label: "Lisensi & Integrity", icon: "key" },
  ]},
  { group: "Control", items: [
    { id: "maintenance", label: "Maintenance", icon: "wrench" },
  ]},
];

// ============================================================ Sidebar
function Sidebar({ view, setView, kpis }) {
  const badges = { alerts: kpis.offline + kpis.clones, maintenance: kpis.maintenance, billing: kpis.overdue + kpis.late };
  return (
    <aside style={{ width: 232, background: "var(--navy)", color: "#fff", display: "flex", flexDirection: "column",
      flexShrink: 0, borderRight: "1px solid rgba(255,255,255,.06)" }}>
      <div style={{ padding: "18px 18px 16px" }}><Wordmark light /></div>
      <nav style={{ flex: 1, overflow: "auto", padding: "4px 12px" }}>
        {NAV.map(sec => (
          <div key={sec.group} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".14em", color: "rgba(255,255,255,.34)",
              padding: "0 10px 7px", textTransform: "uppercase" }}>{sec.group}</div>
            {sec.items.map(it => {
              const active = view === it.id; const b = badges[it.id];
              return (
                <button key={it.id} onClick={() => setView(it.id)}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "8px 10px", marginBottom: 2,
                    borderRadius: 9, border: "none", cursor: "pointer", textAlign: "left",
                    background: active ? "rgba(237,162,51,.20)" : "transparent",
                    color: active ? "#fff" : "rgba(255,255,255,.66)", fontSize: 13.5, fontWeight: active ? 600 : 500,
                    fontFamily: "var(--f-sans)", position: "relative", transition: "background .12s" }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,.05)"; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}>
                  {active && <span style={{ position: "absolute", left: -12, top: 8, bottom: 8, width: 3, borderRadius: 3, background: "var(--brand)" }} />}
                  <Icon name={it.icon} size={17} stroke={active ? 2.2 : 1.9} />
                  <span style={{ flex: 1 }}>{it.label}</span>
                  {b > 0 && <span style={{ fontSize: 10.5, fontWeight: 700, color: "#fff", background: it.id === "billing" ? "var(--warn)" : "var(--crit)",
                    minWidth: 18, height: 18, borderRadius: 9, display: "grid", placeItems: "center", padding: "0 5px" }}>{b}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div style={{ padding: 12, borderTop: "1px solid rgba(255,255,255,.07)" }}>
        <button onClick={() => setView("settings")} style={{ width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "8px 10px",
          borderRadius: 9, border: "none", background: view === "settings" ? "rgba(255,255,255,.08)" : "transparent", color: "rgba(255,255,255,.66)",
          fontSize: 13.5, fontWeight: 500, fontFamily: "var(--f-sans)", cursor: "pointer", marginBottom: 6 }}>
          <Icon name="settings" size={17} /> Settings
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 6px" }}>
          <Avatar name="Reza Pratama" size={32} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Reza Pratama</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,.45)" }}>IT Consultant · Admin</div>
          </div>
          <Icon name="logout" size={15} style={{ color: "rgba(255,255,255,.4)" }} />
        </div>
      </div>
    </aside>
  );
}

// ============================================================ Topbar
const VIEW_TITLES = {
  overview: ["Overview", "Pantauan menyeluruh seluruh deployment client"],
  tenants: ["Tenants", "Semua instance aplikasi yang ter-deploy"],
  map: ["Server Map", "Sebaran lokasi server & status real-time"],
  alerts: ["Alerts", "Notifikasi integrity, uptime & pembayaran"],
  billing: ["Billing", "Langganan, MRR & pendapatan berisiko"],
  licenses: ["Lisensi & Integrity", "Fingerprint, lisensi & deteksi clone"],
  maintenance: ["Maintenance Control", "Kendali layar maintenance jarak jauh"],
  settings: ["Settings", "Konfigurasi workspace"],
};
function Topbar({ view, query, setQuery }) {
  const [t, sub] = VIEW_TITLES[view] || VIEW_TITLES.overview;
  return (
    <header style={{ height: 62, flexShrink: 0, background: "var(--surface)", borderBottom: "1px solid var(--line)",
      display: "flex", alignItems: "center", gap: 16, padding: "0 22px" }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 16.5, color: "var(--ink)", lineHeight: 1.1 }}>{t}</div>
        <div style={{ fontSize: 12, color: "var(--ink-3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</div>
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surface-2)", border: "1px solid var(--line)",
        borderRadius: 9, padding: "0 11px", height: 38, width: 270 }}>
        <Icon name="search" size={16} style={{ color: "var(--ink-3)" }} />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari instance, PT, domain…"
          style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 13, color: "var(--ink)", fontFamily: "var(--f-sans)" }} />
        <kbd style={{ fontSize: 10.5, color: "var(--ink-3)", border: "1px solid var(--line)", borderRadius: 5, padding: "1px 5px", fontFamily: "var(--f-mono)" }}>⌘K</kbd>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "5px 10px 5px 8px", borderRadius: 999, background: "var(--ok-bg)" }}>
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--ok)", boxShadow: "0 0 0 3px color-mix(in oklab,var(--ok) 22%,transparent)" }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ok)" }}>Live</span>
      </div>
      <IconBtn name="refresh" title="Refresh" />
      <IconBtn name="bell" title="Alerts" />
    </header>
  );
}

window.RTGShell = { Sidebar, Topbar, NAV };
Object.assign(window, { Sidebar, Topbar });
