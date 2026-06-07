/* Inline auth error banner. */
import { Icon } from '../icons'

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 9,
        padding: '11px 13px',
        borderRadius: 12,
        background: 'var(--crit-bg)',
        color: 'var(--crit)',
        fontSize: 13,
        lineHeight: 1.45,
        fontWeight: 500,
      }}
    >
      <Icon name="triangle" size={16} stroke={2.2} style={{ marginTop: 1, flexShrink: 0 }} />
      <span>{message}</span>
    </div>
  )
}
