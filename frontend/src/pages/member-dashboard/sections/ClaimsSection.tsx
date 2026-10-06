import { useState } from 'react'
import StatusBadge from '../StatusBadge'
import AttachmentList from '../../../components/AttachmentList'
import FilePicker from '../../../components/FilePicker'
import { ApiError } from '../../../api/client'
import type { Claim, ClaimMessage, ClaimReply } from '../../../api/types'
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_ORDER, CLAIM_TYPE_LABELS, formatDateLong, formatDateTime } from '../../../lib/format'

function Message({ message }: { message: ClaimMessage }) {
  const fromTcta = !message.fromMember
  return (
    <div
      className="mt-4 rounded p-4"
      style={{
        backgroundColor: fromTcta ? '#F7F5F0' : '#F4F4F4',
        borderLeft: `3px solid ${fromTcta ? '#C49228' : '#A2CCB5'}`,
      }}
    >
      <p className="text-xs font-semibold mb-1" style={{ color: fromTcta ? '#C49228' : '#2D6045' }}>
        {fromTcta ? 'TCTA response' : 'Your reply'} · {formatDateTime(message.sentAt)}
      </p>
      {message.message && <p className="text-sm whitespace-pre-line" style={{ color: '#3D3830' }}>{message.message}</p>}
      <AttachmentList attachments={message.attachments} />
    </div>
  )
}

function ReplyForm({ onSend, onCancel }: { onSend: (reply: ClaimReply) => Promise<void>; onCancel: () => void }) {
  const [reply, setReply] = useState<ClaimReply>({ message: '', files: [] })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const canSend = (reply.message.trim() !== '' || reply.files.length > 0) && !sending

  const send = async () => {
    if (!canSend) return
    setSending(true)
    setError('')
    try {
      await onSend(reply)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send your reply. Please try again.')
      setSending(false)
    }
  }

  return (
    <div className="mt-4 space-y-3">
      <textarea
        rows={3}
        value={reply.message}
        onChange={e => setReply({ ...reply, message: e.target.value })}
        placeholder="Write a reply to TCTA..."
        className="w-full px-4 py-3 rounded text-sm outline-none resize-none"
        style={{ border: '1.5px solid #E0D8CE' }}
      />
      <FilePicker files={reply.files} onChange={files => setReply({ ...reply, files })}>
        <span className="text-xs font-medium" style={{ color: '#1B3D2B' }}>📎 Attach files</span>
      </FilePicker>
      {error && (
        <p role="alert" className="text-xs font-medium" style={{ color: '#991B1B' }}>{error}</p>
      )}
      <div className="flex gap-2">
        <button
          onClick={send}
          disabled={!canSend}
          className="px-4 py-2 rounded text-xs font-semibold"
          style={{ backgroundColor: canSend ? '#1B3D2B' : '#E0D8CE', color: canSend ? 'white' : '#746C64' }}
        >
          {sending ? 'Sending…' : 'Send Reply'}
        </button>
        <button onClick={onCancel} className="px-4 py-2 rounded text-xs" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
          Cancel
        </button>
      </div>
    </div>
  )
}

export default function ClaimsSection({
  claims,
  onLodgeClaim,
  onReply,
}: {
  claims: Claim[]
  onLodgeClaim: () => void
  onReply: (claim: Claim, reply: ClaimReply) => Promise<void>
}) {
  const [replyingTo, setReplyingTo] = useState<string | null>(null)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
          My Claims
        </h1>
        <button
          onClick={onLodgeClaim}
          className="px-5 py-2.5 rounded text-white text-sm font-semibold"
          style={{ backgroundColor: '#C49228' }}
        >
          + Lodge a Claim
        </button>
      </div>
      {claims.length === 0 ? (
        <div
          className="bg-white rounded-lg p-12 text-center"
          style={{ border: '1px solid #E0D8CE' }}
        >
            <p className="text-sm" style={{ color: '#3D3830' }}>No claims submitted yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map(claim => (
            <div key={claim.id} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E0D8CE' }}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{claim.id}</p>
                  <h3 className="font-semibold" style={{ color: '#1A1714' }}>{CLAIM_TYPE_LABELS[claim.type]}</h3>
                </div>
                <div className="flex items-center gap-2">
                  {claim.hasNewResponse && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C49228', color: 'white' }}>
                      New response
                    </span>
                  )}
                  <StatusBadge status={CLAIM_STATUS_LABELS[claim.status]} />
                </div>
              </div>
              <p className="text-sm mb-3" style={{ color: '#3D3830' }}>{claim.description}</p>
              {claim.attachments.length > 0 && (
                <div className="mb-3">
                  <AttachmentList attachments={claim.attachments} />
                </div>
              )}
              <p className="text-xs" style={{ color: '#746C64' }}>Submitted: {formatDateLong(claim.submittedAt)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {CLAIM_STATUS_ORDER.map((s, i) => (
                  <span
                    key={s}
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: claim.status === s ? '#1B3D2B' :
                        CLAIM_STATUS_ORDER.indexOf(claim.status) > i ? '#C9E5D4' : '#F4F4F4',
                      color: claim.status === s ? 'white' :
                        CLAIM_STATUS_ORDER.indexOf(claim.status) > i ? '#1B3D2B' : '#746C64',
                    }}
                  >
                    {CLAIM_STATUS_LABELS[s]}
                  </span>
                ))}
              </div>
              {claim.messages.map((message, i) => <Message key={i} message={message} />)}
              {replyingTo === claim.id ? (
                <ReplyForm
                  onSend={async reply => {
                    await onReply(claim, reply)
                    setReplyingTo(null)
                  }}
                  onCancel={() => setReplyingTo(null)}
                />
              ) : (
                <button
                  onClick={() => setReplyingTo(claim.id)}
                  className="mt-4 text-xs font-semibold"
                  style={{ color: '#1B3D2B' }}
                >
                  Reply
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
