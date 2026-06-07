import { createFileRoute } from '@tanstack/react-router'
import { BillingView } from '~/components/views/BillingView'

export const Route = createFileRoute('/_app/billing')({
  component: BillingView,
})
