import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { getEmailStatus, sendTestEmail } from '../../api/site'
import type { EmailStatus } from '../../api/types'

const SECURITY_LABELS: Record<EmailStatus['security'], string> = { TLS: 'TLS', SSL: 'SSL', NONE: 'not encrypted', '': '' }

/**
 * How the system sends email, read only: the mail server and its password are set in the
 * server's settings (see DEPLOYMENT.md), so an admin account can't redirect the system's email.
 */
export default function EmailSettingsCard() {
  const [status, setStatus] = useState<EmailStatus | null>(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getEmailStatus(controller.signal).then(setStatus, (err: unknown) => {
      if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Could not load the email settings.')
    })
    return () => controller.abort()
  }, [])

  const test = async () => {
    if (sending) return
    setSending(true)
    setResult(null)
    try {
      setResult({ ok: true, text: await sendTestEmail() })
    } catch (err) {
      setResult({ ok: false, text: err instanceof ApiError ? err.message : 'Could not send the test email. Please try again.' })
    } finally {
      setSending(false)
    }
  }

  const mailServer = (s: EmailStatus) => {
    if (s.delivery === 'SMTP') return `${s.host}:${s.port}${s.security ? ` (${SECURITY_LABELS[s.security]})` : ''}`
    if (s.delivery === 'LOG') return 'Not set up: emails are only written to the server log'
    return 'Custom email backend'
  }

  const rows: [string, string][] = status
    ? [
        ['Mail server', mailServer(status)],
        ...(status.username ? [['Signs in as', status.username] as [string, string]] : []),
        ['Emails come from', status.fromEmail],
        ['TCTA notices go to', status.notifyEmails.join(', ') || 'Nobody (no notice inbox set)'],
        ['Links in emails open', status.linksTo],
      ]
    : []

  return (
    <div className="rounded-xl p-8 bg-white" style={{ border: '1px solid #E0D8CE' }}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h3 className="text-lg font-bold" style={{ color: '#1B3D2B' }}>Email Settings</h3>
        {status && (
          <button onClick={test} disabled={sending} className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B', opacity: sending ? 0.7 : 1 }}>
            {sending ? 'Sending…' : 'Send test email'}
          </button>
        )}
      </div>
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
      )}
      {result && (
        <div
          role={result.ok ? 'status' : 'alert'}
          className="mb-4 p-3 rounded-lg text-sm"
          style={result.ok ? { backgroundColor: '#E8F2EC', color: '#1B3D2B' } : { backgroundColor: '#FEE2E2', color: '#991B1B' }}
        >
          {result.text}
        </div>
      )}
      {!status ? (
        !error && <p className="text-sm" style={{ color: '#746C64' }}>Loading…</p>
      ) : (
        <>
          <div className="space-y-4 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <span style={{ color: '#746C64' }}>{label}</span>
                <span className="text-right break-all" style={{ color: '#1A1714' }}>{value}</span>
              </div>
            ))}
          </div>
          <p className="text-xs mt-6" style={{ color: '#746C64' }}>
            The mail server and its password are set on the server, not here. The test email goes to your own address.
          </p>
        </>
      )}
    </div>
  )
}
