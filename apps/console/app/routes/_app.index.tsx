import { createFileRoute } from '@tanstack/react-router'
import { OverviewView } from '~/components/views/OverviewView'

export const Route = createFileRoute('/_app/')({
  component: OverviewView,
})
