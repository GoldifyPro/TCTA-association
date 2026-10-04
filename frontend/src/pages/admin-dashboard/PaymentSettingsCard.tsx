import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { getPaymentInstructions, updatePaymentInstructions } from '../../api/payments'
import type { PaymentInstructions } from '../../api/types'
import { formatTzs } from '../../lib/format'

const fieldClass = 'w-full px-3 py-2 rounded border text-sm bg-white'
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? 'md:col-span-2' : ''}`}>
      <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{label}</span>
      {children}
    </label>
  )
}

/** Fees and TCTA's account details, as shown to applicants on the Payment page. */
export default function PaymentSettingsCard() {
  const [saved, setSaved] = useState<PaymentInstructions | null>(null)
  const [form, setForm] = useState<PaymentInstructions | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getPaymentInstructions(controller.signal).then(setSaved, (err: unknown) => {
      if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Could not load the payment details.')
    })
    return () => controller.abort()
  }, [])

  const set = <K extends keyof PaymentInstructions>(key: K, value: PaymentInstructions[K]) => form && setForm({ ...form, [key]: value })
  const money = (value: string) => Number(value.replace(/[^\d]/g, '')) || 0

  const save = async () => {
    if (!form || saving) return
    setSaving(true)
    setError('')
    try {
      setSaved(await updatePaymentInstructions(form))
      setForm(null)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl p-8 bg-white" style={{ border: '1px solid #E0D8CE' }}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold" style={{ color: '#1B3D2B' }}>Payment Details</h3>
        {saved && !form && (
          <button onClick={() => setForm(saved)} className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
            Edit
          </button>
        )}
      </div>
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
      )}
      {!saved ? (
        !error && <p className="text-sm" style={{ color: '#746C64' }}>Loading…</p>
      ) : form ? (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Field label="Registration fee (TZS)">
              <input inputMode="numeric" value={form.registrationFee} onChange={e => set('registrationFee', money(e.target.value))} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Annual membership fee (TZS)">
              <input inputMode="numeric" value={form.annualFee} onChange={e => set('annualFee', money(e.target.value))} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Bank name"><input value={form.bankName} onChange={e => set('bankName', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
            <Field label="Branch"><input value={form.branch} onChange={e => set('branch', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
            <Field label="Account name"><input value={form.accountName} onChange={e => set('accountName', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
            <Field label="Account number"><input value={form.accountNumber} onChange={e => set('accountNumber', e.target.value)} className={fieldClass} style={fieldStyle} /></Field>
            <Field label="Mobile money (one per line)" wide>
              <textarea rows={3} value={form.mobileMoney} onChange={e => set('mobileMoney', e.target.value)} placeholder="M-Pesa: Lipa Namba 123456 (TCTA)" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Extra instructions for payers" wide>
              <textarea rows={2} value={form.instructions} onChange={e => set('instructions', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setForm(null)} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
            <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <span style={{ color: '#746C64' }}>Registration fee</span>
            <span style={{ color: '#1A1714' }}>{formatTzs(saved.registrationFee)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: '#746C64' }}>Annual membership fee</span>
            <span style={{ color: '#1A1714' }}>{formatTzs(saved.annualFee)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: '#746C64' }}>Bank account</span>
            <span className="text-right" style={{ color: '#1A1714' }}>
              {saved.accountNumber ? `${saved.bankName} · ${saved.accountName} · ${saved.accountNumber}` : 'Not set'}
            </span>
          </div>
          <div className="flex items-start justify-between">
            <span style={{ color: '#746C64' }}>Mobile money</span>
            <span className="text-right whitespace-pre-line" style={{ color: '#1A1714' }}>{saved.mobileMoney || 'Not set'}</span>
          </div>
        </div>
      )}
    </div>
  )
}
