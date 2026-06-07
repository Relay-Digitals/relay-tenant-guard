/* Relay Tenant Guard — PLAIN frames (no browser chrome, no app/status bar) */

// Plain desktop "browser" window — just a clean rounded surface, content fills it.
function PlainBrowser({ width = 1180, height = 772, children, dark = false }) {
  return (
    <div style={{
      width, height, borderRadius: 18, overflow: "hidden",
      background: dark ? "#16171C" : "#fff",
      border: "1px solid " + (dark ? "rgba(255,255,255,.08)" : "var(--line)"),
      boxShadow: "0 40px 90px rgba(0,0,0,.45), 0 8px 24px rgba(0,0,0,.28)",
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ flex: 1, minHeight: 0, overflow: "auto", position: "relative" }}>{children}</div>
    </div>
  );
}

// Plain phone — slim neutral bezel, no status bar / no app bar / no nav pill.
function PlainPhone({ width = 384, height = 788, children }) {
  return (
    <div style={{
      width, height, borderRadius: 46, padding: 9,
      background: "linear-gradient(150deg,#26282f,#0f1014)",
      boxShadow: "0 40px 90px rgba(0,0,0,.5), inset 0 0 0 1px rgba(255,255,255,.06)",
      boxSizing: "border-box",
    }}>
      <div style={{
        width: "100%", height: "100%", borderRadius: 38, overflow: "hidden",
        background: "var(--bg)", position: "relative",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ flex: 1, minHeight: 0, overflow: "auto", position: "relative" }}>{children}</div>
      </div>
    </div>
  );
}

function FrameLabel({ icon, children }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,.5)",
      fontFamily: "var(--f-mono)", fontSize: 11.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase" }}>
      {icon && <Icon name={icon} size={14} />} {children}
    </div>
  );
}

// Brand mark that works on dark surfaces (white ring + orange arcs)
function RelayMarkDark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <circle cx="18" cy="18" r="18" fill="rgba(255,255,255,.10)" />
      <circle cx="18" cy="18" r="17.4" stroke="rgba(255,255,255,.16)" strokeWidth="1" fill="none" />
      <path d="M18 8.5a9.5 9.5 0 1 0 9.5 9.5" stroke="var(--orange)" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M18 13.5a4.5 4.5 0 1 0 4.5 4.5" stroke="var(--orange)" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.55" />
      <circle cx="18" cy="18" r="2.3" fill="var(--orange)" />
    </svg>
  );
}

// Wordmark lockup with on-dark support
function Brand({ onDark = false, mark = 32, name = 18, tag = 14.5 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {onDark ? <RelayMarkDark size={mark} /> : <RelayMark size={mark} />}
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontFamily: "var(--f-display)", fontWeight: 700, fontSize: name, letterSpacing: "-0.02em",
          color: onDark ? "#fff" : "var(--ink)" }}>Relay</span>
        <span style={{ fontFamily: "var(--f-serif)", fontStyle: "italic", fontWeight: 500, fontSize: tag,
          color: "var(--orange)" }}>Tenant Guard</span>
      </div>
    </div>
  );
}

Object.assign(window, { PlainBrowser, PlainPhone, FrameLabel, RelayMarkDark, Brand });
