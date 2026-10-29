import { useState } from 'react'
import { addTimetable, deleteTimetable, getTimetableFile } from '../api/auctions'
import FilePreviewModal from './FilePreviewModal'
import { ApiError } from '../api/client'
import { RESOURCES } from '../api/resources'
import type { AuctionTimetable } from '../api/types'
import { useResource } from '../api/useResource'
import { seasonOf, todayISO } from '../lib/format'
import FilePicker from './FilePicker'
import { fieldClass, fieldStyle } from '../lib/form'

const message = (err: unknown, fallback: string) => (err instanceof ApiError ? err.message : fallback)

function AddTimetableForm({ onAdded, onCancel }: { onAdded: () => void; onCancel: () => void }) {
  const unions = useResource(RESOURCES.unions)
  const [title, setTitle] = useState('')
  const [union, setUnion] = useState('')
  const [season, setSeason] = useState(() => seasonOf(todayISO()))
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const canSave = title.trim() !== '' && season.trim() !== '' && files.length > 0

  const save = async () => {
    if (!canSave || saving) return
    setSaving(true)
    setError('')
    try {
      await addTimetable({ title: title.trim(), union: union ? Number(union) : null, season: season.trim(), file: files[0] })
      onAdded()
    } catch (err) {
      setError(message(err, 'Could not add the timetable. Please try again.'))
      setSaving(false)
    }
  }

  return (
    <div className="rounded-lg p-4 mb-4" style={{ backgroundColor: '#F7F5F0' }}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <label className="block">
          <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Title</span>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. TANECU auction timetable" className={fieldClass} style={fieldStyle} />
        </label>
        <label className="block">
          <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Union</span>
          <select value={union} onChange={e => setUnion(e.target.value)} className={fieldClass} style={fieldStyle}>
            <option value="">All unions / TMX</option>
            {unions.status === 'success' && unions.data.map(u => <option key={u.id} value={u.id}>{u.name} LTD</option>)}
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Season</span>
          <input value={season} onChange={e => setSeason(e.target.value)} placeholder="2025/26" className={fieldClass} style={fieldStyle} />
        </label>
      </div>
      <FilePicker files={files} onChange={picked => setFiles(picked.slice(-1))}>
        <span className="block text-center text-xs py-3 rounded-lg bg-white" style={{ border: '1px dashed #C49228', color: '#1B3D2B' }}>
          {files.length ? 'Choose a different file' : 'Choose the timetable (PDF or image)'}
        </span>
      </FilePicker>
      {error && <p role="alert" className="text-xs mt-2" style={{ color: '#991B1B' }}>{error}</p>}
      <div className="flex justify-end gap-2 mt-3">
        <button onClick={onCancel} className="px-4 py-2 rounded text-xs" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
        <button
          onClick={save}
          disabled={!canSave || saving}
          className="px-4 py-2 rounded text-xs font-semibold text-white"
          style={{ backgroundColor: '#1B3D2B', opacity: !canSave || saving ? 0.5 : 1 }}
        >
          {saving ? 'Adding…' : 'Attach Document'}
        </button>
      </div>
    </div>
  )
}

/**
 * The original timetable documents (as the unions or TMX sent them), above Upcoming Auctions.
 * Members open them; admins also add and remove them. Hidden from members while there are none.
 */
export default function AuctionTimetables({ admin = false }: { admin?: boolean }) {
  const state = useResource(RESOURCES.auctionTimetables)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  const [viewing, setViewing] = useState<number | null>(null)
  const items: AuctionTimetable[] = state.status === 'success' ? state.data : []
  if (!admin && items.length === 0) return null

  const remove = (timetable: AuctionTimetable) => {
    setError('')
    deleteTimetable(timetable.id).then(state.reload, (err: unknown) => setError(message(err, 'Could not remove the timetable.')))
  }

  return (
    <div className="rounded-lg p-5 mb-6 bg-white" style={{ border: '1px solid #E5E0D8' }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Timetables</h3>
        {admin && !adding && (
          <button onClick={() => setAdding(true)} className="text-xs px-3 py-1.5 rounded font-semibold" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
            + Attach Document
          </button>
        )}
      </div>
      {adding && (
        <AddTimetableForm
          onAdded={() => {
            setAdding(false)
            state.reload()
          }}
          onCancel={() => setAdding(false)}
        />
      )}
      {state.status === 'loading' && <p className="text-xs" style={{ color: '#746C64' }}>Loading…</p>}
      {state.status === 'error' && <p className="text-xs" style={{ color: '#991B1B' }}>{state.error.message}</p>}
      {state.status === 'success' && items.length === 0 && (
        <p className="text-xs" style={{ color: '#746C64' }}>No timetables yet. Add the documents the unions or TMX send, for members to open.</p>
      )}
      {items.length > 0 && (
        <ul className="divide-y" style={{ borderColor: '#F0EBE3' }}>
          {items.map(timetable => (
            <li key={timetable.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span style={{ color: '#1A1714' }}>
                <span aria-hidden="true">📄 </span>
                <span>{timetable.title}</span>
                <span className="text-xs ml-2" style={{ color: '#746C64' }}>
                  {[timetable.unionName && `${timetable.unionName} LTD`, timetable.season].filter(Boolean).join(' · ')}
                </span>
              </span>
              <span className="flex gap-2">
                <button onClick={() => setViewing(timetable.id)} className="text-xs px-3 py-1 rounded font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                  View
                </button>
                {admin && (
                  <button onClick={() => remove(timetable)} aria-label={`Remove ${timetable.title}`} className="text-xs px-3 py-1 rounded" style={{ border: '1px solid #E0D8CE', color: '#991B1B' }}>
                    Remove
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="text-xs mt-2" style={{ color: '#991B1B' }}>{error}</p>}
      {viewing !== null && (
        <FilePreviewModal
          files={items.map(timetable => ({
            key: String(timetable.id),
            label: timetable.title,
            detail: [timetable.unionName && `${timetable.unionName} LTD`, timetable.season, timetable.fileName].filter(Boolean).join(' · '),
            downloadName: timetable.fileName || timetable.title,
            load: () => getTimetableFile(timetable),
          }))}
          startKey={String(viewing)}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  )
}
