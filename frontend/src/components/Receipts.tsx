import { useState } from 'react'
import { ApiError } from '../api/client'
import type { ApplicationReceipt, NewReceipt, PaymentInstructions, ReceiptMethod } from '../api/types'
import { ACCEPTED_FILES, validateFile } from '../lib/files'
import { RECEIPT_METHOD_LABELS, RECEIPT_STATUS_LABELS, formatDateLong, formatTzs, todayISO } from '../lib/format'

// Paying TCTA by bank or mobile money and uploading the receipt: shared by the applicant's Payment page
// and a member's renewal on Payments.

const inputClass = 'w-full px-4 py-3 rounded text-sm outline-none bg-white'
const inputStyle = { border: '1.5px solid #E0D8CE' }
const labelClass = 'block text-xs font-semibold mb-2'
const labelStyle = { color: '#3D3830' }
const RECEIPT_COLOURS = { SUBMITTED: ['#FAF0D4', '#7A5C10'], CONFIRMED: ['#C9E5D4', '#1B3D2B'], REJECTED: ['#FEE2E2', '#991B1B'] } as const

/** TCTA's bank and mobile money details, and the reference payers should quote. */
export function HowToPay({ fees, reference }: { fees: PaymentInstructions; reference: string }) {
  return (
    <div className="bg-white rounded-lg p-6 mb-6" style={{ border: '1px solid #E0D8CE' }}>
      <h3 className="font-semibold mb-4" style={{ color: '#1B3D2B' }}>How to Pay</h3>
      {fees.accountNumber && (
        <div className="mb-4 text-sm" style={{ color: '#1A1714' }}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#746C64' }}>Bank</p>
          <p>{fees.bankName}{fees.branch && `, ${fees.branch} branch`}</p>
          <p>Account name: <strong>{fees.accountName}</strong></p>
          <p>Account number: <strong>{fees.accountNumber}</strong></p>
        </div>
      )}
      {fees.mobileMoney && (
        <div className="mb-4 text-sm" style={{ color: '#1A1714' }}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#746C64' }}>Mobile Money</p>
          {fees.mobileMoney.split('\n').filter(Boolean).map(line => <p key={line}>{line}</p>)}
        </div>
      )}
      {!fees.accountNumber && !fees.mobileMoney && (
        <p className="mb-4 text-sm" style={{ color: '#746C64' }}>TCTA will share its payment details with you.</p>
      )}
      <div className="rounded p-3 text-sm" style={{ backgroundColor: '#FAF0D4', color: '#7A5C10' }}>
        Use <strong>{reference}</strong> as the payment reference / description, so TCTA can match your payment.
        {fees.instructions && <span className="block mt-1">{fees.instructions}</span>}
      </div>
    </div>
  )
}

/** Uploaded receipts with their status, and the reason when one was rejected. */
export function ReceiptList({ receipts }: { receipts: ApplicationReceipt[] }) {
  return (
    <ul className="space-y-3">
      {receipts.map(receipt => {
        const [background, color] = RECEIPT_COLOURS[receipt.status]
        return (
          <li key={receipt.id} className="rounded p-3 text-sm" style={{ backgroundColor: '#F7F5F0' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span style={{ color: '#1A1714' }}>
                <strong>{formatTzs(receipt.amount)}</strong> · {RECEIPT_METHOD_LABELS[receipt.method]} · {receipt.reference} · {formatDateLong(receipt.paidOn)}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: background, color }}>
                {RECEIPT_STATUS_LABELS[receipt.status]}
              </span>
            </div>
            {receipt.rejectionReason && <p className="text-xs mt-1" style={{ color: '#991B1B' }}>{receipt.rejectionReason}</p>}
          </li>
        )
      })}
    </ul>
  )
}

/** The receipt upload form. `onUpload` throws an `ApiError` to show its message. */
export function ReceiptForm({
  description,
  amountPlaceholder,
  onUpload,
  notice = '',
}: {
  description: string
  amountPlaceholder: string
  onUpload: (receipt: NewReceipt) => Promise<void>
  /** A problem from the page around it, shown like the form's own errors. */
  notice?: string
}) {
  const [method, setMethod] = useState<ReceiptMethod>('BANK')
  const [reference, setReference] = useState('')
  const [amount, setAmount] = useState('')
  const [paidOn, setPaidOn] = useState(todayISO())
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const chooseFile = (picked: File | undefined) => {
    if (!picked) return
    const problem = validateFile(picked)
    if (problem) return setError(problem)
    setError('')
    setFile(picked)
  }

  const upload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (sending) return
    const value = Number(amount.replace(/[^\d]/g, ''))
    if (!reference.trim() || !value || !paidOn) return setError('Fill in the payment method, reference, amount and date.')
    if (!file) return setError('Attach a photo or PDF of the receipt.')
    setSending(true)
    setError('')
    try {
      await onUpload({ method, reference: reference.trim(), amount: value, paidOn, file })
      setReference('')
      setAmount('')
      setFile(null)
      setSent(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not upload the receipt. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={upload} className="bg-white rounded-lg p-6 mb-6" style={{ border: '1px solid #E0D8CE' }}>
      <h3 className="font-semibold mb-1" style={{ color: '#1B3D2B' }}>Upload Payment Receipt</h3>
      <p className="text-xs mb-5" style={{ color: '#746C64' }}>{description}</p>
      {sent && (
        <div role="status" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
          Receipt received. TCTA will confirm it; check back here for the result.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        <label className="block">
          <span className={labelClass} style={labelStyle}>Payment Method *</span>
          <select value={method} onChange={e => setMethod(e.target.value as ReceiptMethod)} className={inputClass} style={inputStyle}>
            {(Object.entries(RECEIPT_METHOD_LABELS) as [ReceiptMethod, string][]).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelClass} style={labelStyle}>Transaction Reference *</span>
          <input value={reference} onChange={e => setReference(e.target.value)} placeholder="e.g. CRDB-778812 or QFT12AB34C" className={inputClass} style={inputStyle} />
        </label>
        <label className="block">
          <span className={labelClass} style={labelStyle}>Amount Paid (TZS) *</span>
          <input inputMode="numeric" value={amount} onChange={e => setAmount(e.target.value)} placeholder={amountPlaceholder} className={inputClass} style={inputStyle} />
        </label>
        <label className="block">
          <span className={labelClass} style={labelStyle}>Date Paid *</span>
          <input type="date" value={paidOn} max={todayISO()} onChange={e => setPaidOn(e.target.value)} className={inputClass} style={inputStyle} />
        </label>
      </div>
      <label className="block rounded-lg p-5 mb-5 text-center cursor-pointer" style={{ border: '2px dashed #E0D8CE', backgroundColor: '#F4F4F4' }}>
        <input
          type="file"
          accept={ACCEPTED_FILES}
          className="sr-only"
          aria-label="Receipt file"
          onChange={e => {
            chooseFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <p className="text-xs font-medium" style={{ color: '#3D3830' }}>{file ? `📎 ${file.name}` : 'Click to attach the receipt'}</p>
        <p className="text-xs mt-1" style={{ color: '#746C64' }}>PDF, JPEG, PNG — max 10MB</p>
      </label>
      {(error || notice) && (
        <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
          {error || notice}
        </div>
      )}
      <button type="submit" disabled={sending} className="w-full py-3.5 rounded text-white font-semibold text-sm" style={{ backgroundColor: '#C49228', opacity: sending ? 0.7 : 1 }}>
        {sending ? 'Uploading…' : 'Upload Receipt'}
      </button>
    </form>
  )
}
