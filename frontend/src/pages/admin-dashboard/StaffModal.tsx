import { useState } from 'react'
import { ApiError } from '../../api/client'
import { addStaff, resetStaffPassword, updateStaff } from '../../api/staff'
import type { StaffChanges, StaffRole, StaffUser } from '../../api/types'
import { formatDateTime, STAFF_ROLE_LABELS } from '../../lib/format'

const fieldClass = 'w-full px-3 py-2 rounded border text-sm bg-white'
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }
const ROLES = Object.keys(STAFF_ROLE_LABELS) as StaffRole[]

const formOf = (user: StaffUser | null): StaffChanges =>
  user
    ? { firstName: user.firstName, lastName: user.lastName, email: user.email, staffRole: user.staffRole }
    : { firstName: '', lastName: '', email: '', staffRole: 'ADMIN' }

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{label}</span>
      {children}
    </label>
  )
}

function TemporaryPassword({ password }: { password: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
    } catch {
      // Clipboard unavailable (e.g. not HTTPS): the password is still on screen to copy by hand.
    }
  }
  return (
    <div role="status" className="rounded p-4 mt-4" style={{ backgroundColor: '#F7F5F0', borderLeft: '3px solid #C49228' }}>
      <p className="text-xs mb-2" style={{ color: '#746C64' }}>
        Temporary password. It is shown only once; give it to the person securely. They will choose their own when they sign in.
      </p>
      <div className="flex items-center gap-3">
        <code className="text-base font-bold tracking-wider" style={{ color: '#1B3D2B' }}>{password}</code>
        <button onClick={copy} className="px-3 py-1 rounded text-xs" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  )
}

/** Adds a staff account (`user` null) or edits one: name, email (their login), role label and password reset. */
export default function StaffModal({ user, onSaved, onClose }: { user: StaffUser | null; onSaved: () => void; onClose: () => void }) {
  const [form, setForm] = useState<StaffChanges>(() => formOf(user))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmingReset, setConfirmingReset] = useState(false)

  const set = <K extends keyof StaffChanges>(key: K, value: StaffChanges[K]) => setForm({ ...form, [key]: value })
  const complete = form.firstName.trim() !== '' && /\S+@\S+\.\S+/.test(form.email)
  const changed = JSON.stringify(form) !== JSON.stringify(formOf(user))

  const run = async (action: () => Promise<void>) => {
    setSaving(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }
  const save = () =>
    run(async () => {
      if (user) {
        await updateStaff(user.id, form)
        onSaved()
        onClose()
      } else {
        const { temporaryPassword } = await addStaff(form)
        setPassword(temporaryPassword)
        onSaved()
      }
    })
  const reset = () =>
    run(async () => {
      setConfirmingReset(false)
      setPassword(await resetStaffPassword(user!.id))
    })

  const added = !user && password !== ''
  const title = user ? `Edit ${user.name}` : 'Add Staff User'
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div role="dialog" aria-label={title} className="bg-white rounded-lg max-w-lg w-full max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <h2 className="text-xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{title}</h2>
          {added ? (
            <>
              <p className="text-sm" style={{ color: '#3D3830' }}>
                <strong>{form.firstName} {form.lastName}</strong> can now sign in with <strong>{form.email}</strong>.
              </p>
              <TemporaryPassword password={password} />
            </>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="First name (required)">
                  <input value={form.firstName} onChange={e => set('firstName', e.target.value)} className={fieldClass} style={fieldStyle} />
                </Field>
                <Field label="Last name">
                  <input value={form.lastName} onChange={e => set('lastName', e.target.value)} className={fieldClass} style={fieldStyle} />
                </Field>
              </div>
              <Field label="Email (their login)">
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={fieldClass} style={fieldStyle} />
              </Field>
              <Field label="Role">
                <select value={form.staffRole} onChange={e => set('staffRole', e.target.value as StaffRole)} className={fieldClass} style={fieldStyle}>
                  {ROLES.map(role => <option key={role} value={role}>{STAFF_ROLE_LABELS[role]}</option>)}
                </select>
              </Field>
              <p className="text-xs" style={{ color: '#746C64' }}>
                For now every role has full access to the admin dashboard. Limits for managers and editors will be added once TCTA decides them.
              </p>
              {user && (
                <div className="pt-4 text-sm" style={{ borderTop: '1px solid #E0D8CE', color: '#3D3830' }}>
                  <p className="mb-2">Last login: {user.lastLogin ? formatDateTime(user.lastLogin) : 'Never'}</p>
                  {password ? (
                    <TemporaryPassword password={password} />
                  ) : confirmingReset ? (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span>Their current password will stop working and they will be signed out.</span>
                      <button onClick={reset} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Reset Password</button>
                      <button onClick={() => setConfirmingReset(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmingReset(true)} className="px-3 py-1.5 rounded text-xs font-semibold" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
                      Reset password…
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
          {error && (
            <div role="alert" className="mt-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
          )}
        </div>
        <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            {added || password ? 'Done' : 'Cancel'}
          </button>
          {!added && (
            <button
              onClick={save}
              disabled={saving || !complete || (user !== null && !changed)}
              className="px-5 py-2.5 rounded text-white text-sm font-semibold"
              style={{ backgroundColor: '#1B3D2B', opacity: saving || !complete || (user !== null && !changed) ? 0.5 : 1 }}
            >
              {saving ? 'Saving…' : user ? 'Save' : 'Add Staff User'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
