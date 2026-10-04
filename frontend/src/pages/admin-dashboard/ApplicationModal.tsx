import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { approveApplication, checkDocument, getApplication, openApplicationFile, rejectApplication } from '../../api/applications'
import { activateApplication, reviewReceipt } from '../../api/payments'
import type { AdminReceipt, ApplicationDetail, ApplicationEvent } from '../../api/types'
import { formatFileSize } from '../../lib/files'
import {
  APPLICATION_DOCUMENT_LABELS,
  APPLICATION_STATUS_LABELS,
  RECEIPT_METHOD_LABELS,
  RECEIPT_STATUS_LABELS,
  formatDateLong,
  formatDateTime,
  formatTzs,
} from '../../lib/format'

const labelStyle = { color: '#746C64' }
const BLOCKING = new Set(['BLOCKED_MEMBER', 'EXISTING_MEMBER', 'EMAIL_IN_USE'])
const ACTIONS: Record<ApplicationEvent['action'], string> = {
  SUBMITTED: 'Application submitted',
  DOCUMENT_CHECKED: 'Checked',
  DOCUMENT_UNCHECKED: 'Unchecked',
  APPROVED: 'Approved, awaiting payment',
  REJECTED: 'Rejected',
  RECEIPT_SUBMITTED: 'Payment receipt uploaded',
  RECEIPT_CONFIRMED: 'Payment confirmed',
  RECEIPT_REJECTED: 'Payment receipt rejected',
  ACTIVATED: 'Membership activated',
}

/** One receipt with its file and, while waiting, Confirm / Reject (with a reason the applicant sees). */
function ReceiptRow({
  receipt,
  editable,
  busy,
  onOpen,
  onReview,
}: {
  receipt: AdminReceipt
  editable: boolean
  busy: boolean
  onOpen: () => void
  onReview: (decision: 'CONFIRMED' | 'REJECTED', reason: string) => void
}) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const waiting = receipt.status === 'SUBMITTED'
  return (
    <li className="rounded px-3 py-2 text-sm" style={{ backgroundColor: '#F7F5F0', color: '#1A1714' }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>{formatTzs(receipt.amount)}</strong> · {RECEIPT_METHOD_LABELS[receipt.method]} · {receipt.reference} · paid{' '}
          {formatDateLong(receipt.paidOn)}
        </span>
        <span className="text-xs font-semibold" style={{ color: waiting ? '#7A5C10' : receipt.status === 'CONFIRMED' ? '#1B3D2B' : '#991B1B' }}>
          {RECEIPT_STATUS_LABELS[receipt.status]}
          {receipt.reviewedBy && ` by ${receipt.reviewedBy}`}
        </span>
      </div>
      <button onClick={onOpen} className="text-xs underline" style={{ color: '#1B3D2B' }}>
        📎 {receipt.name}
      </button>
      {receipt.duplicateReference && (
        <p className="text-xs mt-1" style={{ color: '#991B1B' }}>⚠ Another receipt uses the same reference. Make sure this is not the same payment twice.</p>
      )}
      {receipt.rejectionReason && <p className="text-xs mt-1" style={{ color: '#991B1B' }}>Rejected: {receipt.rejectionReason}</p>}
      {waiting && editable && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          {rejecting ? (
            <>
              <input
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="Reason (the applicant sees it)"
                className="flex-1 min-w-[12rem] px-2 py-1 rounded border"
                style={{ borderColor: '#E0D8CE' }}
              />
              <button onClick={() => onReview('REJECTED', reason)} disabled={!reason.trim() || busy} className="px-3 py-1 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B', opacity: reason.trim() ? 1 : 0.5 }}>
                Reject Receipt
              </button>
              <button onClick={() => setRejecting(false)} className="px-3 py-1 rounded" style={{ border: '1px solid #E0D8CE' }}>Cancel</button>
            </>
          ) : (
            <>
              <span style={{ color: '#746C64' }}>Did this money reach TCTA&apos;s account?</span>
              <button onClick={() => onReview('CONFIRMED', '')} disabled={busy} className="px-3 py-1 rounded text-white font-semibold" style={{ backgroundColor: '#1B3D2B' }}>
                Confirm Payment
              </button>
              <button onClick={() => setRejecting(true)} className="px-3 py-1 rounded font-semibold" style={{ border: '1px solid #991B1B', color: '#991B1B' }}>
                Reject…
              </button>
            </>
          )}
        </div>
      )}
    </li>
  )
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{children}</h3>
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs" style={labelStyle}>{label}:</span>
      <p className="text-sm" style={{ color: '#1A1714' }}>{value || '—'}</p>
    </div>
  )
}

/** One application: company, directors, documents to open and tick, warnings, approve / reject, history. */
export default function ApplicationModal({
  applicationId,
  author,
  onChanged,
  onClose,
}: {
  applicationId: string
  author: string
  onChanged: (application: ApplicationDetail) => void
  onClose: () => void
}) {
  const [application, setApplication] = useState<ApplicationDetail | null>(null)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [activation, setActivation] = useState<{ memberId: string; temporaryPassword: string } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getApplication(applicationId, controller.signal).then(setApplication, (err: unknown) => {
      if (!controller.signal.aborted) setLoadError(err instanceof ApiError ? err.message : 'Could not load this application.')
    })
    return () => controller.abort()
  }, [applicationId])

  const run = async (action: () => Promise<ApplicationDetail>) => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const updated = await action()
      setApplication(updated)
      onChanged(updated)
      setRejecting(false)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const activate = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const result = await activateApplication(applicationId, author)
      setApplication(result.application)
      onChanged(result.application)
      setActivation({ memberId: result.memberId, temporaryPassword: result.temporaryPassword })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not activate the membership. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const open = (kind: 'documents' | 'photos' | 'receipts', id: number) =>
    openApplicationFile(kind, id).catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'Could not open the file.'))

  const reviewing = application?.status === 'SUBMITTED'
  const blocked = !!application?.flags.some(flag => BLOCKING.has(flag.kind))
  const allChecked = !!application && application.documentsChecked >= application.documentsRequired
  const approveHint = blocked ? 'Resolve the warning above first.' : !allChecked ? 'Check every required document to approve.' : ''

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div
        role="dialog"
        aria-label={`Application ${applicationId}`}
        className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-8">
          <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{applicationId}</p>
          {!application ? (
            <p className="text-sm py-8" style={labelStyle} role={loadError ? 'alert' : 'status'}>{loadError || 'Loading…'}</p>
          ) : (
            <>
              <h2 className="text-xl font-bold mb-1" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                {application.companyName}
              </h2>
              <p className="text-xs mb-6" style={labelStyle}>
                {APPLICATION_STATUS_LABELS[application.status]} · submitted {formatDateTime(application.submittedAt)}
                {application.memberId && <> · member {application.memberId}</>}
              </p>

              {application.flags.map((flag, i) => (
                <div
                  key={i}
                  role="alert"
                  className="mb-3 p-3 rounded-lg text-sm"
                  style={BLOCKING.has(flag.kind) ? { backgroundColor: '#FEE2E2', color: '#991B1B' } : { backgroundColor: '#FAF0D4', color: '#7A5C10' }}
                >
                  {flag.message}
                </div>
              ))}

              <Heading>Company</Heading>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <Info label="BRELA number" value={application.brelaNumber} />
                <Info label="TIN number" value={application.tinNumber} />
                <Info label="Location" value={application.location} />
                <Info label="Phone" value={application.contactPhone} />
                <Info label="Email (becomes the login)" value={application.contactEmail} />
              </div>

              <Heading>Directors</Heading>
              <ul className="mb-6 space-y-2">
                {application.directors.map(director => (
                  <li key={director.id} className="flex items-center justify-between text-sm" style={{ color: '#1A1714' }}>
                    <span>
                      {director.name} <span style={labelStyle}>· {director.contact}</span>
                    </span>
                    {director.hasPhoto && (
                      <button onClick={() => open('photos', director.id)} className="text-xs px-2.5 py-1 rounded" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
                        📷 Photo
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              <Heading>Documents ({application.documentsChecked}/{application.documentsRequired} checked)</Heading>
              <ul className="mb-6 space-y-2">
                {application.documents.map(document => (
                  <li key={document.id} className="flex flex-wrap items-center justify-between gap-2 rounded px-3 py-2" style={{ backgroundColor: '#F7F5F0' }}>
                    <div>
                      <p className="text-sm font-medium" style={{ color: '#1A1714' }}>
                        {APPLICATION_DOCUMENT_LABELS[document.kind]}
                        {!document.required && <span className="text-xs font-normal" style={labelStyle}> (optional)</span>}
                      </p>
                      <button onClick={() => open('documents', document.id)} className="text-xs underline" style={{ color: '#1B3D2B' }}>
                        📎 {document.name} ({formatFileSize(document.size)})
                      </button>
                    </div>
                    <label className="flex items-center gap-2 text-xs" style={{ color: '#3D3830' }}>
                      <input
                        type="checkbox"
                        checked={!!document.checkedAt}
                        disabled={!reviewing || busy}
                        onChange={e => run(() => checkDocument(applicationId, document.id, e.target.checked, author))}
                      />
                      {document.checkedAt ? `Checked by ${document.checkedBy}` : 'Checked'}
                    </label>
                  </li>
                ))}
              </ul>

              {(application.status === 'APPROVED' || application.status === 'ACTIVATED') && (
                <div className="mb-6">
                  <Heading>
                    Payment ({formatTzs(application.amountConfirmed)} of {formatTzs(application.amountDue)} confirmed)
                  </Heading>
                  {application.receipts.length === 0 ? (
                    <p className="text-xs" style={labelStyle}>No receipt uploaded yet. The applicant uploads it from the Payment page.</p>
                  ) : (
                    <ul className="space-y-2">
                      {application.receipts.map(receipt => (
                        <ReceiptRow
                          key={receipt.id}
                          receipt={receipt}
                          editable={application.status === 'APPROVED'}
                          busy={busy}
                          onOpen={() => open('receipts', receipt.id)}
                          onReview={(decision, why) => run(() => reviewReceipt(applicationId, receipt.id, decision, why, author))}
                        />
                      ))}
                    </ul>
                  )}
                  {activation && (
                    <div role="status" className="mt-4 rounded p-4" style={{ backgroundColor: '#F7F5F0', borderLeft: '3px solid #C49228' }}>
                      <p className="text-sm font-semibold mb-1" style={{ color: '#1B3D2B' }}>Membership activated: {activation.memberId}</p>
                      <p className="text-xs mb-2" style={labelStyle}>
                        Temporary password, shown only once. Give it to the member securely together with their login email
                        ({application.contactEmail}); they will choose their own password when they sign in.
                      </p>
                      <code className="text-base font-bold tracking-wider" style={{ color: '#1B3D2B' }}>{activation.temporaryPassword}</code>
                    </div>
                  )}
                </div>
              )}

              {application.status === 'REJECTED' && (
                <div className="mb-6 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
                  Rejected: {application.rejectionReason}
                </div>
              )}

              {error && (
                <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
              )}

              {rejecting && (
                <label className="block mb-4">
                  <span className="block text-xs font-semibold mb-1" style={labelStyle}>Reason (the applicant will see it)</span>
                  <textarea
                    rows={3}
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    placeholder="e.g. The TIN certificate is unreadable. Please apply again with a clear copy."
                    className="w-full px-3 py-2 rounded border text-sm"
                    style={{ borderColor: '#E0D8CE', color: '#1A1714' }}
                  />
                </label>
              )}

              <div className="pt-6" style={{ borderTop: '1px solid #E0D8CE' }}>
                <Heading>History</Heading>
                <ol aria-label="Application history" className="space-y-2">
                  {application.history.map((event, i) => (
                    <li key={i} className="pl-4 text-sm" style={{ borderLeft: `2px solid ${event.author === 'Applicant' ? '#E0D8CE' : '#C49228'}`, color: '#3D3830' }}>
                      <span className="text-xs" style={labelStyle}>{formatDateTime(event.at)} · {event.author}: </span>
                      {ACTIONS[event.action]}
                      {event.note && <> — {event.note}</>}
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}
        </div>
        <div className="p-6 flex flex-wrap items-center justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          {reviewing && approveHint && !rejecting && <span className="text-xs mr-auto" style={labelStyle}>{approveHint}</span>}
          <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            Close
          </button>
          {application && (application.status === 'SUBMITTED' || application.status === 'APPROVED') && (
            rejecting ? (
              <>
                <button onClick={() => setRejecting(false)} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
                  Cancel
                </button>
                <button
                  onClick={() => run(() => rejectApplication(applicationId, reason, author))}
                  disabled={!reason.trim() || busy}
                  className="px-5 py-2.5 rounded text-white text-sm font-semibold"
                  style={{ backgroundColor: '#991B1B', opacity: !reason.trim() || busy ? 0.5 : 1 }}
                >
                  Reject Application
                </button>
              </>
            ) : (
              <button onClick={() => setRejecting(true)} className="px-5 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #991B1B', color: '#991B1B' }}>
                Reject…
              </button>
            )
          )}
          {application?.status === 'APPROVED' && !rejecting && (
            <button
              onClick={activate}
              disabled={application.amountConfirmed < application.amountDue || blocked || busy}
              title={application.amountConfirmed < application.amountDue ? 'Confirm payments covering the full amount first.' : undefined}
              className="px-5 py-2.5 rounded text-white text-sm font-semibold"
              style={{ backgroundColor: '#C49228', opacity: application.amountConfirmed < application.amountDue || blocked || busy ? 0.5 : 1 }}
            >
              Activate Membership
            </button>
          )}
          {reviewing && !rejecting && (
            <button
              onClick={() => run(() => approveApplication(applicationId, author))}
              disabled={!!approveHint || busy}
              className="px-5 py-2.5 rounded text-white text-sm font-semibold"
              style={{ backgroundColor: '#1B3D2B', opacity: approveHint || busy ? 0.5 : 1 }}
            >
              Approve
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
