import { useState } from 'react'
import { ApiError } from '../../api/client'
import AttachmentList from '../../components/AttachmentList'
import type { AdminClaim, ClaimAction, ClaimEvent, ClaimStatus } from '../../api/types'
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_ORDER, CLAIM_TYPE_LABELS, formatDateShort, formatDateTime } from '../../lib/format'

const labelStyle = { color: '#746C64' }
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }

function HistoryEntry({ event }: { event: ClaimEvent }) {
  return (
    <li className="pl-4 py-1" style={{ borderLeft: `2px solid ${event.byMember ? '#E0D8CE' : '#C49228'}` }}>
      <p className="text-xs mb-1" style={labelStyle}>
        {formatDateTime(event.at)} · <span style={{ color: '#1A1714' }}>{event.author}</span>
        {event.byMember && ' (member)'}
      </p>
      {event.byMember && event.statusTo === 'SUBMITTED' ? (
        <p className="text-sm" style={{ color: '#3D3830' }}>Claim lodged</p>
      ) : (
        event.statusTo && (
          <p className="text-sm" style={{ color: '#3D3830' }}>
            Status: {event.statusFrom ? CLAIM_STATUS_LABELS[event.statusFrom] : '—'} → {CLAIM_STATUS_LABELS[event.statusTo]}
          </p>
        )
      )}
      {event.message && (
        <p className="text-sm whitespace-pre-line" style={{ color: '#3D3830' }}>
          <span className="font-semibold">{event.byMember ? 'Member replied:' : 'Response to member:'}</span> {event.message}
        </p>
      )}
      {event.note && (
        <p className="text-sm whitespace-pre-line" style={{ color: '#3D3830' }}>
          <span className="font-semibold">Internal note:</span> {event.note}
        </p>
      )}
      <AttachmentList attachments={event.attachments} />
    </li>
  )
}

/** Full claim, the admin's next step (status, response to the member, internal note) and the claim's history. */
export default function ClaimModal({
  claim,
  onSave,
  onClose,
}: {
  claim: AdminClaim
  onSave: (action: ClaimAction) => Promise<void>
  onClose: () => void
}) {
  const [form, setForm] = useState<ClaimAction>({ status: claim.status, message: '', note: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const hasChanges = form.status !== claim.status || form.message.trim() !== '' || form.note.trim() !== ''

  const save = async () => {
    if (saving || !hasChanges) return
    setSaving(true)
    setError('')
    try {
      await onSave(form)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save the claim. Please try again.')
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label={`Claim ${claim.id}`}
        className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-8">
          <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{claim.id}</p>
          <h2 className="text-xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
            {CLAIM_TYPE_LABELS[claim.type]}
          </h2>

          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div>
              <span className="text-xs" style={labelStyle}>Member:</span>
              <p style={{ color: '#1A1714' }}>{claim.memberName}</p>
            </div>
            <div>
              <span className="text-xs" style={labelStyle}>Member ID:</span>
              <p style={{ color: '#1A1714' }}>{claim.memberId}</p>
            </div>
            <div>
              <span className="text-xs" style={labelStyle}>Submitted:</span>
              <p style={{ color: '#1A1714' }}>{formatDateShort(claim.submittedAt)}</p>
            </div>
            <div>
              <span className="text-xs" style={labelStyle}>Status:</span>
              <p style={{ color: '#1A1714' }}>{CLAIM_STATUS_LABELS[claim.status]}</p>
            </div>
          </div>

          <p className="text-xs font-semibold mb-1" style={labelStyle}>Description</p>
          <p className="text-sm mb-4 whitespace-pre-line" style={{ color: '#3D3830' }}>{claim.description}</p>
          {claim.details && (
            <>
              <p className="text-xs font-semibold mb-1" style={labelStyle}>Additional details</p>
              <p className="text-sm mb-4 whitespace-pre-line" style={{ color: '#3D3830' }}>{claim.details}</p>
            </>
          )}
          {claim.attachments.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold" style={labelStyle}>Evidence</p>
              <AttachmentList attachments={claim.attachments} />
            </div>
          )}

          <div className="pt-6 mt-2 space-y-4" style={{ borderTop: '1px solid #E0D8CE' }}>
            <h3 className="text-sm font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Handling</h3>
            <label className="block">
              <span className="block text-xs font-semibold mb-1" style={labelStyle}>Status</span>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as ClaimStatus })}
                className="w-full px-3 py-2 rounded border text-sm bg-white"
                style={fieldStyle}
              >
                {CLAIM_STATUS_ORDER.map(status => (
                  <option key={status} value={status}>{CLAIM_STATUS_LABELS[status]}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-semibold mb-1" style={labelStyle}>New response to member</span>
              <textarea
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                rows={3}
                placeholder="The member sees this on My Claims."
                className="w-full px-3 py-2 rounded border text-sm"
                style={fieldStyle}
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold mb-1" style={labelStyle}>New internal note (not shown to the member)</span>
              <textarea
                value={form.note}
                onChange={e => setForm({ ...form, note: e.target.value })}
                rows={2}
                placeholder="Only TCTA staff see this."
                className="w-full px-3 py-2 rounded border text-sm"
                style={fieldStyle}
              />
            </label>
            {error && (
              <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
                {error}
              </div>
            )}
          </div>

          <div className="pt-6 mt-6" style={{ borderTop: '1px solid #E0D8CE' }}>
            <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>History</h3>
            <ol aria-label="History" className="space-y-3">
              {claim.history.map(event => <HistoryEntry key={event.id} event={event} />)}
            </ol>
          </div>
        </div>
        <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            Cancel
          </button>
          <button
            onClick={save}
            disabled={saving || !hasChanges}
            className="px-5 py-2.5 rounded text-white text-sm font-semibold"
            style={{ backgroundColor: '#1B3D2B', opacity: saving || !hasChanges ? 0.5 : 1, cursor: hasChanges ? 'pointer' : 'not-allowed' }}
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
