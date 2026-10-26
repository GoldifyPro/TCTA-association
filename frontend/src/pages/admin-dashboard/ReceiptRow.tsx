import { useState } from 'react'
import type { AdminReceipt } from '../../api/types'
import { RECEIPT_METHOD_LABELS, RECEIPT_STATUS_LABELS, formatDateLong, formatTzs } from '../../lib/format'
import { PaperclipIcon } from '../../components/Icons'

/**
 * One receipt with its file and, while waiting, Confirm / Reject (with a reason the payer sees).
 * Used for applicants' receipts and members' renewal receipts.
 */
export default function ReceiptRow({
  receipt,
  editable,
  busy,
  payer = 'applicant',
  onOpen,
  onReview,
}: {
  receipt: AdminReceipt
  editable: boolean
  busy: boolean
  /** Who sees a rejection reason. */
  payer?: 'applicant' | 'member'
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
      {receipt.name ? (
        <button onClick={onOpen} className="flex items-center gap-1 max-w-full text-xs" style={{ color: '#1B3D2B' }} title={receipt.name}>
          <PaperclipIcon />
          <span className="underline truncate">{receipt.name}</span>
        </button>
      ) : (
        <p className="text-xs" style={{ color: '#746C64' }}>Paid at the office (no receipt attached)</p>
      )}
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
                placeholder={`Reason (the ${payer} sees it)`}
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
