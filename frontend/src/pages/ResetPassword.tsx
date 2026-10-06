import { useId, useState } from 'react'
import { useSearchParams } from 'react-router'
import { confirmPasswordReset } from '../api/auth'
import { ApiError } from '../api/client'
import type { UserRole } from '../api/types'
import { AuthCard } from '../auth/AuthCard'
import { useNav } from '../navigation'

const inputClass = 'w-full px-4 py-2 rounded-lg border text-sm'
const inputStyle = { borderColor: '#E5E0D8', color: '#0F2118' }

/**
 * Opened from an emailed link (`/reset-password?uid=…&token=…`): forgot password, or a new account's
 * first password (`&welcome=1`). Then sends the person to their own portal's login.
 */
export default function ResetPassword() {
  const navigate = useNav()
  const [params] = useSearchParams()
  const uid = params.get('uid') ?? ''
  const token = params.get('token') ?? ''
  const welcome = params.get('welcome') === '1'
  const hintId = useId()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState<{ detail: string; role: UserRole } | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    if (!password) return setError('Please choose a password.')
    if (password !== confirm) return setError('The passwords do not match.')
    setSaving(true)
    setError('')
    try {
      setDone(await confirmPasswordReset(uid, token, password))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not set your password. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const title = welcome ? 'Choose your password' : 'Set a new password'
  if (!uid || !token) {
    return (
      <AuthCard title={title} subtitle="This page opens from the link in your email">
        <p className="text-sm text-center mb-6" style={{ color: '#3D3830' }}>The link is incomplete. Open it again from the email, or ask for a new one.</p>
        <button onClick={() => navigate('forgot-password')} className="w-full py-2 rounded-lg font-semibold text-white" style={{ backgroundColor: '#0F2118' }}>
          Ask for a New Link
        </button>
      </AuthCard>
    )
  }

  return (
    <AuthCard title={title} subtitle={welcome ? 'Welcome to TCTA. Choose the password you will log in with' : 'Choose the password you will log in with'}>
      {done ? (
        <>
          <div role="status" className="p-4 rounded-lg text-sm mb-6" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
            {done.detail}
          </div>
          <button
            onClick={() => navigate(done.role === 'ADMIN' ? 'admin-dashboard' : 'dashboard')}
            className="w-full py-2 rounded-lg font-semibold text-white"
            style={{ backgroundColor: '#0F2118' }}
          >
            Go to Login
          </button>
        </>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block">
              <span className="block text-sm font-medium mb-2" style={{ color: '#0F2118' }}>New password</span>
              <input type="password" autoComplete="new-password" aria-describedby={hintId} value={password} onChange={e => setPassword(e.target.value)} className={inputClass} style={inputStyle} />
            </label>
            <p id={hintId} className="text-xs mt-1" style={{ color: '#746C64' }}>At least 8 characters; not only numbers or a common word.</p>
          </div>
          <label className="block">
            <span className="block text-sm font-medium mb-2" style={{ color: '#0F2118' }}>Confirm new password</span>
            <input type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className={inputClass} style={inputStyle} />
          </label>
          {error && (
            <div role="alert" className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
              {error}
              {/expired/.test(error) && (
                <button type="button" onClick={() => navigate('forgot-password')} className="block mt-2 font-semibold underline">
                  Ask for a new link
                </button>
              )}
            </div>
          )}
          <button type="submit" disabled={saving} className="w-full py-2 rounded-lg font-semibold text-white" style={{ backgroundColor: '#0F2118', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving…' : 'Set Password'}
          </button>
        </form>
      )}
    </AuthCard>
  )
}
