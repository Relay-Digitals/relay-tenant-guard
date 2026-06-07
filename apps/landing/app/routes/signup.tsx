import { createFileRoute } from '@tanstack/react-router'
import { AuthLayout } from '../components/auth/AuthLayout'
import { SignupForm } from '../components/auth/SignupForm'

export const Route = createFileRoute('/signup')({
  head: () => ({ meta: [{ title: 'Daftar — Relay Tenant Guard' }] }),
  component: SignupPage,
})

function SignupPage() {
  return (
    <AuthLayout mode="register" title="Buat akun operator" sub="Gratis hingga 5 instance.">
      <SignupForm />
    </AuthLayout>
  )
}
