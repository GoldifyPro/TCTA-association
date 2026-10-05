import FilePicker from '../../../components/FilePicker'
import type { ClaimType } from '../../../api/types'
import type { ClaimForm } from '../types'
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_ORDER, CLAIM_TYPE_LABELS } from '../../../lib/format'

const claimTypes = Object.values(CLAIM_TYPE_LABELS)
const claimTypeByLabel = Object.fromEntries(
  (Object.entries(CLAIM_TYPE_LABELS) as [ClaimType, string][]).map(([type, label]) => [label, type]),
) as Record<string, ClaimType | undefined>
const claimSteps = CLAIM_STATUS_ORDER.map(status => CLAIM_STATUS_LABELS[status])

export default function NewClaimSection({
  form,
  onChange,
  submitted,
  claimId,
  error,
  submitting = false,
  onSubmit,
  onViewAll,
  onLodgeAnother,
}: {
  form: ClaimForm
  onChange: (form: ClaimForm) => void
  submitted: boolean
  claimId: string
  error?: string
  submitting?: boolean
  onSubmit: () => void
  onViewAll: () => void
  onLodgeAnother: () => void
}) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
        Lodge a Claim
      </h1>
      {submitted ? (
        <div>
          <div
            className="rounded-lg p-7 mb-6 text-center"
            style={{ backgroundColor: '#C9E5D4', border: '1px solid #A2CCB5' }}
          >
            <div className="text-5xl mb-4">✅</div>
            <h3 className="font-bold text-xl mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              Claim Submitted
            </h3>
            <p className="font-bold text-lg mb-2" style={{ color: '#1B3D2B' }}>
              Claim ID: {claimId}
            </p>
            <div className="inline-block px-3 py-1.5 rounded-full text-sm font-semibold mb-4" style={{ backgroundColor: '#FAF0D4', color: '#7A5C10' }}>
              Status: Submitted
            </div>
            <p className="text-sm" style={{ color: '#2D6045' }}>
              Your claim has been received by TCTA. The secretariat will review
              your claim and follow up with you.
            </p>
          </div>
          <div className="bg-white rounded-lg p-6 mb-6" style={{ border: '1px solid #E0D8CE' }}>
            <h4 className="font-semibold mb-4" style={{ color: '#1B3D2B' }}>Claim Progress</h4>
            <div className="flex flex-wrap gap-2">
              {claimSteps.map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <span
                    className="px-3 py-1.5 rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: i === 0 ? '#C49228' : '#F4F4F4',
                      color: i === 0 ? 'white' : '#746C64',
                    }}
                  >
                    {s}
                  </span>
                  {i < 3 && <span style={{ color: '#c8c0b8' }}>→</span>}
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onViewAll}
              className="px-5 py-2.5 rounded text-white text-sm font-semibold"
              style={{ backgroundColor: '#1B3D2B' }}
            >
              View All Claims
            </button>
            <button
              onClick={onLodgeAnother}
              className="px-5 py-2.5 rounded text-sm"
              style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}
            >
              Lodge Another Claim
            </button>
          </div>
        </div>
      ) : (
        <>
          <div role="note" aria-label="Before you lodge a claim" className="rounded-lg p-5 mb-6" style={{ backgroundColor: '#F7F5F0', borderLeft: '3px solid #C49228' }}>
            <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Before you lodge a claim</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: '#4D4540' }}>
              <li>TCTA receives and reviews member issues — we do not guarantee or promise specific outcomes.</li>
              <li>Our role is to support, represent and advocate on behalf of members through proper channels.</li>
              <li>TCTA does not have judicial or regulatory authority — we work within the existing framework to support members.</li>
              <li>The strength of TCTA&apos;s representation depends on the quality and completeness of the information you provide.</li>
            </ul>
          </div>
          <div className="bg-white rounded-lg p-7" style={{ border: '1px solid #E0D8CE' }}>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>
                  Claim Type *
                </label>
                <select
                  value={form.type && CLAIM_TYPE_LABELS[form.type]}
                  onChange={e => onChange({ ...form, type: claimTypeByLabel[e.target.value] ?? '' })}
                  className="w-full px-4 py-3 rounded text-sm outline-none"
                  style={{ border: '1.5px solid #E0D8CE', backgroundColor: 'white' }}
                  onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                  onBlur={e => (e.target.style.borderColor = '#E0D8CE')}
                >
                  <option value="">Select claim type</option>
                  {claimTypes.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>
                  Description of Issue *
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={e => onChange({ ...form, description: e.target.value })}
                  className="w-full px-4 py-3 rounded text-sm outline-none resize-none"
                  style={{ border: '1.5px solid #E0D8CE' }}
                  onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                  onBlur={e => (e.target.style.borderColor = '#E0D8CE')}
                  placeholder="Describe your issue clearly..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>
                  Relevant Details (dates, amounts, parties involved)
                </label>
                <textarea
                  rows={3}
                  value={form.details}
                  onChange={e => onChange({ ...form, details: e.target.value })}
                  className="w-full px-4 py-3 rounded text-sm outline-none resize-none"
                  style={{ border: '1.5px solid #E0D8CE' }}
                  onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                  onBlur={e => (e.target.style.borderColor = '#E0D8CE')}
                  placeholder="e.g. Purchase date, warehouse name, amount involved..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>
                  Supporting Documents / Photos
                </label>
                <FilePicker files={form.files} onChange={files => onChange({ ...form, files })}>
                  <div
                    className="rounded-lg p-6 text-center cursor-pointer"
                    style={{ border: '2px dashed #E0D8CE', backgroundColor: '#F4F4F4' }}
                  >
                    <div className="text-2xl mb-2">📎</div>
                    <p className="text-xs font-medium" style={{ color: '#3D3830' }}>Click to attach documents or photos</p>
                    <p className="text-xs mt-1" style={{ color: '#746C64' }}>PDF, JPEG, PNG — max 10MB per file</p>
                  </div>
                </FilePicker>
              </div>
              {error && (
                <div role="alert" className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
                  {error}
                </div>
              )}
              <button
                onClick={onSubmit}
                disabled={!form.type || !form.description}
                className="w-full py-3.5 rounded text-white font-semibold text-sm"
                style={{
                  backgroundColor: form.type && form.description ? '#C49228' : '#E0D8CE',
                  color: form.type && form.description ? 'white' : '#746C64',
                  cursor: form.type && form.description ? 'pointer' : 'not-allowed',
                }}
              >
                {submitting ? 'Submitting…' : 'Submit Claim'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
