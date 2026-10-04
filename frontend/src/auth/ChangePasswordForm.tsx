import { useId, useState } from 'react'
import { ApiError } from '../api/client'
import { useAuth } from './useAuth'

const inputClass = 'w-full px-4 py-2 rounded-lg border text-sm'
const inputStyle = { borderColor: '#E5E0D8', color: '#0F2118' }

/** Current password, new password twice. Used on the member's Account page and the first-login prompt. */
export default function ChangePasswordForm({ submitLabel = 'Change Password', onDone }: { submitLabel?: string; onDone?: () => void }) {
  const { changePassword } = useAuth()
  const hintId = useId()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    setError('')
    setSaved(false)
    if (!current || !next) return setError('Please fill in all fields.')
    if (next !== confirm) return setError('The new passwords do not match.')
    setSaving(true)
    try {
      await changePassword(current, next)
      setCurrent('')
      setNext('')
      setConfirm('')
      setSaved(true)
      onDone?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not change your password. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="block text-sm font-medium mb-2" style={{ color: '#0F2118' }}>Current password</span>
        <input type="password" autoComplete="current-password" value={current} onChange={e => setCurrent(e.target.value)} className={inputClass} style={inputStyle} />
      </label>
      <div>
        <label className="block">
          <span className="block text-sm font-medium mb-2" style={{ color: '#0F2118' }}>New password</span>
          <input type="password" autoComplete="new-password" aria-describedby={hintId} value={next} onChange={e => setNext(e.target.value)} className={inputClass} style={inputStyle} />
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
        </div>
      )}
      {saved && !onDone && (
        <div role="status" className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
          Your password has been changed.
        </div>
      )}
      <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: '#0F2118', opacity: saving ? 0.7 : 1 }}>
        {saving ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
