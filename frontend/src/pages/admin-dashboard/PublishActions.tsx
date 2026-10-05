import { useState } from 'react'
import type { NewsStatus } from '../../api/types'

/**
 * The bottom bar of the website-content forms (news posts, events, market bulletins): delete with a
 * confirmation on the left; Cancel plus Save Draft / Publish, or Unpublish / Save once it's published.
 */
export default function PublishActions({
  noun,
  isNew,
  published,
  complete,
  changed,
  saving,
  onSave,
  onDelete,
  onCancel,
}: {
  /** "post", "event", "bulletin": used in "Delete post…". */
  noun: string
  isNew: boolean
  published: boolean
  /** Every required field is filled in. */
  complete: boolean
  changed: boolean
  saving: boolean
  onSave: (status: NewsStatus) => void
  onDelete: () => void
  onCancel: () => void
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const cannotSave = saving || !complete || !changed
  const cannotPublish = saving || !complete
  return (
    <div className="p-6 flex flex-wrap items-center justify-between gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
      <div>
        {!isNew &&
          (confirmingDelete ? (
            <span className="flex items-center gap-2 text-xs">
              Delete this {noun}?
              <button onClick={onDelete} disabled={saving} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
              <button onClick={() => setConfirmingDelete(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
            </span>
          ) : (
            <button onClick={() => setConfirmingDelete(true)} className="text-xs underline" style={{ color: '#991B1B' }}>Delete {noun}…</button>
          ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <button onClick={onCancel} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
        {published ? (
          <>
            <button onClick={() => onSave('DRAFT')} disabled={cannotPublish} className="px-5 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #1B3D2B', color: '#1B3D2B' }}>
              Unpublish
            </button>
            <button onClick={() => onSave('PUBLISHED')} disabled={cannotSave} className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: cannotSave ? 0.5 : 1 }}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </>
        ) : (
          <>
            <button onClick={() => onSave('DRAFT')} disabled={cannotSave} className="px-5 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #1B3D2B', color: '#1B3D2B', opacity: cannotSave ? 0.5 : 1 }}>
              Save Draft
            </button>
            <button onClick={() => onSave('PUBLISHED')} disabled={cannotPublish} className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: cannotPublish ? 0.5 : 1 }}>
              {saving ? 'Saving…' : 'Publish'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
