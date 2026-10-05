import { useState } from 'react'
import { ApiError } from '../../api/client'
import type { CooperativeUnion, UnionChanges } from '../../api/types'
import { createUnion, updateUnion } from '../../api/unions'

const fieldClass = 'w-full px-3 py-2 rounded border text-sm bg-white'
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }

const EMPTY: UnionChanges = {
  name: '',
  fullName: '',
  region: '',
  location: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  website: '',
  memberCount: null,
  description: '',
  isActive: true,
}

const formOf = ({ id: _id, ...fields }: CooperativeUnion): UnionChanges => fields

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? 'md:col-span-2' : ''}`}>
      <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{label}</span>
      {children}
    </label>
  )
}

/** Adds a union (`union` null) or edits one, including hiding it from members. */
export default function UnionModal({
  union,
  onSaved,
  onClose,
}: {
  union: CooperativeUnion | null
  onSaved: (union: CooperativeUnion) => void
  onClose: () => void
}) {
  const [form, setForm] = useState<UnionChanges>(union ? formOf(union) : EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = <K extends keyof UnionChanges>(key: K, value: UnionChanges[K]) => setForm({ ...form, [key]: value })
  const changed = JSON.stringify(form) !== JSON.stringify(union ? formOf(union) : EMPTY)
  const canSave = changed && form.name.trim() !== '' && form.location.trim() !== ''

  const save = async () => {
    if (!canSave || saving) return
    setSaving(true)
    setError('')
    try {
      onSaved(union ? await updateUnion(union.id, form) : await createUnion(form))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
      setSaving(false)
    }
  }

  const title = union ? `${union.name} LTD` : 'Add Union'
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div role="dialog" aria-label={title} className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <h2 className="text-xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{title}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Field label="Short name (required)">
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. TANECU" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Full name">
              <input value={form.fullName} onChange={e => set('fullName', e.target.value)} placeholder="e.g. Tandahimba and Newala Cooperative Union" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Region">
              <input value={form.region} onChange={e => set('region', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Location / districts (required)">
              <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Tandahimba, Newala" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Member AMCOS">
              <input
                inputMode="numeric"
                value={form.memberCount ?? ''}
                onChange={e => {
                  const digits = e.target.value.replace(/[^\d]/g, '')
                  set('memberCount', digits === '' ? null : Number(digits))
                }}
                placeholder="Leave blank if unknown"
                className={fieldClass}
                style={fieldStyle}
              />
            </Field>
            <Field label="Contact person">
              <input value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Phone">
              <input type="tel" value={form.contactPhone} onChange={e => set('contactPhone', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Email">
              <input type="email" value={form.contactEmail} onChange={e => set('contactEmail', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Website">
              <input type="url" value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://…" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Description (what it is and what it does — shown to members)" wide>
              <textarea rows={4} value={form.description} onChange={e => set('description', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
          </div>

          <label className="flex items-start gap-2 text-sm" style={{ color: '#3D3830' }}>
            <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} className="mt-1" />
            <span>
              Visible to members
              <span className="block text-xs" style={{ color: '#746C64' }}>Untick to hide this union without deleting it.</span>
            </span>
          </label>

          {error && (
            <div role="alert" className="mt-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
          )}
        </div>
        <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            Cancel
          </button>
          <button
            onClick={save}
            disabled={!canSave || saving}
            className="px-5 py-2.5 rounded text-white text-sm font-semibold"
            style={{ backgroundColor: '#1B3D2B', opacity: !canSave || saving ? 0.5 : 1, cursor: canSave ? 'pointer' : 'not-allowed' }}
          >
            {saving ? 'Saving…' : union ? 'Save' : 'Add Union'}
          </button>
        </div>
      </div>
    </div>
  )
}
