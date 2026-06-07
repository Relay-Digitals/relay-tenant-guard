/* Typed API client for Relay Tenant Guard auth endpoints. */

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8090'

/** Where to send the operator after a successful login/registration. */
export const CONSOLE_URL = import.meta.env.VITE_CONSOLE_URL ?? 'http://localhost:3001'

export interface LoginInput {
  email: string
  password: string
  remember?: boolean
}

export interface RegisterInput {
  name: string
  company: string
  email: string
  password: string
}

export interface AuthResult {
  ok: boolean
  /** User-facing (Indonesian) error message when `ok` is false. */
  error?: string
  /** Optional redirect target returned by the API. */
  redirect?: string
}

async function postJSON(path: string, body: unknown): Promise<AuthResult> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    })

    if (res.ok) {
      const data = (await res.json().catch(() => ({}))) as { redirect?: string }
      return { ok: true, redirect: data.redirect }
    }

    const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string }
    return { ok: false, error: data.message ?? data.error ?? 'Permintaan ditolak. Periksa data Anda.' }
  } catch {
    // Graceful fallback when the API is unreachable (e.g. backend down in dev).
    return {
      ok: false,
      error: 'Tidak dapat terhubung ke server. Coba lagi dalam beberapa saat.',
    }
  }
}

export const api = {
  login: (input: LoginInput) =>
    // The API's LoginInput is strictly {email, password} (Huma rejects unknown
    // properties), so `remember` is kept client-side only and not sent.
    postJSON('/v1/auth/login', {
      email: input.email,
      password: input.password,
    }),
  // RegisterInput is {name, email, password}; fold company into name so it
  // isn't lost, without sending an unknown `company` property.
  register: (input: RegisterInput) =>
    postJSON('/v1/auth/register', {
      name: input.company ? `${input.name} · ${input.company}` : input.name,
      email: input.email,
      password: input.password,
    }),
}

/** Redirect the browser to the console after auth succeeds. */
export function goToConsole(redirect?: string) {
  if (typeof window !== 'undefined') {
    window.location.href = redirect ?? CONSOLE_URL
  }
}
