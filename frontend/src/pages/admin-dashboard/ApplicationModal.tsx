import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { approveApplication, checkDocument, getApplication, rejectApplication } from '../../api/applications'
import { activateApplication, reviewReceipt } from '../../api/payments'
import type { ApplicationDetail, ApplicationDocument, ApplicationEvent } from '../../api/types'
import { formatFileSize } from '../../lib/files'
import {
  APPLICATION_DOCUMENT_LABELS,
  APPLICATION_STATUS_LABELS,
  formatDateShort,
  formatDateTime,
  formatTzs,
} from '../../lib/format'
import { CheckIcon } from '../../components/Icons'
import Modal from '../../components/Modal'
import FileView from './FileView'
import HistoryButton from './HistoryButton'
import HistoryView from './HistoryView'
import type { HistoryItem } from './HistoryView'
import ReceiptRow from './ReceiptRow'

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

const HISTORY_FILTERS = [
  { key: 'documents', label: 'Documents' },
  { key: 'payment', label: 'Payment' },
  { key: 'decisions', label: 'Decisions' },
]
const ACTION_KINDS: Record<ApplicationEvent['action'], string> = {
  SUBMITTED: 'decisions',
  DOCUMENT_CHECKED: 'documents',
  DOCUMENT_UNCHECKED: 'documents',
  APPROVED: 'decisions',
  REJECTED: 'decisions',
  RECEIPT_SUBMITTED: 'payment',
  RECEIPT_CONFIRMED: 'payment',
  RECEIPT_REJECTED: 'payment',
  ACTIVATED: 'decisions',
}

const historyItem = (event: ApplicationEvent): HistoryItem => ({
  at: event.at,
  author: event.author,
  fromOutside: event.author === 'Applicant',
  kinds: [ACTION_KINDS[event.action]],
  content: (
    <>
      {ACTIONS[event.action]}
      {event.note && <> — {event.note}</>}
    </>
  ),
})

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{children}</h3>
}

/** "by Amina Said on 27 Oct 2026" (one person) or "by Amina Said and Juma Ali": who checked the documents. */
function checkedBySummary(documents: ApplicationDocument[]): string {
  const checked = documents.filter(doc => doc.checkedAt)
  const names = [...new Set(checked.map(doc => doc.checkedBy).filter((name): name is string => !!name))]
  if (names.length === 0) return ''
  if (names.length > 1) return ` by ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
  const latest = checked.map(doc => doc.checkedAt!).sort().pop()!
  return ` by ${names[0]} on ${formatDateShort(latest.slice(0, 10))}`
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs" style={labelStyle}>{label}</span>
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
  // The file open in the side-by-side viewer (`documents-3`, `receipts-7`, ...), if any.
  const [viewing, setViewing] = useState<string | null>(null)
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getApplication(applicationId, controller.signal).then(setApplication, (err: unknown) => {
      if (!controller.signal.aborted) setLoadError(err instanceof ApiError ? err.message : 'Could not load this application.')
    })
    return () => controller.abort()
  }, [applicationId])

  /** Resolves true when the action succeeded. */
  const run = async (action: () => Promise<ApplicationDetail>): Promise<boolean> => {
    if (busy) return false
    setBusy(true)
    setError('')
    try {
      const updated = await action()
      setApplication(updated)
      onChanged(updated)
      setRejecting(false)
      return true
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
      return false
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

  const open = (kind: 'documents' | 'photos' | 'receipts', id: number) => {
    setError('')
    setViewing(`${kind}-${id}`)
  }

  const reviewing = application?.status === 'SUBMITTED'
  const blocked = !!application?.flags.some(flag => BLOCKING.has(flag.kind))
  const allChecked = !!application && application.documentsChecked >= application.documentsRequired
  const approveHint = blocked ? 'Resolve the warning above first.' : !allChecked ? 'Check every required document to approve.' : ''

  if (application && showHistory) {
    return (
      <HistoryView
        subject={`${application.companyName} (${applicationId})`}
        items={application.history.map(historyItem)}
        filters={HISTORY_FILTERS}
        onBack={() => setShowHistory(false)}
      />
    )
  }

  if (application && viewing) {
    return (
      <FileView
        application={application}
        startKey={viewing}
        canCheck={reviewing}
        busy={busy}
        error={error}
        onCheck={(document, checked) => run(() => checkDocument(applicationId, document.id, checked, author))}
        onClose={() => setViewing(null)}
      />
    )
  }

  return (
    <Modal label={`Application ${applicationId}`} onClose={onClose}>
    <div className="p-8">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{applicationId}</p>
        {application && <HistoryButton count={application.history.length} onClick={() => setShowHistory(true)} />}
      </div>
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
                  <button onClick={() => open('photos', director.id)} className="text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ border: '1px solid #C9BFB3', color: '#1B3D2B' }}>
                    View photo
                  </button>
                )}
              </li>
            ))}
          </ul>

          <Heading>Documents</Heading>
          <p className="text-xs -mt-2 mb-3" style={labelStyle}>
            {application.documentsChecked} of {application.documentsRequired} checked{checkedBySummary(application.documents)}
          </p>
          <ul className="mb-6 space-y-2">
            {application.documents.map(document => (
              <li key={document.id} className="flex items-center gap-3 rounded-lg px-3.5 py-3" style={{ backgroundColor: '#F7F5F0' }}>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold" style={{ color: '#1A1714' }}>
                    {APPLICATION_DOCUMENT_LABELS[document.kind]}
                    {!document.required && <span className="text-xs font-normal" style={labelStyle}> (optional)</span>}
                  </p>
                  <p className="text-xs truncate" style={labelStyle} title={document.name}>
                    {document.name} · {formatFileSize(document.size)}
                  </p>
                  {document.sameFileAs.length > 0 && (
                    <p className="text-xs font-semibold mt-0.5" style={{ color: '#8A6410' }}>Same file as {document.sameFileAs.join(', ')}</p>
                  )}
                </div>
                {document.checkedAt ? (
                  <span
                    className="flex items-center gap-1 text-xs font-semibold whitespace-nowrap"
                    style={{ color: '#1B6B3A' }}
                    title={`${document.checkedBy ?? ''} · ${formatDateTime(document.checkedAt)}`}
                  >
                    <CheckIcon />Checked
                  </span>
                ) : (
                  <span className="text-xs whitespace-nowrap" style={labelStyle}>Not checked</span>
                )}
                <button
                  onClick={() => open('documents', document.id)}
                  aria-label={`View ${APPLICATION_DOCUMENT_LABELS[document.kind]}`}
                  className="shrink-0 h-9 px-4 rounded-lg text-xs font-semibold text-white"
                  style={{ backgroundColor: '#1B3D2B' }}
                >
                  View
                </button>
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
    </Modal>
  )
}
