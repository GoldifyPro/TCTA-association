import { useState } from 'react'
import { ApiError } from '../../../api/client'
import { deleteMessage, updateMessage } from '../../../api/contact'
import type { ContactMessage } from '../../../api/types'
import { useAuth } from '../../../auth/useAuth'
import { CONTACT_SUBJECT_LABELS, formatDateTime } from '../../../lib/format'

type Filter = 'NEW' | 'HANDLED' | 'ALL'
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'NEW', label: 'New' },
  { key: 'HANDLED', label: 'Handled' },
  { key: 'ALL', label: 'All' },
]

function MessageCard({ message, author, onChanged }: { message: ContactMessage; author: string; onChanged: () => void }) {
  const [note, setNote] = useState(message.note)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    setError('')
    try {
      await action()
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  const subject = CONTACT_SUBJECT_LABELS[message.subject]
  const reply = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${subject} (TCTA)`)}`

  return (
    <div className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE', borderLeft: message.handled ? '1px solid #E0D8CE' : '3px solid #C49228' }}>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#F4F4F4', color: '#746C64' }}>{subject}</span>
            <span className="text-xs" style={{ color: '#A09890' }}>{formatDateTime(message.receivedAt)}</span>
          </div>
          <h3 className="text-sm font-bold" style={{ color: '#1B3D2B' }}>{message.name}</h3>
          <p className="text-xs" style={{ color: '#746C64' }}>
            <a href={`mailto:${message.email}`} className="underline">{message.email}</a>
            {message.phone && <> · <a href={`tel:${message.phone.replace(/\s/g, '')}`} className="underline">{message.phone}</a></>}
          </p>
        </div>
        <span
          className="px-3 py-1 rounded-full text-xs font-semibold"
          style={{ backgroundColor: message.handled ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}
        >
          {message.handled ? 'Handled' : 'New'}
        </span>
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-line mb-4" style={{ color: '#3D3830' }}>{message.message}</p>

      <label className="block mb-3">
        <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Note for TCTA (not sent to the sender)</span>
        <textarea
          rows={2}
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="e.g. Called back on Monday"
          className="w-full px-3 py-2 rounded border text-sm"
          style={{ borderColor: '#E0D8CE' }}
        />
      </label>
      {message.handled && message.handledByName && (
        <p className="text-xs mb-3" style={{ color: '#746C64' }}>
          Handled by {message.handledByName}{message.handledAt && ` on ${formatDateTime(message.handledAt)}`}
        </p>
      )}
      {error && <p role="alert" className="text-xs mb-3" style={{ color: '#991B1B' }}>{error}</p>}

      <div className="flex flex-wrap items-center gap-2">
        <a href={reply} className="px-4 py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
          Reply by Email
        </a>
        <button
          onClick={() => run(() => updateMessage(message.id, { handled: !message.handled, note }, author))}
          disabled={busy}
          className="px-4 py-2 rounded text-xs font-semibold"
          style={{ border: '1px solid #1B3D2B', color: '#1B3D2B' }}
        >
          {message.handled ? 'Mark as New' : 'Mark as Handled'}
        </button>
        {note !== message.note && (
          <button onClick={() => run(() => updateMessage(message.id, { note }, author))} disabled={busy} className="px-4 py-2 rounded text-xs" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            Save Note
          </button>
        )}
        <span className="ml-auto">
          {confirmingDelete ? (
            <span className="flex items-center gap-2 text-xs">
              Delete?
              <button onClick={() => run(() => deleteMessage(message.id))} disabled={busy} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
              <button onClick={() => setConfirmingDelete(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
            </span>
          ) : (
            <button onClick={() => setConfirmingDelete(true)} className="text-xs underline" style={{ color: '#991B1B' }}>Delete…</button>
          )}
        </span>
      </div>
    </div>
  )
}

/** Admin › Messages: what visitors sent from the Contact page. New ones first by default. */
export default function MessagesSection({ messages, onChanged }: { messages: ContactMessage[]; onChanged: () => void }) {
  const { user } = useAuth()
  const [filter, setFilter] = useState<Filter>('NEW')
  const shown = messages.filter(m => (filter === 'ALL' ? true : filter === 'NEW' ? !m.handled : m.handled))

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Messages</h2>
      <p className="text-sm mb-6" style={{ color: '#746C64' }}>Sent from the website's Contact page.</p>
      <div className="flex gap-2 mb-6">
        {FILTERS.map(f => {
          const count = f.key === 'NEW' ? messages.filter(m => !m.handled).length : f.key === 'HANDLED' ? messages.filter(m => m.handled).length : messages.length
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className="px-4 py-2 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: filter === f.key ? '#1B3D2B' : 'white',
                color: filter === f.key ? 'white' : '#3D3830',
                border: `1px solid ${filter === f.key ? '#1B3D2B' : '#E0D8CE'}`,
              }}
            >
              {f.label} ({count})
            </button>
          )
        })}
      </div>
      {shown.length === 0 ? (
        <p className="text-sm py-6" style={{ color: '#746C64' }}>{filter === 'NEW' ? 'No new messages.' : 'No messages here.'}</p>
      ) : (
        <div className="space-y-4">
          {shown.map(message => <MessageCard key={`${message.id}-${message.handled}-${message.note}`} message={message} author={user?.name ?? 'Admin'} onChanged={onChanged} />)}
        </div>
      )}
    </div>
  )
}
