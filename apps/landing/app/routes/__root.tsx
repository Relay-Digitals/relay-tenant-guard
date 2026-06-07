import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from '@mantine/core'
import { relayTheme } from '@relay/theme'
import type { ReactNode } from 'react'

import '@mantine/core/styles.css'
import '@relay/theme/fonts.css'
import '../styles/global.css'
import '../styles/layout.css'

const TITLE = 'Relay Tenant Guard — Landing & Auth'
const DESCRIPTION =
  'Relay Tenant Guard memantau uptime, integritas lisensi, dan tagihan dari seluruh deployment multi-tenant Anda — dalam satu console yang ringkas.'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:type', content: 'website' },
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
  return (
    <html lang="id" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
        <HeadContent />
      </head>
      <body>
        <MantineProvider theme={relayTheme} defaultColorScheme="light">
          <div id="root">{children}</div>
        </MantineProvider>
        <Scripts />
      </body>
    </html>
  )
}
