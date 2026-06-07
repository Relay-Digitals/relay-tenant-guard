/* Relay Tenant Guard — Landing & Auth composition (plain frames, side-by-side) */
const { useState: rUse, useEffect: rEff } = React;

function Scaler({ w, h, maxScale = 1, padX = 80, padY = 168, children }) {
  const [s, setS] = rUse(0.6);
  rEff(() => {
    const f = () => setS(Math.max(0.2, Math.min((window.innerWidth - padX) / w, (window.innerHeight - padY) / h, maxScale)));
    f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f);
  }, [w, h]);
  return (
    <div style={{ width: w * s, height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}

function Segmented({ screen, setScreen }) {
  const opts = [["landing", "Landing", "globe"], ["login", "Masuk", "logout"], ["register", "Daftar", "plus"]];
  return (
    <div style={{ display: "flex", gap: 3, background: "rgba(255,255,255,.08)", padding: 3, borderRadius: 11 }}>
      {opts.map(([id, label, icon]) => {
        const a = screen === id;
        return (
          <button key={id} onClick={() => setScreen(id)} style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 8,
            border: "none", cursor: "pointer", background: a ? "#fff" : "transparent", color: a ? "var(--navy)" : "rgba(255,255,255,.7)",
            fontSize: 13, fontWeight: 600, fontFamily: "var(--f-sans)", transition: "all .14s" }}>
            <Icon name={icon} size={15} /> {label}
          </button>
        );
      })}
    </div>
  );
}

const WEB = { landing: LandingWeb, login: LoginWeb, register: RegisterWeb };
const MOB = { landing: LandingMobile, login: LoginMobile, register: RegisterMobile };

function App() {
  const [screen, setScreenS] = rUse(() => localStorage.getItem("rtg-auth-screen") || "landing");
  const setScreen = (s) => { setScreenS(s); localStorage.setItem("rtg-auth-screen", s); };
  const go = (s) => setScreen(s);

  const WebScreen = WEB[screen];
  const MobScreen = MOB[screen];

  // remount on screen change so each screen scrolls from top
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column",
      background: "radial-gradient(1200px 700px at 70% -10%, #211d14, #0c0b07)" }}>
      <header style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 18, padding: "15px 24px", color: "#fff" }}>
        <Brand onDark mark={30} name={17} tag={14} />
        <span style={{ fontSize: 12.5, color: "rgba(255,255,255,.42)", borderLeft: "1px solid rgba(255,255,255,.15)", paddingLeft: 18 }}>
          Landing · Masuk · Daftar
        </span>
        <div style={{ flex: 1 }} />
        <Segmented screen={screen} setScreen={setScreen} />
      </header>

      <div style={{ flex: 1, display: "grid", placeItems: "center", padding: "4px 24px 26px", minHeight: 0 }}>
        <Scaler w={1180 + 48 + 384} h={812} maxScale={1}>
          <div style={{ display: "flex", gap: 48, alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <FrameLabel icon="globe">Desktop · browser</FrameLabel>
              <PlainBrowser width={1180} height={772}>
                <WebScreen key={"w-" + screen} go={go} />
              </PlainBrowser>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <FrameLabel icon="server">Mobile · phone</FrameLabel>
              <PlainPhone width={384} height={788}>
                <MobScreen key={"m-" + screen} go={go} />
              </PlainPhone>
            </div>
          </div>
        </Scaler>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
