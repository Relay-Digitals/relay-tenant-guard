import { createFileRoute } from '@tanstack/react-router'
import { TenantsView } from '~/components/views/TenantsView'

export const Route = createFileRoute('/_app/tenants')({
  component: TenantsView,
})
