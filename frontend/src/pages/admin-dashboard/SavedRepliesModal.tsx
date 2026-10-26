import { useState } from 'react'
import { ApiError } from '../../api/client'
import { deleteTemplate, saveTemplate } from '../../api/contact'
import type { ReplyTemplate } from '../../api/types'
import Modal from '../../components/Modal'
import { fieldClass, fieldStyle } from '../../lib/form'

type Editing = { id?: number; title: string; body: string }

/** Admin › Messages › Saved Replies: answers to common questions, inserted into a reply and edited there. */
export default function SavedRepliesModal({
  templates,
  onChanged,
  onClose,
}: {
  templates: ReplyTemplate[]
  onChanged: () => void
  onClose: () => void
}) {
  const [editing, setEditing] = useState<Editing | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<unknown>, after?: () => void) => {
    setBusy(true)
    setError('')
    try {
      await action()
      onChanged()
      after?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal label="Saved Replies" onClose={onClose}>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-1">
          <h3 className="text-lg font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Saved Replies</h3>
          <button onClick={onClose} aria-label="Close" className="text-xl leading-none px-2" style={{ color: '#746C64' }}>×</button>
        </div>
        <p className="text-xs mb-5" style={{ color: '#746C64' }}>
          Answers to common questions. Insert one into a reply and adjust it before sending; <strong>{'{name}'}</strong> becomes the sender's name.
        </p>
        {error && <p role="alert" className="text-xs mb-3" style={{ color: '#991B1B' }}>{error}</p>}

        {editing ? (
          <div className="space-y-3">
            <label className="block">
              <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Title</span>
              <input value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} placeholder="e.g. Membership: documents needed" className={fieldClass} style={fieldStyle} />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Reply</span>
              <textarea rows={8} value={editing.body} onChange={e => setEditing({ ...editing, body: e.target.value })} placeholder={'Dear {name},\n\n…'} className={fieldClass} style={fieldStyle} />
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => run(() => saveTemplate(editing), () => setEditing(null))}
                disabled={busy || !editing.title.trim() || !editing.body.trim()}
                className="px-4 py-2 rounded text-xs font-semibold text-white disabled:opacity-50"
                style={{ backgroundColor: '#1B3D2B' }}
              >
                {editing.id ? 'Save Changes' : 'Add Saved Reply'}
              </button>
              <button onClick={() => setEditing(null)} disabled={busy} className="px-4 py-2 rounded text-xs" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            {templates.length === 0 ? (
              <p className="text-sm py-4" style={{ color: '#746C64' }}>No saved replies yet.</p>
            ) : (
              <ul className="space-y-3 mb-5">
                {templates.map(template => (
                  <li key={template.id} className="rounded p-4" style={{ border: '1px solid #E0D8CE' }}>
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold" style={{ color: '#1B3D2B' }}>{template.title}</p>
                      {confirmDelete === template.id ? (
                        <span className="flex items-center gap-2 text-xs">
                          Delete?
                          <button onClick={() => run(() => deleteTemplate(template.id), () => setConfirmDelete(null))} disabled={busy} className="px-3 py-1 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
                          <button onClick={() => setConfirmDelete(null)} className="px-3 py-1 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
                        </span>
                      ) : (
                        <span className="flex gap-3 text-xs">
                          <button onClick={() => setEditing(template)} className="underline" style={{ color: '#1B3D2B' }}>Edit</button>
                          <button onClick={() => setConfirmDelete(template.id)} className="underline" style={{ color: '#991B1B' }}>Delete…</button>
                        </span>
                      )}
                    </div>
                    <p className="text-xs whitespace-pre-line line-clamp-3" style={{ color: '#746C64' }}>{template.body}</p>
                  </li>
                ))}
              </ul>
            )}
            <button onClick={() => setEditing({ title: '', body: '' })} className="px-4 py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
              + New Saved Reply
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}
