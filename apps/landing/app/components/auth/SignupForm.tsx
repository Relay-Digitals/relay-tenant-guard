/* Register form pane (ported from auth-forms.jsx RegisterWeb form body). */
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

export function SignupForm() {
  const navigate = useNavigate()
  const [f, setF] = useState({ name: '', company: '', email: '', pw: '' })
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: v }))

  const submit = async () => {
    if (busy) return
    if (!agree) {
      setError('Anda harus menyetujui Ketentuan Layanan dan Kebijakan Privasi.')
      return
    }
    setError(null)
    setBusy(true)
    const res = await api.register({ name: f.name, company: f.company, email: f.email, password: f.pw })
    setBusy(false)
    if (res.ok) goToConsole(res.redirect)
    else setError(res.error ?? 'Gagal membuat akun.')
  }

  return (
    <div style={{ width: '100%', maxWidth: 392 }}>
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
        Buat akun operator
      </h1>
      <p style={{ margin: '8px 0 24px', fontSize: 14, color: 'var(--ink-2)' }}>
        Gratis hingga 5 instance. Tanpa kartu kredit.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <TextInput label="Nama lengkap" icon="users" placeholder="Reza Pratama" value={f.name} onChange={set('name')} />
          <TextInput label="Perusahaan" icon="building" placeholder="PT / CV Anda" value={f.company} onChange={set('company')} />
        </div>
        <TextInput
          label="Email kerja"
          type="email"
          icon="send"
          placeholder="nama@perusahaan.id"
          value={f.email}
          onChange={set('email')}
          autoComplete="email"
        />
        <PasswordInput
          label="Password"
          placeholder="Minimal 8 karakter"
          value={f.pw}
          onChange={set('pw')}
          autoComplete="new-password"
        />
        <Checkbox checked={agree} onChange={setAgree}>
          Saya setuju dengan <span style={{ color: 'var(--brand)', fontWeight: 600 }}>Ketentuan Layanan</span> dan{' '}
          <span style={{ color: 'var(--brand)', fontWeight: 600 }}>Kebijakan Privasi</span> Relay.
        </Checkbox>
        <AuthError message={error} />
        <AuthBtn type="submit" busy={busy} icon="arrowUp">
          Buat akun
        </AuthBtn>
        <OrDivider label="atau daftar dengan" />
        <SocialRow />
      </form>
      <div style={{ marginTop: 22 }}>
        <FootSwitch q="Sudah punya akun?" action="Masuk" onClick={() => navigate({ to: '/login' })} />
      </div>
    </div>
  )
}
