import { createFileRoute } from '@tanstack/react-router'
import { AuthLayout } from '../components/auth/AuthLayout'
import { LoginForm } from '../components/auth/LoginForm'

export const Route = createFileRoute('/login')({
  head: () => ({ meta: [{ title: 'Masuk — Relay Tenant Guard' }] }),
  component: LoginPage,
})

function LoginPage() {
  return (
    <AuthLayout mode="login" title="Masuk ke console" sub="Pantau semua instance client Anda.">
      <LoginForm />
    </AuthLayout>
  )
}
