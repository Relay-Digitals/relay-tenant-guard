import { createFileRoute } from '@tanstack/react-router'
import { LicensesView } from '~/components/views/LicensesView'

export const Route = createFileRoute('/_app/licenses')({
  component: LicensesView,
})
