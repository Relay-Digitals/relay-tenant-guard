/* Relay Tenant Guard — side-by-side composition */
const { useState: aUse, useEffect: aEff } = React;

function Segmented({ view, setView }) {
  const opts = [["both", "Side-by-side", "grid"], ["web", "Web", "globe"], ["mobile", "Mobile", "server"]];
  return (
    <div style={{ display: "flex", gap: 3, background: "rgba(255,255,255,.08)", padding: 3, borderRadius: 11 }}>
      {opts.map(([id, label, icon]) => {
        const a = view === id;
        return (
          <button key={id} onClick={() => setView(id)} style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 8,
            border: "none", cursor: "pointer", background: a ? "#fff" : "transparent", color: a ? "var(--navy)" : "rgba(255,255,255,.7)",
            fontSize: 13, fontWeight: 600, fontFamily: "var(--f-sans)", transition: "all .14s" }}>
            <Icon name={icon} size={15} /> {label}
          </button>
        );
      })}
    </div>
  );
}

function Scaler({ w, h, maxScale = 1, padX = 64, padY = 150, children }) {
  const [s, setS] = aUse(0.6);
  aEff(() => {
    const f = () => setS(Math.max(0.2, Math.min((window.innerWidth - padX) / w, (window.innerHeight - padY) / h, maxScale)));
    f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f);
  }, [w, h]);
  return (
    <div style={{ width: w * s, height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}

const PhoneLabel = ({ children }) => (
  <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,.5)", fontFamily: "var(--f-mono)", letterSpacing: ".06em", textTransform: "uppercase" }}>{children}</div>
);

function App() {
  const [view, setView] = aUse(() => localStorage.getItem("rtg-view") || "both");
  aEff(() => localStorage.setItem("rtg-view", view), [view]);

  const webFrame = (w, h) => (
    <ChromeWindow width={w} height={h} url="guard.relay.id/overview" tabs={[{ title: "Relay Tenant Guard — Console" }]}>
      <div style={{ position: "relative", width: "100%", height: "100%" }}><WebApp /></div>
    </ChromeWindow>
  );
  const phone = () => <AndroidDevice><MobileApp /></AndroidDevice>;

  let body;
  if (view === "web") {
    body = <div style={{ position: "absolute", inset: 0 }}><WebApp /></div>;
  } else if (view === "mobile") {
    body = <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 20 }}><Scaler w={412} h={908} maxScale={1.15} padY={130}>{phone()}</Scaler></div>;
  } else {
    body = (
      <div style={{ flex: 1, display: "grid", placeItems: "center", padding: "10px 20px 20px" }}>
        <Scaler w={1280 + 44 + 412} h={912} maxScale={1}>
          <div style={{ display: "flex", gap: 44, alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <PhoneLabel>Web Console · Desktop</PhoneLabel>
              {webFrame(1280, 864)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 0 }}>
              <PhoneLabel>Companion · Android</PhoneLabel>
              {phone()}
            </div>
          </div>
        </Scaler>
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column",
      background: view === "web" ? "var(--bg)" : "radial-gradient(1200px 700px at 70% -10%, #211d14, #0d0c08)" }}>
      {view !== "web" && (
        <header style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 18, padding: "14px 22px", color: "#fff" }}>
          <Wordmark light />
          <span style={{ fontSize: 12.5, color: "rgba(255,255,255,.45)", borderLeft: "1px solid rgba(255,255,255,.15)", paddingLeft: 18 }}>
            Multi-Tenant Service Monitoring
          </span>
          <div style={{ flex: 1 }} />
          <Segmented view={view} setView={setView} />
        </header>
      )}
      {view === "web" && (
        <button onClick={() => setView("both")} title="Kembali ke side-by-side"
          style={{ position: "absolute", top: 14, right: 16, zIndex: 100, display: "inline-flex", alignItems: "center", gap: 7,
            padding: "8px 13px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--surface)", color: "var(--ink-2)",
            fontSize: 12.5, fontWeight: 600, fontFamily: "var(--f-sans)", cursor: "pointer", boxShadow: "var(--sh-card)" }}>
          <Icon name="grid" size={15} /> Side-by-side
        </button>
      )}
      {body}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
