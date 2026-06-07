/* Login form pane (ported from auth-forms.jsx LoginWeb form body). */
import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { api, goToConsole } from '../../lib/api'
import {
  AuthBtn,
  Checkbox,
  FootSwitch,
  OrDivider,
  PasswordInput,
  SocialRow,
  TextInput,
} from '../auth-controls'
import { AuthError } from './AuthError'

export function LoginForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [remember, setRemember] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (busy) return
    setError(null)
    setBusy(true)
    const res = await api.login({ email, password: pw, remember })
    setBusy(false)
    if (res.ok) goToConsole(res.redirect)
    else setError(res.error ?? 'Gagal masuk.')
  }

  return (
    <div style={{ width: '100%', maxWidth: 380 }}>
      <h1
        style={{
          margin: 0,
          fontFamily: 'var(--f-display)',
          fontWeight: 600,
          fontSize: 30,
          letterSpacing: '-0.02em',
          color: 'var(--ink)',
        }}
      >
        Masuk ke console
      </h1>
      <p style={{ margin: '8px 0 26px', fontSize: 14, color: 'var(--ink-2)' }}>
        Gunakan akun operator Anda untuk melanjutkan.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <TextInput
          label="Email kerja"
          type="email"
          icon="users"
          placeholder="nama@perusahaan.id"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />
        <PasswordInput
          label="Password"
          value={pw}
          onChange={setPw}
          autoComplete="current-password"
          hint={
            <button
              type="button"
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: 'var(--brand)',
                fontSize: 12,
                fontWeight: 600,
                fontFamily: 'var(--f-sans)',
                padding: 0,
                whiteSpace: 'nowrap',
              }}
            >
              Lupa password?
            </button>
          }
        />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Checkbox checked={remember} onChange={setRemember}>
            Ingat saya di perangkat ini
          </Checkbox>
        </div>
        <AuthError message={error} />
        <AuthBtn type="submit" busy={busy} icon="arrowUp">
          Masuk
        </AuthBtn>
        <OrDivider />
        <SocialRow />
      </form>
      <div style={{ marginTop: 26 }}>
        <FootSwitch q="Belum punya akun?" action="Daftar gratis" onClick={() => navigate({ to: '/signup' })} />
      </div>
    </div>
  )
}
