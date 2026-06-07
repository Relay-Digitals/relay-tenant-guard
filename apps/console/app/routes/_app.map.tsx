import { createFileRoute } from '@tanstack/react-router'
import { MapView } from '~/components/views/MapView'

export const Route = createFileRoute('/_app/map')({
  component: MapView,
})
