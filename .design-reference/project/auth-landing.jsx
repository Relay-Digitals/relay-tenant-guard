/* Relay Tenant Guard — Landing page (marketing). Reuses console vocabulary. */
const K = window.RTG.kpis;
const lrp = window.RTG.fmt.rp;

// ---- small marketing console snapshot (sells the product visually) ----
function ConsolePreview({ compact = false }) {
  const rows = [
    { app: "RetailPOS", pt: "Garuda Retail", status: "online", sub: "paid", spark: [12, 14, 11, 16, 13, 15, 12, 14], integ: "ok" },
    { app: "Klinika HIS", pt: "Mitra Sehat", status: "degraded", sub: "late", spark: [10, 12, 18, 22, 17, 24, 20, 26], integ: "mismatch" },
    { app: "Inventory Sync", pt: "Garuda Retail", status: "offline", sub: "overdue", spark: [14, 9, 12, 7, 10, 4, 6, 3], integ: "clone" },
    { app: "Hotel PMS", pt: "Bali Hospitality", status: "maintenance", sub: "paid", spark: [13, 12, 14, 12, 13, 12, 13, 12], integ: "ok" },
  ];
  return (
    <div style={{ background: "var(--surface)", borderRadius: 16, border: "1px solid var(--line)",
      boxShadow: "var(--sh-card)", overflow: "hidden" }}>
      {/* topbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 16px", borderBottom: "1px solid var(--line-2)", background: "var(--surface-2)" }}>
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--ok)" }} />
        <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>Console</span>
        <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>Semua instance</span>
        <div style={{ flex: 1 }} />
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 600, color: "var(--ink-2)",
          background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 999, padding: "3px 10px" }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ok)" }} /> Live
        </span>
      </div>
      {/* kpi tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 1, background: "var(--line-2)" }}>
        {[["Instance", K.instances, "var(--ink)"], ["Online", K.online, "var(--ok)"], ["Offline", K.offline, "var(--crit)"], ["Integrity", K.integrity, "var(--rust)"]].map(([l, v, c]) => (
          <div key={l} style={{ background: "var(--surface)", padding: "12px 14px" }}>
            <div style={{ fontSize: 10.5, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: ".05em", fontWeight: 600 }}>{l}</div>
            <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 24, color: c, lineHeight: 1.1, marginTop: 2 }}>{v}</div>
          </div>
        ))}
      </div>
      {/* rows */}
      <div>
        {rows.map((r, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", borderTop: "1px solid var(--line-2)" }}>
            <StatusDot status={r.status} pulse />
            <div style={{ minWidth: 0, width: compact ? 120 : 150 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.app}</div>
              <div style={{ fontSize: 11, color: "var(--ink-3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.pt}</div>
            </div>
            {!compact && <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
              <Sparkline data={r.spark} w={120} h={30} color={r.status === "offline" ? "var(--crit)" : r.status === "degraded" ? "var(--warn)" : "var(--brand)"} />
            </div>}
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 7 }}>
              <IntegrityBadge integrity={r.integ} size="sm" />
              <StatusBadge status={r.status} size="sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: "activity", c: "var(--ok)", t: "Uptime & heartbeat real-time", d: "Pantau status, response time, dan resource (CPU/RAM/disk) tiap instance. Tahu lebih dulu sebelum client menelepon." },
  { icon: "shield", c: "var(--rust)", t: "Integritas & anti-clone", d: "Fingerprint machine-ID, domain, dan IP. Deteksi instance yang dipindah, di-clone, atau berjalan di host tak dikenal." },
  { icon: "wrench", c: "var(--maint)", t: "Force maintenance jarak jauh", d: "Tampilkan layar pemeliharaan ke pengguna client dengan satu klik — pesan bisa dikustom per instance." },
  { icon: "card", c: "var(--brand)", t: "Langganan & penagihan", d: "Lacak MRR, grace period, dan tunggakan. Otomatis kunci akses saat tagihan lewat tempo." },
];

// ============================================================ WEB landing
function LandingWeb({ go }) {
  return (
    <div style={{ background: "var(--bg)", color: "var(--ink)", fontFamily: "var(--f-sans)", minHeight: "100%" }}>
      {/* nav */}
      <div style={{ position: "sticky", top: 0, zIndex: 10, display: "flex", alignItems: "center", gap: 28,
        padding: "16px 44px", background: "color-mix(in oklab, var(--bg) 86%, transparent)", backdropFilter: "blur(10px)",
        borderBottom: "1px solid var(--line)" }}>
        <Brand />
        <div style={{ display: "flex", gap: 26, marginLeft: 18 }}>
          {["Fitur", "Keamanan", "Harga", "Dokumen"].map(l => (
            <span key={l} style={{ fontSize: 13.5, fontWeight: 500, color: "var(--ink-2)", cursor: "pointer" }}>{l}</span>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={() => go("login")} style={{ border: "none", background: "transparent", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "var(--ink)", fontFamily: "var(--f-sans)" }}>Masuk</button>
        <Btn variant="primary" icon="arrowUp" style={{ transform: "rotate(0)" }} onClick={() => go("register")}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>Coba gratis</span>
        </Btn>
      </div>

      {/* hero */}
      <div style={{ display: "grid", gridTemplateColumns: "1.04fr 1fr", gap: 48, alignItems: "center", padding: "56px 44px 40px" }}>
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 12px 5px 6px", borderRadius: 999,
            background: "var(--brand-bg)", color: "var(--brand-ink)", fontSize: 12, fontWeight: 600, marginBottom: 22 }}>
            <span style={{ background: "var(--brand)", color: "#fff", fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 999 }}>BARU</span>
            Deteksi clone instance otomatis
          </div>
          <h1 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 700, fontSize: 52, lineHeight: 1.04, letterSpacing: "-0.025em" }}>
            Kendali penuh atas setiap <span style={{ fontFamily: "var(--f-serif)", fontStyle: "italic", fontWeight: 500, color: "var(--brand)" }}>instance</span> aplikasi client.
          </h1>
          <p style={{ margin: "20px 0 0", fontSize: 17, lineHeight: 1.6, color: "var(--ink-2)", maxWidth: 480 }}>
            Relay Tenant Guard memantau uptime, integritas lisensi, dan tagihan dari seluruh deployment multi-tenant Anda — dalam satu console yang ringkas.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 30 }}>
            <Btn variant="primary" size="md" icon="arrowUp" onClick={() => go("register")} style={{ height: 48, padding: "0 22px", fontSize: 14.5 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>Mulai pantau gratis</span>
            </Btn>
            <Btn variant="default" size="md" icon="eye" onClick={() => go("login")} style={{ height: 48, padding: "0 20px", fontSize: 14.5 }}>Lihat demo console</Btn>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 26, color: "var(--ink-3)", fontSize: 12.5 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name="check" size={15} style={{ color: "var(--ok)" }} /> Tanpa kartu kredit</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name="check" size={15} style={{ color: "var(--ok)" }} /> Agent ringan 1 baris</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name="check" size={15} style={{ color: "var(--ok)" }} /> Server di Indonesia</span>
          </div>
        </div>
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", inset: "-8% -6%", background: "radial-gradient(420px 320px at 70% 20%, rgba(237,162,51,.18), transparent)", zIndex: 0 }} />
          <div style={{ position: "relative", zIndex: 1 }}><ConsolePreview /></div>
        </div>
      </div>

      {/* trust band */}
      <div style={{ display: "flex", alignItems: "center", gap: 40, padding: "22px 44px", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        {[[K.instances, "instance dipantau"], [K.clients, "perusahaan client"], ["99.9%", "uptime SLA"], [lrp(K.mrr), "MRR diawasi"]].map(([v, l], i) => (
          <React.Fragment key={l}>
            {i > 0 && <span style={{ width: 1, height: 34, background: "var(--line)" }} />}
            <div>
              <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 26, color: "var(--ink)", lineHeight: 1 }}>{v}</div>
              <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 4 }}>{l}</div>
            </div>
          </React.Fragment>
        ))}
        <div style={{ flex: 1 }} />
        <span style={{ fontFamily: "var(--f-serif)", fontStyle: "italic", fontSize: 15, color: "var(--ink-3)" }}>Dipercaya vendor SaaS di 11 kota.</span>
      </div>

      {/* features */}
      <div style={{ padding: "52px 44px 30px" }}>
        <h2 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 30, letterSpacing: "-0.02em" }}>
          Satu console untuk seluruh armada deployment.
        </h2>
        <p style={{ margin: "10px 0 30px", fontSize: 15, color: "var(--ink-2)", maxWidth: 560 }}>
          Dari uptime sampai penagihan, semua yang Anda butuhkan untuk menjaga aplikasi client tetap hidup, aman, dan terbayar.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {FEATURES.map(f => (
            <div key={f.t} style={{ display: "flex", gap: 15, padding: 20, borderRadius: 16, background: "var(--surface)", border: "1px solid var(--line)", boxShadow: "var(--sh-card)" }}>
              <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 12, display: "grid", placeItems: "center",
                background: "color-mix(in oklab," + f.c + " 13%, transparent)", color: f.c }}><Icon name={f.icon} size={22} /></span>
              <div>
                <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 16.5, color: "var(--ink)" }}>{f.t}</div>
                <div style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--ink-2)", marginTop: 5 }}>{f.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA band */}
      <div style={{ margin: "20px 44px 0", borderRadius: 22, overflow: "hidden", background: "linear-gradient(120deg,#16171C,#211d14)", color: "#fff", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(600px 300px at 85% -20%, rgba(237,162,51,.28), transparent)" }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 30, padding: "40px 44px" }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 28, letterSpacing: "-0.02em" }}>
              Pasang agent, lihat semua dalam <span style={{ fontFamily: "var(--f-serif)", fontStyle: "italic", color: "var(--orange)" }}>2 menit</span>.
            </h3>
            <p style={{ margin: "10px 0 0", fontSize: 15, color: "rgba(255,255,255,.7)", maxWidth: 440 }}>
              Buat akun, tambahkan instance pertama, dan mulai memantau. Gratis hingga 5 instance.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button onClick={() => go("register")} style={{ height: 48, padding: "0 26px", borderRadius: 999, border: "none", background: "#fff", color: "var(--ink)", fontSize: 14.5, fontWeight: 700, cursor: "pointer", fontFamily: "var(--f-sans)", whiteSpace: "nowrap" }}>Daftar sekarang</button>
            <button onClick={() => go("login")} style={{ height: 44, padding: "0 26px", borderRadius: 999, border: "1px solid rgba(255,255,255,.22)", background: "transparent", color: "#fff", fontSize: 13.5, fontWeight: 600, cursor: "pointer", fontFamily: "var(--f-sans)", whiteSpace: "nowrap" }}>Saya sudah punya akun</button>
          </div>
        </div>
      </div>

      {/* footer */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "30px 44px 38px", color: "var(--ink-3)", fontSize: 12.5 }}>
        <Brand mark={26} name={15} tag={12.5} />
        <div style={{ flex: 1 }} />
        <span>© 2026 Relay</span><span>·</span><span>Privasi</span><span>·</span><span>Ketentuan</span><span>·</span><span>Status</span>
      </div>
    </div>
  );
}

// ============================================================ MOBILE landing
function LandingMobile({ go }) {
  return (
    <div style={{ background: "var(--bg)", color: "var(--ink)", fontFamily: "var(--f-sans)", minHeight: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", padding: "16px 18px", position: "sticky", top: 0, zIndex: 10,
        background: "color-mix(in oklab, var(--bg) 88%, transparent)", backdropFilter: "blur(8px)", borderBottom: "1px solid var(--line)" }}>
        <Brand mark={28} name={16} tag={13} />
        <div style={{ flex: 1 }} />
        <button onClick={() => go("login")} style={{ border: "1px solid var(--line)", background: "var(--surface)", borderRadius: 999, padding: "7px 15px", fontSize: 12.5, fontWeight: 700, color: "var(--ink)", cursor: "pointer", fontFamily: "var(--f-sans)" }}>Masuk</button>
      </div>

      <div style={{ padding: "26px 18px 8px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "4px 11px 4px 5px", borderRadius: 999,
          background: "var(--brand-bg)", color: "var(--brand-ink)", fontSize: 11.5, fontWeight: 600, marginBottom: 18 }}>
          <span style={{ background: "var(--brand)", color: "#fff", fontSize: 9.5, fontWeight: 700, padding: "2px 7px", borderRadius: 999 }}>BARU</span>
          Deteksi clone otomatis
        </div>
        <h1 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 700, fontSize: 34, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
          Kendali penuh atas setiap <span style={{ fontFamily: "var(--f-serif)", fontStyle: "italic", fontWeight: 500, color: "var(--brand)" }}>instance</span> client.
        </h1>
        <p style={{ margin: "16px 0 0", fontSize: 15, lineHeight: 1.6, color: "var(--ink-2)" }}>
          Pantau uptime, integritas lisensi, dan tagihan dari semua deployment multi-tenant — dalam satu console.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 22 }}>
          <button onClick={() => go("register")} style={{ height: 48, borderRadius: 999, border: "none", background: "var(--ink)", color: "#fff", fontSize: 14.5, fontWeight: 700, cursor: "pointer", fontFamily: "var(--f-sans)", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>Mulai pantau gratis <Icon name="arrowUp" size={16} style={{ transform: "rotate(90deg)" }} /></button>
          <button onClick={() => go("login")} style={{ height: 46, borderRadius: 999, border: "1.5px solid var(--ink)", background: "transparent", color: "var(--ink)", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "var(--f-sans)" }}>Lihat demo console</button>
        </div>
      </div>

      <div style={{ padding: "20px 18px 6px" }}><ConsolePreview compact /></div>

      <div style={{ display: "flex", gap: 0, padding: "18px 18px", marginTop: 6, borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        {[[K.instances, "instance"], [K.clients, "client"], ["99.9%", "uptime"]].map(([v, l], i) => (
          <div key={l} style={{ flex: 1, textAlign: i === 0 ? "left" : "center", borderLeft: i ? "1px solid var(--line)" : "none", paddingLeft: i ? 12 : 0 }}>
            <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 22, lineHeight: 1 }}>{v}</div>
            <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 3 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: "22px 18px 10px" }}>
        <h2 style={{ margin: "0 0 16px", fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 22, letterSpacing: "-0.01em" }}>Semua dalam satu console</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
          {FEATURES.map(f => (
            <div key={f.t} style={{ display: "flex", gap: 13, padding: 15, borderRadius: 14, background: "var(--surface)", border: "1px solid var(--line)", boxShadow: "var(--sh-card)" }}>
              <span style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 10, display: "grid", placeItems: "center", background: "color-mix(in oklab," + f.c + " 13%, transparent)", color: f.c }}><Icon name={f.icon} size={19} /></span>
              <div>
                <div style={{ fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 14.5, color: "var(--ink)" }}>{f.t}</div>
                <div style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--ink-2)", marginTop: 3 }}>{f.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ margin: "14px 18px 0", borderRadius: 18, overflow: "hidden", background: "linear-gradient(135deg,#16171C,#241f15)", color: "#fff", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(360px 200px at 90% -20%, rgba(237,162,51,.3), transparent)" }} />
        <div style={{ position: "relative", padding: "26px 22px" }}>
          <h3 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 22, letterSpacing: "-0.01em" }}>Mulai dalam <span style={{ fontFamily: "var(--f-serif)", fontStyle: "italic", color: "var(--orange)" }}>2 menit</span>.</h3>
          <p style={{ margin: "8px 0 18px", fontSize: 13.5, color: "rgba(255,255,255,.7)" }}>Gratis hingga 5 instance. Tanpa kartu kredit.</p>
          <button onClick={() => go("register")} style={{ width: "100%", height: 46, borderRadius: 999, border: "none", background: "#fff", color: "var(--ink)", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "var(--f-sans)" }}>Daftar sekarang</button>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "26px 18px 30px", color: "var(--ink-3)", fontSize: 12 }}>
        <Brand mark={22} name={14} tag={11.5} /><div style={{ flex: 1 }} /><span>© 2026 Relay</span>
      </div>
    </div>
  );
}

Object.assign(window, { LandingWeb, LandingMobile, ConsolePreview });
