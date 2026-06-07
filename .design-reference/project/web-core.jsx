/* Relay Tenant Guard — Web dashboard */
const { useState, useMemo, useEffect, useRef } = React;
const D = window.RTG;
const { rp, rpFull } = D.fmt;

// ============================================================ primitives
function Card({ children, style, pad = 18, ...rest }) {
  return <div style={{ background: "var(--surface)", border: "1px solid var(--line)",
    borderRadius: "var(--r-card)", boxShadow: "var(--sh-card)", padding: pad, ...style }} {...rest}>{children}</div>;
}
function IconBtn({ name, onClick, title, active, size = 18, danger }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} title={title} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ width: 34, height: 34, display: "grid", placeItems: "center", borderRadius: 9,
        border: "1px solid " + (active ? "var(--brand)" : "transparent"),
        background: active ? "var(--brand-bg)" : h ? "var(--surface-2)" : "transparent",
        color: danger ? "var(--crit)" : active ? "var(--brand)" : "var(--ink-2)", cursor: "pointer",
        transition: "all .12s" }}>
      <Icon name={name} size={size} />
    </button>
  );
}
function Btn({ children, onClick, variant = "default", icon, size = "md", style, disabled }) {
  const [h, setH] = useState(false);
  const sizes = { sm: { p: "6px 13px", fs: 12.5, h: 31 }, md: { p: "9px 17px", fs: 13.5, h: 40 } }[size];
  const V = {
    primary: { bg: h ? "#000" : "var(--ink)", c: "#fff", bd: "transparent" },
    default: { bg: h ? "var(--surface-2)" : "var(--surface)", c: "var(--ink)", bd: "var(--ink)" },
    ghost:   { bg: h ? "var(--surface-2)" : "transparent", c: "var(--ink-2)", bd: "transparent" },
    danger:  { bg: h ? "var(--crit)" : "var(--crit-bg)", c: h ? "#fff" : "var(--crit)", bd: "transparent" },
    dark:    { bg: h ? "#000" : "var(--navy-2)", c: "#fff", bd: "rgba(255,255,255,.12)" },
  }[variant];
  return (
    <button onClick={disabled ? undefined : onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: sizes.p, height: sizes.h,
        borderRadius: 999, border: "1px solid " + V.bd, background: V.bg, color: V.c, cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1, fontSize: sizes.fs, fontWeight: 600, fontFamily: "var(--f-sans)",
        whiteSpace: "nowrap", transition: "all .12s", ...style }}>
      {icon && <Icon name={icon} size={sizes.fs + 2} />}{children}
    </button>
  );
}
function Toggle({ on, onChange, color = "var(--brand)" }) {
  return (
    <button onClick={() => onChange(!on)} style={{ width: 40, height: 23, borderRadius: 999, border: "none",
      background: on ? color : "var(--line)", position: "relative", cursor: "pointer", transition: "background .18s", flexShrink: 0 }}>
      <span style={{ position: "absolute", top: 2.5, left: on ? 19.5 : 2.5, width: 18, height: 18, borderRadius: "50%",
        background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.25)", transition: "left .18s" }} />
    </button>
  );
}
function Field({ label, children }) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--ink-3)" }}>{label}</span>
    {children}
  </div>;
}
function Mono({ children, style }) {
  return <span style={{ fontFamily: "var(--f-mono)", fontSize: 12.5, color: "var(--ink-2)", ...style }}>{children}</span>;
}
function SectionTitle({ children, sub, right }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 14 }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 18, letterSpacing: "-0.01em", color: "var(--ink)" }}>{children}</h2>
        {sub && <p style={{ margin: "3px 0 0", fontSize: 13, color: "var(--ink-3)" }}>{sub}</p>}
      </div>
      {right}
    </div>
  );
}

// ============================================================ Server map (real Leaflet map)
const MAP_COL = { crit: "#CF3A33", maint: "#6E5AC6", warn: "#B07C12", ok: "#2E885A" };
function worstBucket(arr) {
  if (arr.some(i => i.integrity === "clone" || i.status === "offline" || i.sub === "overdue")) return "crit";
  if (arr.some(i => i.status === "maintenance")) return "maint";
  if (arr.some(i => i.integrity === "mismatch" || i.status === "degraded" || i.sub === "late")) return "warn";
  return "ok";
}
function ServerMap({ instances, height = 300, large = false, onPick }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  // init once
  useEffect(() => {
    if (!window.L || !elRef.current) return;
    const map = L.map(elRef.current, {
      zoomControl: true, attributionControl: true, scrollWheelZoom: large,
      dragging: true, keyboard: false, minZoom: 3, maxZoom: 12,
    });
    map.setView([-2.6, 113], large ? 4.4 : 4.1);
    map.zoomControl.setPosition("bottomright");
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      subdomains: "abcd", detectRetina: true, maxZoom: 19,
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(elRef.current);
    setTimeout(() => map.invalidateSize(), 60);
    return () => { ro.disconnect(); map.remove(); mapRef.current = null; };
  }, []);

  // (re)draw markers when data changes
  useEffect(() => {
    const map = mapRef.current, layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    const byCity = {};
    instances.forEach(i => { if (i.geo && i.geo.lat != null) (byCity[i.city] = byCity[i.city] || []).push(i); });
    const pts = [];
    Object.entries(byCity).forEach(([city, arr]) => {
      const g = arr[0].geo; const b = worstBucket(arr); const col = MAP_COL[b]; const n = arr.length;
      pts.push([g.lat, g.lng]);
      const html =
        `<div class="rtg-marker">` +
        (b !== "ok" ? `<div class="rtg-ring" style="background:${col}"></div>` : "") +
        `<div class="rtg-pin" style="background:${col}"></div>` +
        (n > 1 ? `<div class="rtg-count">${n}</div>` : "") + `</div>`;
      const marker = L.marker([g.lat, g.lng], {
        icon: L.divIcon({ className: "", html, iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -11] }),
      });
      marker.bindTooltip(`${city} · ${n}`, { direction: "top", offset: [0, -8], className: "rtg-tip", opacity: 1 });
      // popup with clickable instance rows
      const wrap = document.createElement("div");
      const off = arr.filter(i => i.status === "offline").length;
      wrap.innerHTML =
        `<div style="padding:11px 13px 7px;border-bottom:1px solid var(--line-2)">
           <div style="font:700 13px var(--f-sans);color:var(--ink)">${city}</div>
           <div style="font:500 11px var(--f-sans);color:var(--ink-3);margin-top:1px">${n} instance${off ? " · " + off + " offline" : ""}</div>
         </div><div style="max-height:188px;overflow:auto"></div>`;
      const listEl = wrap.querySelector("div:last-child");
      arr.forEach(i => {
        const dotc = MAP_COL[worstBucket([i])];
        const row = document.createElement("div");
        row.className = "rtg-poprow";
        row.style.cssText = "display:flex;align-items:center;gap:8px;padding:8px 13px;cursor:pointer;border-bottom:1px solid var(--line-2)";
        row.innerHTML =
          `<span style="width:8px;height:8px;border-radius:50%;background:${dotc};flex:none"></span>
           <span style="flex:1;min-width:0;font:600 12px var(--f-sans);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${i.app}</span>
           <span style="font:500 10.5px var(--f-sans);color:var(--ink-3);white-space:nowrap">${i.client}</span>`;
        row.onclick = () => { map.closePopup(); onPickRef.current && onPickRef.current(i); };
        listEl.appendChild(row);
      });
      marker.bindPopup(wrap, { className: "rtg-pop", closeButton: true, maxWidth: 240, autoPan: true });
      marker.addTo(layer);
    });
    if (pts.length) { try { map.fitBounds(pts, { padding: [34, 34], maxZoom: large ? 6.4 : 5.2 }); } catch (e) {} }
  }, [instances, large]);

  return (
    <div style={{ position: "relative", width: "100%", height, borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)" }}>
      <div ref={elRef} className="rtg-map" style={{ position: "absolute", inset: 0, zIndex: 1 }} />
      {/* legend */}
      <div style={{ position: "absolute", left: 12, bottom: 11, zIndex: 500, display: "flex", flexWrap: "wrap", gap: "6px 12px",
        background: "rgba(255,255,255,.86)", backdropFilter: "blur(4px)", padding: "7px 11px", borderRadius: 10,
        boxShadow: "var(--sh-card)", fontSize: 10.5, fontWeight: 600, color: "var(--ink-2)", fontFamily: "var(--f-sans)", maxWidth: large ? 460 : 230 }}>
        {[["Healthy", MAP_COL.ok], ["Perlu perhatian", MAP_COL.warn], ["Maintenance", MAP_COL.maint], ["Kritis", MAP_COL.crit]].map(([t, c]) =>
          <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />{t}</span>)}
      </div>
    </div>
  );
}

Object.assign(window, { Card, IconBtn, Btn, Toggle, Field, Mono, SectionTitle, ServerMap });
