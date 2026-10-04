import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { getMember, resetMemberPassword, updateMember } from '../../api/traders'
import type { MemberDetail, MemberHistoryEntry, MemberChanges, TraderStatus } from '../../api/types'
import { formatDateShort, formatDateTime, MEMBER_STATUS_LABELS } from '../../lib/format'

const labelStyle = { color: '#746C64' }
const fieldClass = 'w-full px-3 py-2 rounded border text-sm bg-white'
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }
const STATUSES: TraderStatus[] = ['ACTIVE', 'PENDING', 'SUSPENDED', 'INACTIVE', 'BLOCKED']
const STATUS_NAMES: Record<TraderStatus, string> = {
  ACTIVE: 'Active',
  PENDING: 'Pending',
  SUSPENDED: 'Suspended',
  INACTIVE: 'Inactive',
  BLOCKED: 'Blocked',
}
// Shown under the status while the admin is choosing one that refuses sign-in.
const STATUS_WARNINGS: Partial<Record<TraderStatus, string>> = {
  PENDING: 'A pending member cannot sign in until approved.',
  SUSPENDED: 'A suspended member cannot sign in until reactivated.',
  INACTIVE: 'An inactive member cannot sign in.',
  BLOCKED: 'Blocking is final: the member cannot sign in or rejoin, and the status cannot be changed back from the dashboard.',
}

const formOf = (m: MemberDetail): MemberChanges => ({
  businessName: m.businessName,
  contactPerson: m.contactPerson,
  phone: m.phone,
  email: m.email,
  address: m.address,
  location: m.location,
  region: m.region,
  country: m.country,
  status: m.status,
  validUntil: m.validUntil,
})

function describe(entry: MemberHistoryEntry): string {
  if (entry.field === 'PASSWORD') return 'Password reset'
  if (entry.field === 'STATUS') {
    return `Status: ${STATUS_NAMES[entry.oldValue as TraderStatus] ?? entry.oldValue} → ${STATUS_NAMES[entry.newValue as TraderStatus] ?? entry.newValue}`
  }
  return `Valid until: ${formatDateShort(entry.oldValue)} → ${formatDateShort(entry.newValue)}`
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? 'col-span-2' : ''}`}>
      <span className="block text-xs font-semibold mb-1" style={labelStyle}>{label}</span>
      {children}
    </label>
  )
}

/**
 * One member: edit details and membership, reset their password, see their claims and the history
 * of status, validity and password changes. Loads the member when opened.
 */
export default function MemberModal({
  memberId,
  author,
  onSaved,
  onViewClaims,
  onClose,
}: {
  memberId: string
  author: string
  onSaved: (member: MemberDetail) => void
  onViewClaims: (memberId: string) => void
  onClose: () => void
}) {
  const [member, setMember] = useState<MemberDetail | null>(null)
  const [form, setForm] = useState<MemberChanges | null>(null)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getMember(memberId, controller.signal).then(
      loaded => {
        setMember(loaded)
        setForm(formOf(loaded))
      },
      (err: unknown) => {
        if (!controller.signal.aborted) setLoadError(err instanceof ApiError ? err.message : 'Could not load this member.')
      },
    )
    return () => controller.abort()
  }, [memberId])

  const set = <K extends keyof MemberChanges>(key: K, value: MemberChanges[K]) => form && setForm({ ...form, [key]: value })
  const { blockReason = '', ...formFields } = form ?? ({} as MemberChanges)
  const changed = !!(member && form && JSON.stringify(formOf(member)) !== JSON.stringify(formFields))
  const blocking = form?.status === 'BLOCKED' && member?.status !== 'BLOCKED'
  const canSave = changed && (!blocking || blockReason.trim() !== '')
  const nextSeasonEnd = `${new Date().getFullYear() + 1}-12-31`

  const save = async () => {
    if (!form || !canSave || saving) return
    setSaving(true)
    setError('')
    try {
      const updated = await updateMember(memberId, form, author)
      setMember(updated)
      setForm(formOf(updated))
      onSaved(updated)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const reset = async () => {
    setConfirmingReset(false)
    setError('')
    try {
      setTemporaryPassword(await resetMemberPassword(memberId, author))
      setMember(await getMember(memberId))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reset the password. Please try again.')
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword)
      setCopied(true)
    } catch {
      // Clipboard unavailable (e.g. not HTTPS): the password is still on screen to copy by hand.
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div
        role="dialog"
        aria-label={`Member ${memberId}`}
        className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-8">
          <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{memberId}</p>
          {!member || !form ? (
            <p className="text-sm py-8" style={labelStyle} role={loadError ? 'alert' : 'status'}>
              {loadError || 'Loading…'}
            </p>
          ) : (
            <>
              <h2 className="text-xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                {member.businessName}
                <span className="ml-3 align-middle px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: member.status === 'ACTIVE' ? '#C9E5D4' : member.status === 'BLOCKED' ? '#FEE2E2' : '#FAF0D4', color: '#1B3D2B' }}>
                  {MEMBER_STATUS_LABELS[member.status]}
                </span>
              </h2>

              <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Details</h3>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <Field label="Business name"><input value={form.businessName} onChange={e => set('businessName', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
                <Field label="Contact person"><input value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
                <Field label="Phone"><input value={form.phone} onChange={e => set('phone', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
                <Field label="Email (also their login)"><input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
                <Field label="Address" wide><input value={form.address} onChange={e => set('address', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
                <Field label="Location"><input value={form.location} onChange={e => set('location', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
                <Field label="Region"><input value={form.region} onChange={e => set('region', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
              </div>

              <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Membership</h3>
              <div className="grid grid-cols-2 gap-4 mb-2">
                <Field label="Status">
                  <select
                    value={form.status}
                    onChange={e => set('status', e.target.value as TraderStatus)}
                    disabled={member.status === 'BLOCKED'}
                    className={fieldClass}
                    style={fieldStyle}
                  >
                    {STATUSES.map(status => <option key={status} value={status}>{STATUS_NAMES[status]}</option>)}
                  </select>
                </Field>
                <Field label="Valid until">
                  <input type="date" value={form.validUntil} onChange={e => set('validUntil', e.target.value)} className={fieldClass} style={fieldStyle} />
                </Field>
              </div>
              {member.status === 'BLOCKED' ? (
                <p className="text-xs mb-2" style={{ color: '#991B1B' }}>
                  This member is blocked. The status can't be changed from the dashboard; if it was a mistake, contact IT.
                </p>
              ) : (
                form.status !== member.status &&
                STATUS_WARNINGS[form.status] && (
                  <p className="text-xs mb-2" style={{ color: '#991B1B' }}>{STATUS_WARNINGS[form.status]}</p>
                )
              )}
              {blocking && (
                <Field label="Reason for blocking (required, kept in the history)" wide>
                  <textarea
                    rows={2}
                    value={blockReason}
                    onChange={e => set('blockReason', e.target.value)}
                    placeholder="e.g. Forged grading certificates; board decision of 12 Oct 2026"
                    className={`${fieldClass} mb-2`}
                    style={fieldStyle}
                  />
                </Field>
              )}
              <div className="flex flex-wrap items-center gap-3 mb-6 text-xs" style={labelStyle}>
                {form.validUntil < nextSeasonEnd && (
                  <button onClick={() => set('validUntil', nextSeasonEnd)} className="px-3 py-1.5 rounded font-semibold" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
                    Extend to {formatDateShort(nextSeasonEnd)}
                  </button>
                )}
                <span>
                  Joined {formatDateShort(member.joinDate)}
                  {member.approvalDate && <> · Approved {formatDateShort(member.approvalDate)}</>}
                </span>
              </div>

              <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Login</h3>
              <div className="mb-6 text-sm" style={{ color: '#3D3830' }}>
                <p className="mb-2">Last login: {member.lastLogin ? formatDateTime(member.lastLogin) : 'Never'}</p>
                {temporaryPassword ? (
                  <div className="rounded p-4" style={{ backgroundColor: '#F7F5F0', borderLeft: '3px solid #C49228' }}>
                    <p className="text-xs mb-2" style={labelStyle}>New temporary password. It is shown only once; give it to the member securely. They will be asked to choose their own when they sign in.</p>
                    <div className="flex items-center gap-3">
                      <code className="text-base font-bold tracking-wider" style={{ color: '#1B3D2B' }}>{temporaryPassword}</code>
                      <button onClick={copy} className="px-3 py-1 rounded text-xs" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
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

              <div className="mb-6 text-sm" style={{ color: '#3D3830' }}>
                Claims: {member.claims.total} ({member.claims.open} open)
                {member.claims.total > 0 && (
                  <button onClick={() => onViewClaims(memberId)} className="ml-2 underline text-xs font-semibold" style={{ color: '#1B3D2B' }}>
                    View claims
                  </button>
                )}
              </div>

              {error && (
                <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
                  {error}
                </div>
              )}

              <div className="pt-6" style={{ borderTop: '1px solid #E0D8CE' }}>
                <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>History</h3>
                {member.history.length === 0 ? (
                  <p className="text-xs" style={labelStyle}>No status, validity or password changes yet.</p>
                ) : (
                  <ol aria-label="Member history" className="space-y-2">
                    {member.history.map((entry, i) => (
                      <li key={i} className="pl-4 text-sm" style={{ borderLeft: '2px solid #C49228', color: '#3D3830' }}>
                        <span className="text-xs" style={labelStyle}>{formatDateTime(entry.at)} · {entry.author}: </span>
                        {describe(entry)}
                        {entry.reason && <span className="block text-xs" style={labelStyle}>Reason: {entry.reason}</span>}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </>
          )}
        </div>
        <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            Close
          </button>
          <button
            onClick={save}
            disabled={!canSave || saving}
            className="px-5 py-2.5 rounded text-white text-sm font-semibold"
            style={{ backgroundColor: blocking ? '#991B1B' : '#1B3D2B', opacity: !canSave || saving ? 0.5 : 1, cursor: canSave ? 'pointer' : 'not-allowed' }}
          >
            {saving ? 'Saving…' : blocking ? 'Block Member' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
