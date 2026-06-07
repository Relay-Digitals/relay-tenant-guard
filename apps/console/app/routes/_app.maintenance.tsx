import { createFileRoute } from '@tanstack/react-router'
import { MaintenanceView } from '~/components/views/MaintenanceView'

export const Route = createFileRoute('/_app/maintenance')({
  component: MaintenanceView,
})
