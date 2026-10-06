import { useState } from 'react'
import { requestPasswordReset } from '../api/auth'
import { ApiError } from '../api/client'
import { AuthCard } from '../auth/AuthCard'
import { useNav } from '../navigation'

/** "Forgot password?": emails a link to choose a new password (members and staff). */
export default function ForgotPassword() {
  const navigate = useNav()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (sending) return
    if (!email.includes('@')) return setError('Please enter a valid email')
    setSending(true)
    setError('')
    try {
      setSent(await requestPasswordReset(email.trim()))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send the email. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <AuthCard title="Forgot password" subtitle="We will email you a link to choose a new password">
      {sent ? (
        <div role="status" className="p-4 rounded-lg text-sm mb-6" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
          {sent} Check your inbox (and spam folder); the link works for a few days.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="block text-sm font-medium mb-2" style={{ color: '#0F2118' }}>Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2 rounded-lg border"
              style={{ borderColor: '#E5E0D8', color: '#0F2118' }}
            />
          </label>
          {error && (
            <div role="alert" className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
              {error}
            </div>
          )}
          <button type="submit" disabled={sending} className="w-full py-2 rounded-lg font-semibold text-white" style={{ backgroundColor: '#0F2118', opacity: sending ? 0.7 : 1 }}>
            {sending ? 'Sending…' : 'Send Link'}
          </button>
        </form>
      )}
      <p className="text-sm text-center mt-6" style={{ color: '#746C64' }}>
        <button onClick={() => navigate('dashboard')} className="font-semibold underline" style={{ color: '#1B3D2B' }}>
          Back to login
        </button>
      </p>
    </AuthCard>
  )
}
