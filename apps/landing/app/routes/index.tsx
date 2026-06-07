import { createFileRoute } from '@tanstack/react-router'
import { Header } from '../components/landing/Header'
import { Hero } from '../components/landing/Hero'
import { CTABand, Features, Footer, TrustBand } from '../components/landing/sections'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  return (
    <div style={{ background: 'var(--bg)', color: 'var(--ink)', minHeight: '100vh' }}>
      <Header />
      <Hero />
      <TrustBand />
      <Features />
      <CTABand />
      <Footer />
    </div>
  )
}
