/** Settings view: workspace identity + install-agent snippet + channels. */
import { useState } from 'react'
import { Card, Field, SectionTitle, Toggle } from '../primitives'

const SNIPPET = `curl -fsSL https://relay.guard/agent.sh | sh -s -- \\
  --license RTG-XXXX-XXXX-XXXX \\
  --tenant "PT Client" --app "App Name"`

const WORKSPACE: [string, string][] = [
  ['Nama workspace', 'Relay IT Consulting'],
  ['Kontak billing', 'billing@relay.id'],
  ['No. WhatsApp', '+62 812-3456-7890'],
]

function Channel({ label, initial }: { label: string; initial: boolean }) {
  const [on, setOn] = useState(initial)
  return (
    <div
      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--line-2)' }}
    >
      <span style={{ fontSize: 13, color: 'var(--ink-2)' }}>{label}</span>
      <Toggle on={on} onChange={setOn} />
    </div>
  )
}

export function SettingsView() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, maxWidth: 920 }}>
      <Card>
        <SectionTitle sub="Identitas yang tampil di layar client">Workspace</SectionTitle>
        {WORKSPACE.map(([l, v]) => (
          <Field key={l} label={l}>
            <input
              defaultValue={v}
              style={{
                padding: '9px 11px',
                borderRadius: 8,
                border: '1px solid var(--line)',
                fontSize: 13,
                fontFamily: 'var(--f-sans)',
                marginBottom: 12,
              }}
            />
          </Field>
        ))}
      </Card>
      <Card>
        <SectionTitle sub="Jalankan di server client untuk mendaftarkan instance">Install Agent</SectionTitle>
        <pre
          style={{
            background: 'var(--navy)',
            color: '#e9e0cd',
            padding: 14,
            borderRadius: 10,
            fontFamily: 'var(--f-mono)',
            fontSize: 12,
            lineHeight: 1.7,
            overflowX: 'auto',
            whiteSpace: 'pre-wrap',
          }}
        >
          {SNIPPET}
        </pre>
        <div style={{ marginTop: 12 }}>
          <SectionTitle>Channel Notifikasi</SectionTitle>
        </div>
        <Channel label="WhatsApp" initial={true} />
        <Channel label="Email" initial={true} />
        <Channel label="Telegram" initial={false} />
      </Card>
    </div>
  )
}
