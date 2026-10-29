import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { openApplicationFile } from '../../api/applications'
import { recordRenewal, reviewRenewal } from '../../api/renewals'
import { getMember, resetMemberPassword, updateMember } from '../../api/traders'
import type { Certificate, MemberDetail, MemberHistoryEntry, MemberChanges, OfficePayment, ReceiptMethod, TraderStatus } from '../../api/types'
import { ACCEPTED_FILES } from '../../lib/files'
import { formatDateShort, formatDateTime, MEMBER_STATUS_LABELS, RECEIPT_METHOD_LABELS, sameDayNextYear, todayISO } from '../../lib/format'
import Modal from '../../components/Modal'
import CertificateModal from '../../components/CertificateModal'
import { CERTIFICATE_KIND_LABELS } from '../../lib/certificates'
import Field from '../../components/Field'
import { fieldClass, fieldStyle } from '../../lib/form'
import ReceiptRow from './ReceiptRow'
import HistoryButton from './HistoryButton'
import HistoryView from './HistoryView'

const labelStyle = { color: '#746C64' }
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

/** An annual fee an admin took at the office: saved as confirmed, so it extends the membership at once. */
function OfficePaymentForm({ onSave, onCancel }: { onSave: (payment: OfficePayment) => Promise<void>; onCancel: () => void }) {
  const [payment, setPayment] = useState<OfficePayment>({ method: 'BANK', reference: '', amount: 0, paidOn: todayISO(), file: null })
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof OfficePayment>(key: K, value: OfficePayment[K]) => setPayment({ ...payment, [key]: value })
  const complete = payment.reference.trim() !== '' && payment.amount > 0 && payment.paidOn !== ''
  const save = async () => {
    setSaving(true)
    try {
      await onSave({ ...payment, reference: payment.reference.trim() })
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="rounded-lg p-4 mb-3" style={{ backgroundColor: '#F7F5F0' }}>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <Field label="Method">
          <select value={payment.method} onChange={e => set('method', e.target.value as ReceiptMethod)} className={fieldClass} style={fieldStyle}>
            {(Object.entries(RECEIPT_METHOD_LABELS) as [ReceiptMethod, string][]).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </Field>
        <Field label="Reference"><input value={payment.reference} onChange={e => set('reference', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
        <Field label="Amount (TZS)">
          <input inputMode="numeric" value={payment.amount || ''} onChange={e => set('amount', Number(e.target.value.replace(/[^\d]/g, '')))} className={fieldClass} style={fieldStyle} />
        </Field>
        <Field label="Date paid"><input type="date" value={payment.paidOn} max={todayISO()} onChange={e => set('paidOn', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
      </div>
      <label className="block text-xs mb-3" style={labelStyle}>
        Receipt scan (optional){' '}
        <input type="file" accept={ACCEPTED_FILES} aria-label="Receipt scan" onChange={e => set('file', e.target.files?.[0] ?? null)} className="text-xs" />
      </label>
      <div className="flex justify-end gap-2 text-xs">
        <button onClick={onCancel} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Cancel</button>
        <button onClick={save} disabled={!complete || saving} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: complete && !saving ? 1 : 0.5 }}>
          {saving ? 'Saving…' : 'Record Payment'}
        </button>
      </div>
    </div>
  )
}

function describe(entry: MemberHistoryEntry): string {
  if (entry.field === 'PASSWORD') return 'Password reset'
  if (entry.field === 'STATUS') {
    return `Status: ${STATUS_NAMES[entry.oldValue as TraderStatus] ?? entry.oldValue} → ${STATUS_NAMES[entry.newValue as TraderStatus] ?? entry.newValue}`
  }
  return `Valid until: ${formatDateShort(entry.oldValue)} → ${formatDateShort(entry.newValue)}`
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
  const [recording, setRecording] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  // A certificate shown in place of this window (Close comes back to it).
  const [showCertificate, setShowCertificate] = useState<Certificate | null>(null)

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
  const { statusReason = '', statusNote = '', ...formFields } = form ?? ({} as MemberChanges)
  const changed = !!(member && form && JSON.stringify(formOf(member)) !== JSON.stringify(formFields))
  const blocking = form?.status === 'BLOCKED' && member?.status !== 'BLOCKED'
  // Blocking or suspending needs the reason, which is emailed to the member.
  const needsReason = !!form && !!member && (form.status === 'BLOCKED' || form.status === 'SUSPENDED') && form.status !== member.status
  const reactivating = !!form && !!member && form.status === 'ACTIVE' && (member.status === 'SUSPENDED' || member.status === 'INACTIVE')
  const canSave = changed && (!needsReason || statusReason.trim() !== '')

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

  // A renewal changed the membership: keep any unsaved edits, take the new end date.
  const renewed = (updated: MemberDetail) => {
    setMember(updated)
    setForm(prev => prev && { ...prev, validUntil: updated.validUntil })
    onSaved(updated)
  }

  const review = async (receiptId: number, decision: 'CONFIRMED' | 'REJECTED', reason: string) => {
    setReviewing(true)
    setError('')
    try {
      renewed(await reviewRenewal(memberId, receiptId, decision, reason, author))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setReviewing(false)
    }
  }

  const record = async (payment: OfficePayment) => {
    setError('')
    try {
      renewed(await recordRenewal(memberId, payment, author))
      setRecording(false)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not record the payment. Please try again.')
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

  if (showCertificate) return <CertificateModal certificate={showCertificate} onClose={() => setShowCertificate(null)} />

  if (member && showHistory) {
    return (
      <HistoryView
        subject={`${member.businessName} (${memberId})`}
        filters={[
          { key: 'STATUS', label: 'Status' },
          { key: 'VALID_UNTIL', label: 'Valid until' },
          { key: 'PASSWORD', label: 'Password' },
        ]}
        items={member.history.map(entry => ({
          at: entry.at,
          author: entry.author,
          kinds: [entry.field],
          content: (
            <>
              {describe(entry)}
              {entry.reason && <span className="block text-xs" style={labelStyle}>Reason sent to the member: {entry.reason}</span>}
              {entry.note && <span className="block text-xs" style={labelStyle}>Internal note: {entry.note}</span>}
            </>
          ),
        }))}
        onBack={() => setShowHistory(false)}
      />
    )
  }

  return (
    <Modal label={`Member ${memberId}`} onClose={onClose}>
    <div className="p-8">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{memberId}</p>
        {member && <HistoryButton count={member.history.length} onClick={() => setShowHistory(true)} />}
      </div>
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
            <Field label="Address" wide="always"><input value={form.address} onChange={e => set('address', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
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
          {needsReason && (
            <div className="rounded-lg p-4 mb-4" style={{ backgroundColor: '#FDF6F6', border: '1px solid #F1D5D5' }}>
              <Field label={`Reason for ${blocking ? 'blocking' : 'suspending'} (sent to the member)`} wide="always">
                <textarea
                  rows={2}
                  value={statusReason}
                  onChange={e => set('statusReason', e.target.value)}
                  placeholder={blocking ? 'e.g. Breach of the TCTA code of conduct, decided by the board on 12 Oct 2026.' : 'e.g. Unpaid levy for the 2025/26 season.'}
                  className={fieldClass}
                  style={fieldStyle}
                />
              </Field>
              <p className="text-xs mt-1 mb-3" style={{ color: '#991B1B' }}>
                This will be emailed to the member exactly as written, with TCTA's contact for questions.
              </p>
              <Field label="Internal note (TCTA only, optional)" wide="always">
                <textarea
                  rows={2}
                  value={statusNote}
                  onChange={e => set('statusNote', e.target.value)}
                  placeholder="Details for TCTA staff; never sent to the member."
                  className={fieldClass}
                  style={fieldStyle}
                />
              </Field>
            </div>
          )}
          {reactivating && (
            <p className="text-xs mb-2" style={{ color: '#2D6045' }}>The member will be emailed that their membership is active again.</p>
          )}
          <div className="flex flex-wrap items-center gap-3 mb-6 text-xs" style={labelStyle}>
            <button onClick={() => set('validUntil', sameDayNextYear(form.validUntil))} className="px-3 py-1.5 rounded font-semibold" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
              Add one year
            </button>
            <span>
              Joined {formatDateShort(member.joinDate)}
              {member.approvalDate && <> · Approved {formatDateShort(member.approvalDate)}</>}
            </span>
          </div>

          <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Certificates</h3>
          <div className="mb-6">
            {member.certificates.length === 0 ? (
              <p className="text-xs" style={labelStyle}>None yet: certificates are issued once the membership is active.</p>
            ) : (
              <ul aria-label="Certificates" className="space-y-2">
                {member.certificates.map(certificate => (
                  <li key={certificate.number} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-3 py-2.5 text-sm" style={{ border: '1px solid #E0D8CE' }}>
                    <span className="font-semibold" style={{ color: '#1B3D2B' }}>{CERTIFICATE_KIND_LABELS[certificate.kind]}</span>
                    <span className="text-xs" style={labelStyle}>
                      {certificate.number} · Issued {formatDateShort(certificate.issuedOn)}
                      {certificate.kind === 'CLEARANCE' && <> · Until {formatDateShort(certificate.validUntil)}</>}
                    </span>
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      title={certificate.invalidReason || undefined}
                      style={certificate.valid ? { backgroundColor: '#C9E5D4', color: '#1B3D2B' } : { backgroundColor: '#FEE2E2', color: '#991B1B' }}
                    >
                      {certificate.valid ? 'Valid' : 'Not valid'}
                    </span>
                    <button
                      onClick={() => setShowCertificate(certificate)}
                      aria-label={`View ${CERTIFICATE_KIND_LABELS[certificate.kind]} ${certificate.number}`}
                      className="ml-auto text-xs px-3 py-1 rounded font-semibold"
                      style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
                    >
                      View
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Annual Fee</h3>
          <div className="mb-6">
            <p className="text-xs mb-3" style={labelStyle}>
              Each confirmed annual fee adds a year: from the current end date if paid before it, otherwise from the payment date.
            </p>
            {member.renewalReceipts.length > 0 && (
              <ul aria-label="Annual fee receipts" className="space-y-2 mb-3">
                {member.renewalReceipts.map(receipt => (
                  <ReceiptRow
                    key={receipt.id}
                    receipt={receipt}
                    editable
                    busy={reviewing}
                    payer="member"
                    onOpen={() => openApplicationFile('receipts', receipt.id).catch(() => setError('Could not open the receipt.'))}
                    onReview={(decision, reason) => review(receipt.id, decision, reason)}
                  />
                ))}
              </ul>
            )}
            {recording ? (
              <OfficePaymentForm onSave={record} onCancel={() => setRecording(false)} />
            ) : (
              <button onClick={() => setRecording(true)} className="px-3 py-1.5 rounded text-xs font-semibold" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
                Record office payment…
              </button>
            )}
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
        {saving ? 'Saving…' : blocking ? 'Block Member' : needsReason ? 'Suspend Member' : 'Save'}
      </button>
    </div>
    </Modal>
  )
}
