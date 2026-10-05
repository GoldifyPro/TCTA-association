import { useState } from 'react'
import { ApiError } from '../../api/client'
import { deleteEvent, saveEvent } from '../../api/events'
import type { EventChanges, EventItem, EventType, NewsStatus } from '../../api/types'
import FilePicker from '../../components/FilePicker'
import { EVENT_TYPE_LABELS } from '../../lib/format'

const fieldClass = 'w-full px-3 py-2 rounded border text-sm bg-white'
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }
const TYPES = Object.keys(EVENT_TYPE_LABELS) as EventType[]

const formOf = (event: EventItem | null): EventChanges => {
  if (!event) {
    return { title: '', type: 'MEMBER_MEETING', location: '', startDate: '', endDate: null, dateConfirmed: true, description: '', booth: '', contact: '', registrationOpen: false, status: 'DRAFT' }
  }
  const { id: _id, imageUrl: _image, ...fields } = event
  return fields
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? 'md:col-span-2' : ''}`}>
      <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{label}</span>
      {children}
    </label>
  )
}

/** Adds (`event` null) or edits an event, exhibitions included, and puts it on the website or takes it off. */
export default function EventModal({ event, onSaved, onClose }: { event: EventItem | null; onSaved: () => void; onClose: () => void }) {
  const [form, setForm] = useState<EventChanges>(() => formOf(event))
  const [image, setImage] = useState<File[]>([])
  const [removeImage, setRemoveImage] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const set = <K extends keyof EventChanges>(key: K, value: EventChanges[K]) => setForm({ ...form, [key]: value })
  const complete = form.title.trim() !== '' && form.location.trim() !== '' && form.startDate !== ''
  const changed = JSON.stringify(form) !== JSON.stringify(formOf(event)) || image.length > 0 || removeImage

  const run = async (action: () => Promise<unknown>) => {
    setSaving(true)
    setError('')
    try {
      await action()
      onSaved()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
      setSaving(false)
    }
  }
  const save = (status: NewsStatus) => run(() => saveEvent(event?.id ?? null, { ...form, status }, { image: image[0] ?? null, removeImage }))

  const title = event ? 'Edit Event' : 'Add Event'
  const published = event?.status === 'PUBLISHED'
  const exhibition = form.type === 'EXHIBITION'
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div role="dialog" aria-label={title} className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <h2 className="text-xl font-bold mb-1" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{title}</h2>
          <p className="text-xs mb-6" style={{ color: '#746C64' }}>
            {published ? 'On the website now.' : 'Not on the website yet. Publish it when it is ready.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Title (required)" wide>
              <input value={form.title} onChange={e => set('title', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Type">
              <select value={form.type} onChange={e => set('type', e.target.value as EventType)} className={fieldClass} style={fieldStyle}>
                {TYPES.map(t => <option key={t} value={t}>{EVENT_TYPE_LABELS[t]}</option>)}
              </select>
            </Field>
            <Field label="Location (required)">
              <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Mtwara, Tanzania" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Start date (required)">
              <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="End date (for events over several days)">
              <input type="date" value={form.endDate ?? ''} min={form.startDate} onChange={e => set('endDate', e.target.value || null)} className={fieldClass} style={fieldStyle} />
            </Field>
            <label className="flex items-start gap-2 text-sm md:col-span-2" style={{ color: '#3D3830' }}>
              <input type="checkbox" checked={!form.dateConfirmed} onChange={e => set('dateConfirmed', !e.target.checked)} className="mt-1" />
              <span>
                Date to be confirmed
                <span className="block text-xs" style={{ color: '#746C64' }}>Only the month is shown until you untick this.</span>
              </span>
            </label>
            <Field label="Description" wide>
              <textarea rows={4} value={form.description} onChange={e => set('description', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label={exhibition ? 'TCTA booth or stand' : 'Booth or stand (optional)'}>
              <input value={form.booth} onChange={e => set('booth', e.target.value)} placeholder="e.g. Hall B, stand 12" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Contact or how to register">
              <input value={form.contact} onChange={e => set('contact', e.target.value)} placeholder="e.g. TCTA Secretariat, info@tcta.or.tz" className={fieldClass} style={fieldStyle} />
            </Field>
            <label className="flex items-center gap-2 text-sm md:col-span-2" style={{ color: '#3D3830' }}>
              <input type="checkbox" checked={form.registrationOpen} onChange={e => set('registrationOpen', e.target.checked)} />
              Registration open
            </label>
            <div className="md:col-span-2">
              <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Picture (JPEG or PNG)</span>
              {event?.imageUrl && !removeImage && image.length === 0 && (
                <p className="text-xs mb-2" style={{ color: '#3D3830' }}>
                  A picture is attached.{' '}
                  <button type="button" onClick={() => setRemoveImage(true)} className="underline" style={{ color: '#991B1B' }}>Remove</button>
                </p>
              )}
              <FilePicker files={image} onChange={files => setImage(files.slice(-1))}>
                <span className="block text-center text-xs py-3 rounded-lg" style={{ border: '1px dashed #C49228', color: '#1B3D2B' }}>
                  {event?.imageUrl && !removeImage ? 'Replace picture' : 'Choose picture'}
                </span>
              </FilePicker>
            </div>
          </div>

          {error && (
            <div role="alert" className="mt-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
          )}
        </div>
        <div className="p-6 flex flex-wrap items-center justify-between gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <div>
            {event &&
              (confirmingDelete ? (
                <span className="flex items-center gap-2 text-xs">
                  Delete this event?
                  <button onClick={() => run(() => deleteEvent(event.id))} disabled={saving} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
                  <button onClick={() => setConfirmingDelete(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
                </span>
              ) : (
                <button onClick={() => setConfirmingDelete(true)} className="text-xs underline" style={{ color: '#991B1B' }}>Delete event…</button>
              ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
            {published ? (
              <>
                <button onClick={() => save('DRAFT')} disabled={saving || !complete} className="px-5 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #1B3D2B', color: '#1B3D2B' }}>
                  Unpublish
                </button>
                <button onClick={() => save('PUBLISHED')} disabled={saving || !complete || !changed} className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: saving || !complete || !changed ? 0.5 : 1 }}>
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </>
            ) : (
              <>
                <button onClick={() => save('DRAFT')} disabled={saving || !complete || !changed} className="px-5 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #1B3D2B', color: '#1B3D2B', opacity: saving || !complete || !changed ? 0.5 : 1 }}>
                  Save Draft
                </button>
                <button onClick={() => save('PUBLISHED')} disabled={saving || !complete} className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: saving || !complete ? 0.5 : 1 }}>
                  {saving ? 'Saving…' : 'Publish'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
