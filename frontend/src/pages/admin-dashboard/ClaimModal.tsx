import { useState } from 'react'
import { ApiError } from '../../api/client'
import AttachmentList from '../../components/AttachmentList'
import type { AdminClaim, ClaimAction, ClaimEvent, ClaimStatus } from '../../api/types'
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_ORDER, CLAIM_TYPE_LABELS, formatDateShort, formatDateTime } from '../../lib/format'
import Modal from '../../components/Modal'
import { fieldStyle } from '../../lib/form'
import HistoryButton from './HistoryButton'
import HistoryView from './HistoryView'
import type { HistoryItem } from './HistoryView'

const labelStyle = { color: '#746C64' }

const HISTORY_FILTERS = [
  { key: 'status', label: 'Status' },
  { key: 'messages', label: 'Messages' },
  { key: 'notes', label: 'Internal notes' },
]

/** One entry of the claim's full record: status change, message and internal note, as they happened. */
function historyItem(event: ClaimEvent): HistoryItem {
  const lodged = event.byMember && event.statusTo === 'SUBMITTED'
  const kinds = [event.statusTo && 'status', event.message && 'messages', event.note && 'notes'].filter((k): k is string => !!k)
  return {
    at: event.at,
    author: event.byMember ? `${event.author} (member)` : event.author,
    fromOutside: event.byMember,
    kinds,
    content: (
      <>
        {lodged ? (
          <p>Claim lodged</p>
        ) : (
          event.statusTo && (
            <p>Status: {event.statusFrom ? CLAIM_STATUS_LABELS[event.statusFrom] : '—'} → {CLAIM_STATUS_LABELS[event.statusTo]}</p>
          )
        )}
        {event.message && (
          <p className="whitespace-pre-line">
            <span className="font-semibold">{event.byMember ? 'Member replied:' : 'Response to member:'}</span> {event.message}
          </p>
        )}
        {event.note && (
          <p className="whitespace-pre-line">
            <span className="font-semibold">Internal note:</span> {event.note}
          </p>
        )}
        <AttachmentList attachments={event.attachments} />
      </>
    ),
  }
}

/** A message between TCTA and the member, as the conversation in the claim window shows it. */
function Message({ event }: { event: ClaimEvent }) {
  return (
    <li className="pl-4 py-1" style={{ borderLeft: `2px solid ${event.byMember ? '#E0D8CE' : '#C49228'}` }}>
      <p className="text-xs mb-1" style={labelStyle}>
        {formatDateTime(event.at)} · <span style={{ color: '#1A1714' }}>{event.byMember ? `${event.author} (member)` : event.author}</span>
      </p>
      <p className="text-sm whitespace-pre-line" style={{ color: '#3D3830' }}>{event.message}</p>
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
  const [showHistory, setShowHistory] = useState(false)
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

  if (showHistory) {
    return (
      <HistoryView
        subject={`${CLAIM_TYPE_LABELS[claim.type]} (${claim.id})`}
        items={claim.history.map(historyItem)}
        filters={HISTORY_FILTERS}
        onBack={() => setShowHistory(false)}
      />
    )
  }

  const conversation = claim.history.filter(event => event.message)

  return (
    <Modal label={`Claim ${claim.id}`} onClose={onClose}>
    <div className="p-8">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{claim.id}</p>
        <HistoryButton count={claim.history.length} onClick={() => setShowHistory(true)} />
      </div>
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
        <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Conversation</h3>
        {conversation.length === 0 ? (
          <p className="text-xs" style={labelStyle}>No messages yet. A response written above is sent to the member.</p>
        ) : (
          <ol aria-label="Conversation" className="space-y-3">
            {conversation.map(event => <Message key={event.id} event={event} />)}
          </ol>
        )}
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
    </Modal>
  )
}
