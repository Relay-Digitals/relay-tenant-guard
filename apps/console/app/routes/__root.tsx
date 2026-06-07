import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from '@mantine/core'
import { QueryClientProvider } from '@tanstack/react-query'
import relayTheme from '@relay/theme'
import type { ReactNode } from 'react'
import type { RouterContext } from '~/router'

import '@mantine/core/styles.css'
import 'leaflet/dist/leaflet.css'
import '@relay/theme/fonts.css'
import '../styles/global.css'

const TITLE = 'Relay Tenant Guard — Multi-Tenant Monitoring'
const DESCRIPTION =
  'Console operasional Relay Tenant Guard — pantau uptime, integritas lisensi, dan tagihan seluruh deployment multi-tenant Anda.'

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { name: 'theme-color', content: '#F3EEE3' },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  const { queryClient } = Route.useRouteContext()
  return (
    <html lang="id" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
        <HeadContent />
      </head>
      <body>
        <MantineProvider theme={relayTheme} defaultColorScheme="light">
          <QueryClientProvider client={queryClient}>
            <div id="root">{children}</div>
          </QueryClientProvider>
        </MantineProvider>
        <Scripts />
      </body>
    </html>
  )
}
