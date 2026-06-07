/* Relay Tenant Guard — shared UI kit (exported to window) */

// ---------- Icons (stroke, currentColor) ----------
const ICON_PATHS = {
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM13 13h7v7h-7zM4 13h7v7H4z",
  server: "M4 5h16v5H4zM4 14h16v5H4zM7.5 7.5h.01M7.5 16.5h.01",
  map: "M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2zM9 4v14M15 6v14",
  bell: "M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",
  card: "M3 6h18v12H3zM3 10h18",
  key: "M15 7a4 4 0 1 0-3.9 5L8 15v2H6v2H3v-3l5.1-5.1A4 4 0 0 0 15 7zM15.5 7.5h.01",
  wrench: "M14.7 6.3a4 4 0 0 0-5.2 5.2L4 17v3h3l5.5-5.5a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.1-.5-.5-2.1 2.7-2.5z",
  shield: "M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3z",
  signal: "M6 18a9 9 0 0 0-3-3M9 18a13 13 0 0 0-4.5-4.5M12 18a17 17 0 0 0-6-6M19 9.5 14.5 14M19 9.5l-2.5-1M19 9.5l-1 2.5",
  settings: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 13a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1A2 2 0 1 1 4.2 17l.1-.1A1.7 1.7 0 0 0 3 13H3a2 2 0 0 1 0-4h.1A1.7 1.7 0 0 0 4.6 6.2l-.1-.1A2 2 0 1 1 7.3 3.3l.1.1A1.7 1.7 0 0 0 10 2.6V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3",
  refresh: "M21 12a9 9 0 1 1-2.6-6.3M21 4v5h-5",
  chevronR: "M9 6l6 6-6 6",
  chevronD: "M6 9l6 6 6-6",
  dots: "M12 5h.01M12 12h.01M12 19h.01",
  x: "M6 6l12 12M18 6 6 18",
  check: "M5 12l4 4L19 7",
  triangle: "M12 3 2 20h20L12 3zM12 9v5M12 17h.01",
  octagon: "M8 2h8l6 6v8l-6 6H8l-6-6V8l6-6zM12 8v5M12 16h.01",
  wifiOff: "M2 4l20 20M8.5 12.5a6 6 0 0 1 7 0M5 9a11 11 0 0 1 4-2.3M12 19h.01",
  cpu: "M6 6h12v12H6zM9 9h6v6H9M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3",
  activity: "M3 12h4l3 8 4-16 3 8h4",
  users: "M16 19v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM22 19v-2a4 4 0 0 0-3-3.8M16 2.2a4 4 0 0 1 0 7.6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  building: "M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M15 21V9h3a1 1 0 0 1 1 1v11M8 7h2M8 11h2M8 15h2M3 21h18",
  plus: "M12 5v14M5 12h14",
  filter: "M3 5h18l-7 8v6l-4 2v-8L3 5z",
  arrowUp: "M12 19V5M6 11l6-6 6 6",
  arrowDown: "M12 5v14M6 13l6 6 6-6",
  external: "M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  power: "M12 3v9M6.5 7a8 8 0 1 0 11 0",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z",
  ban: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8",
  pin: "M12 21s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  logout: "M16 17l5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
  pulse: "M3 12h3l2-6 4 14 3-9 2 1h4",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18",
  link: "M9 15l6-6M11 6l1-1a4 4 0 0 1 6 6l-1 1M13 18l-1 1a4 4 0 0 1-6-6l1-1",
  download: "M12 3v12M7 11l5 5 5-5M5 21h14",
};

function Icon({ name, size = 18, stroke = 2, style, ...rest }) {
  const d = ICON_PATHS[name] || ICON_PATHS.grid;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round"
      strokeLinejoin="round" style={{ flexShrink: 0, ...style }} {...rest}>
      {d.split("M").filter(Boolean).map((seg, i) => <path key={i} d={"M" + seg} />)}
    </svg>
  );
}

// ---------- Brand mark + wordmark ----------
function RelayMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <circle cx="18" cy="18" r="18" fill="var(--ink)" />
      <path d="M18 8.5a9.5 9.5 0 1 0 9.5 9.5" stroke="var(--orange)" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M18 13.5a4.5 4.5 0 1 0 4.5 4.5" stroke="var(--orange)" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.55" />
      <circle cx="18" cy="18" r="2.3" fill="var(--orange)" />
    </svg>
  );
}
function Wordmark({ light = false }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <RelayMark size={32} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontFamily: "var(--f-display)", fontWeight: 700, fontSize: 18, letterSpacing: "-0.02em",
          color: light ? "#fff" : "var(--ink)" }}>Relay</span>
        <span style={{ fontFamily: "var(--f-serif)", fontStyle: "italic", fontWeight: 500, fontSize: 14.5,
          color: "var(--orange)" }}>Tenant Guard</span>
      </div>
    </div>
  );
}

// ---------- status meta ----------
const STATUS_META = {
  online:      { label: "Online",      c: "var(--ok)",    bg: "var(--ok-bg)",    dot: "var(--ok)" },
  degraded:    { label: "Degraded",    c: "var(--warn)",  bg: "var(--warn-bg)",  dot: "var(--warn)" },
  offline:     { label: "Offline",     c: "var(--crit)",  bg: "var(--crit-bg)",  dot: "var(--crit)" },
  maintenance: { label: "Maintenance", c: "var(--maint)", bg: "var(--maint-bg)", dot: "var(--maint)" },
};
const SUB_META = {
  paid:    { label: "Lunas",   c: "var(--ok)",   bg: "var(--ok-bg)" },
  late:    { label: "Telat",   c: "var(--warn)", bg: "var(--warn-bg)" },
  overdue: { label: "Nunggak", c: "var(--crit)", bg: "var(--crit-bg)" },
};
const INTEG_META = {
  ok:       { label: "Verified",  c: "var(--ok)",   bg: "var(--ok-bg)",   icon: "shield" },
  mismatch: { label: "Mismatch",  c: "var(--warn)", bg: "var(--warn-bg)", icon: "triangle" },
  clone:    { label: "Clone!",    c: "var(--crit)", bg: "var(--crit-bg)", icon: "octagon" },
};
const SEV_META = {
  critical: { c: "var(--crit)",  bg: "var(--crit-bg)",  icon: "octagon" },
  warning:  { c: "var(--warn)",  bg: "var(--warn-bg)",  icon: "triangle" },
  info:     { c: "var(--brand)", bg: "var(--brand-bg)", icon: "bell" },
};

function StatusDot({ status, size = 8, pulse = false }) {
  const m = STATUS_META[status] || STATUS_META.online;
  return (
    <span style={{ position: "relative", display: "inline-flex", width: size, height: size }}>
      {pulse && (status === "online") && (
        <span style={{ position: "absolute", inset: -3, borderRadius: "50%",
          background: m.dot, opacity: 0.28, animation: "rtgPulse 2s ease-out infinite" }} />
      )}
      <span style={{ width: size, height: size, borderRadius: "50%", background: m.dot,
        boxShadow: status === "offline" ? "none" : `0 0 0 2px color-mix(in oklab, ${m.dot} 22%, transparent)` }} />
    </span>
  );
}

function Pill({ c, bg, children, icon, size = "md" }) {
  const pad = size === "sm" ? "2px 8px" : "3px 10px";
  const fs = size === "sm" ? 11 : 12;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: pad,
      borderRadius: 999, background: bg, color: c, fontSize: fs, fontWeight: 600,
      fontFamily: "var(--f-sans)", lineHeight: 1.3, whiteSpace: "nowrap" }}>
      {icon && <Icon name={icon} size={fs} stroke={2.4} />}
      {children}
    </span>
  );
}
function StatusBadge({ status, dot = true, size }) {
  const m = STATUS_META[status] || STATUS_META.online;
  return <Pill c={m.c} bg={m.bg} size={size}>
    {dot && <span style={{ width: 6, height: 6, borderRadius: "50%", background: m.dot }} />}
    {m.label}
  </Pill>;
}
function SubBadge({ sub, size }) { const m = SUB_META[sub]; return <Pill c={m.c} bg={m.bg} size={size}>{m.label}</Pill>; }
function IntegrityBadge({ integrity, size }) {
  const m = INTEG_META[integrity];
  return <Pill c={m.c} bg={m.bg} icon={m.icon} size={size}>{m.label}</Pill>;
}

// ---------- Sparkline ----------
function Sparkline({ data, w = 120, h = 32, color = "var(--brand)", fill = true, strokeW = 1.6 }) {
  if (!data || !data.length) return null;
  const max = Math.max(...data), min = Math.min(...data);
  const rng = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data.map((v, i) => [i * step, h - 4 - ((v - min) / rng) * (h - 8)]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = line + ` L${w} ${h} L0 ${h} Z`;
  const gid = "sg" + Math.round(data[0] * 1000 + data.length);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      {fill && <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="0.22" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient></defs>}
      {fill && <path d={area} fill={`url(#${gid})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth={strokeW} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// ---------- Meter (cpu/ram/disk) ----------
function Meter({ label, value, suffix = "%", warn = 80, crit = 92 }) {
  const c = value >= crit ? "var(--crit)" : value >= warn ? "var(--warn)" : "var(--ok)";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--ink-2)" }}>
        <span>{label}</span>
        <span style={{ fontFamily: "var(--f-mono)", fontWeight: 600, color: "var(--ink)" }}>{value}{suffix}</span>
      </div>
      <div style={{ height: 6, borderRadius: 999, background: "var(--line-2)", overflow: "hidden" }}>
        <div style={{ width: value + "%", height: "100%", background: c, borderRadius: 999, transition: "width .4s" }} />
      </div>
    </div>
  );
}

// ---------- Avatar (initials) ----------
function Avatar({ name, size = 32, bg }) {
  const initials = name.split(" ").filter(w => /[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const colors = ["#C0741A", "#2E885A", "#B0641A", "#9C5413", "#7A5AC0", "#A23D2E", "#5B5048"];
  const ci = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length;
  return (
    <div style={{ width: size, height: size, borderRadius: "30%", background: bg || colors[ci],
      color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: 600, fontFamily: "var(--f-display)", flexShrink: 0 }}>
      {initials}
    </div>
  );
}

Object.assign(window, {
  Icon, RelayMark, Wordmark, StatusDot, Pill, StatusBadge, SubBadge, IntegrityBadge,
  Sparkline, Meter, Avatar, STATUS_META, SUB_META, INTEG_META, SEV_META,
});
