/* Relay Tenant Guard — Login & Register screens (web split + mobile stacked) */
const { useState: afState } = React;

// ---- Brand side panel (navy) shown on desktop split ----
function BrandPanel({ go, mode }) {
  const quotes = {
    login: { eyebrow: "Selamat datang kembali", line: "Armada deployment Anda menunggu.", sub: "Lihat status seluruh instance client begitu Anda masuk." },
    register: { eyebrow: "Mulai memantau", line: "Satu console untuk semua tenant.", sub: "Tambahkan instance pertama dan dapatkan visibilitas penuh dalam hitungan menit." },
  }[mode];
  return (
    <div style={{ position: "relative", overflow: "hidden", background: "linear-gradient(160deg,#191a20,#0f1014 62%)", color: "#fff",
      padding: "40px 40px 36px", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(560px 360px at 18% 8%, rgba(237,162,51,.16), transparent)" }} />
      {/* faint console echo bottom */}
      <div style={{ position: "absolute", left: 40, right: -40, bottom: -84, opacity: 0.36, transform: "scale(.94)", transformOrigin: "bottom left", pointerEvents: "none" }}>
        <ConsolePreview compact />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 340, background: "linear-gradient(to top, #0f1014 38%, transparent)" }} />

      <div style={{ position: "relative", zIndex: 2 }}>
        <button onClick={() => go("landing")} style={{ border: "none", background: "transparent", padding: 0, cursor: "pointer" }}>
          <Brand onDark />
        </button>
      </div>
      <div style={{ position: "relative", zIndex: 2, marginTop: "auto", paddingTop: 40 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--orange)", marginBottom: 14 }}>{quotes.eyebrow}</div>
        <h2 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 30, lineHeight: 1.15, letterSpacing: "-0.02em", maxWidth: 320 }}>{quotes.line}</h2>
        <p style={{ margin: "14px 0 0", fontSize: 14.5, lineHeight: 1.6, color: "rgba(255,255,255,.62)", maxWidth: 320 }}>{quotes.sub}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 26, fontSize: 12.5, color: "rgba(255,255,255,.5)" }}>
          <Icon name="shield" size={16} style={{ color: "var(--ok)" }} /> Data dienkripsi · server di Indonesia
        </div>
      </div>
    </div>
  );
}

// ============================================================ LOGIN — web
function LoginWeb({ go }) {
  const [email, setEmail] = afState("");
  const [pw, setPw] = afState("");
  const [remember, setRemember] = afState(true);
  const [busy, setBusy] = afState(false);
  const submit = () => { setBusy(true); setTimeout(() => setBusy(false), 1100); };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.05fr", height: "100%", background: "var(--bg)" }}>
      <BrandPanel go={go} mode="login" />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 40, overflow: "auto" }}>
        <div style={{ width: "100%", maxWidth: 380 }}>
          <h1 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 30, letterSpacing: "-0.02em", color: "var(--ink)" }}>Masuk ke console</h1>
          <p style={{ margin: "8px 0 26px", fontSize: 14, color: "var(--ink-2)" }}>Gunakan akun operator Anda untuk melanjutkan.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <TextInput label="Email kerja" type="email" icon="users" placeholder="nama@perusahaan.id" value={email} onChange={setEmail} autoComplete="email" />
            <PasswordInput label="Password" value={pw} onChange={setPw}
              hint={<button style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--brand)", fontSize: 12, fontWeight: 600, fontFamily: "var(--f-sans)", padding: 0, whiteSpace: "nowrap" }}>Lupa password?</button>} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Checkbox checked={remember} onChange={setRemember}>Ingat saya di perangkat ini</Checkbox>
            </div>
            <AuthBtn onClick={submit} busy={busy} icon="arrowUp">Masuk</AuthBtn>
            <OrDivider />
            <SocialRow />
          </div>
          <div style={{ marginTop: 26 }}>
            <FootSwitch q="Belum punya akun?" action="Daftar gratis" onClick={() => go("register")} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================ REGISTER — web
function RegisterWeb({ go }) {
  const [f, setF] = afState({ name: "", company: "", email: "", pw: "" });
  const [agree, setAgree] = afState(false);
  const [busy, setBusy] = afState(false);
  const set = (k) => (v) => setF(o => ({ ...o, [k]: v }));
  const submit = () => { if (!agree) return; setBusy(true); setTimeout(() => setBusy(false), 1100); };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.05fr", height: "100%", background: "var(--bg)" }}>
      <BrandPanel go={go} mode="register" />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 40, overflow: "auto" }}>
        <div style={{ width: "100%", maxWidth: 392 }}>
          <h1 style={{ margin: 0, fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 30, letterSpacing: "-0.02em", color: "var(--ink)" }}>Buat akun operator</h1>
          <p style={{ margin: "8px 0 24px", fontSize: 14, color: "var(--ink-2)" }}>Gratis hingga 5 instance. Tanpa kartu kredit.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <TextInput label="Nama lengkap" icon="users" placeholder="Reza Pratama" value={f.name} onChange={set("name")} />
              <TextInput label="Perusahaan" icon="building" placeholder="PT / CV Anda" value={f.company} onChange={set("company")} />
            </div>
            <TextInput label="Email kerja" type="email" icon="send" placeholder="nama@perusahaan.id" value={f.email} onChange={set("email")} autoComplete="email" />
            <PasswordInput label="Password" placeholder="Minimal 8 karakter" value={f.pw} onChange={set("pw")} />
            <Checkbox checked={agree} onChange={setAgree}>
              Saya setuju dengan <span style={{ color: "var(--brand)", fontWeight: 600 }}>Ketentuan Layanan</span> dan <span style={{ color: "var(--brand)", fontWeight: 600 }}>Kebijakan Privasi</span> Relay.
            </Checkbox>
            <AuthBtn onClick={submit} busy={busy} icon="arrowUp">Buat akun</AuthBtn>
            <OrDivider label="atau daftar dengan" />
            <SocialRow />
          </div>
          <div style={{ marginTop: 22 }}>
            <FootSwitch q="Sudah punya akun?" action="Masuk" onClick={() => go("login")} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================ MOBILE shared shell
function MobileAuthShell({ go, title, sub, children, foot }) {
  return (
    <div style={{ minHeight: "100%", background: "var(--bg)", display: "flex", flexDirection: "column", fontFamily: "var(--f-sans)" }}>
      {/* compact brand header */}
      <div style={{ background: "linear-gradient(160deg,#191a20,#0f1014)", color: "#fff", padding: "20px 22px 26px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(300px 180px at 90% -10%, rgba(237,162,51,.22), transparent)" }} />
        <div style={{ position: "relative" }}>
          <button onClick={() => go("landing")} style={{ display: "inline-flex", alignItems: "center", gap: 6, border: "none", background: "rgba(255,255,255,.1)", color: "rgba(255,255,255,.8)", borderRadius: 999, padding: "6px 12px 6px 9px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "var(--f-sans)", marginBottom: 18 }}>
            <Icon name="chevronR" size={15} style={{ transform: "rotate(180deg)" }} /> Beranda
          </button>
          <Brand onDark mark={30} name={17} tag={13.5} />
          <h1 style={{ margin: "20px 0 0", fontFamily: "var(--f-display)", fontWeight: 600, fontSize: 25, letterSpacing: "-0.01em" }}>{title}</h1>
          <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "rgba(255,255,255,.62)" }}>{sub}</p>
        </div>
      </div>
      <div style={{ flex: 1, padding: "22px 22px 16px" }}>{children}</div>
      <div style={{ padding: "0 22px 26px" }}>{foot}</div>
    </div>
  );
}

// ============================================================ LOGIN — mobile
function LoginMobile({ go }) {
  const [email, setEmail] = afState("");
  const [pw, setPw] = afState("");
  const [remember, setRemember] = afState(true);
  const [busy, setBusy] = afState(false);
  const submit = () => { setBusy(true); setTimeout(() => setBusy(false), 1100); };
  return (
    <MobileAuthShell go={go} title="Masuk ke console" sub="Pantau semua instance client Anda."
      foot={<FootSwitch q="Belum punya akun?" action="Daftar gratis" onClick={() => go("register")} />}>
      <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        <TextInput label="Email kerja" type="email" icon="users" placeholder="nama@perusahaan.id" value={email} onChange={setEmail} />
        <PasswordInput label="Password" value={pw} onChange={setPw}
          hint={<button style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--brand)", fontSize: 12, fontWeight: 600, fontFamily: "var(--f-sans)", padding: 0 }}>Lupa?</button>} />
        <Checkbox checked={remember} onChange={setRemember}>Ingat saya di perangkat ini</Checkbox>
        <AuthBtn onClick={submit} busy={busy} icon="arrowUp">Masuk</AuthBtn>
        <OrDivider />
        <SocialRow />
      </div>
    </MobileAuthShell>
  );
}

// ============================================================ REGISTER — mobile
function RegisterMobile({ go }) {
  const [f, setF] = afState({ name: "", company: "", email: "", pw: "" });
  const [agree, setAgree] = afState(false);
  const [busy, setBusy] = afState(false);
  const set = (k) => (v) => setF(o => ({ ...o, [k]: v }));
  const submit = () => { if (!agree) return; setBusy(true); setTimeout(() => setBusy(false), 1100); };
  return (
    <MobileAuthShell go={go} title="Buat akun operator" sub="Gratis hingga 5 instance."
      foot={<FootSwitch q="Sudah punya akun?" action="Masuk" onClick={() => go("login")} />}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <TextInput label="Nama lengkap" icon="users" placeholder="Reza Pratama" value={f.name} onChange={set("name")} />
        <TextInput label="Perusahaan" icon="building" placeholder="PT / CV Anda" value={f.company} onChange={set("company")} />
        <TextInput label="Email kerja" type="email" icon="send" placeholder="nama@perusahaan.id" value={f.email} onChange={set("email")} />
        <PasswordInput label="Password" placeholder="Minimal 8 karakter" value={f.pw} onChange={set("pw")} />
        <Checkbox checked={agree} onChange={setAgree}>
          Saya setuju dengan <span style={{ color: "var(--brand)", fontWeight: 600 }}>Ketentuan</span> & <span style={{ color: "var(--brand)", fontWeight: 600 }}>Privasi</span> Relay.
        </Checkbox>
        <AuthBtn onClick={submit} busy={busy} icon="arrowUp">Buat akun</AuthBtn>
      </div>
    </MobileAuthShell>
  );
}

Object.assign(window, { LoginWeb, RegisterWeb, LoginMobile, RegisterMobile });
