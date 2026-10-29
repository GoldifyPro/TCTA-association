import { useState } from 'react'
import { ApiError } from '../../api/client'
import { deleteTeamMember, saveTeamMember } from '../../api/team'
import type { SignsAs, TeamGroup, TeamMember, TeamMemberChanges } from '../../api/types'
import Field from '../../components/Field'
import FilePicker from '../../components/FilePicker'
import Modal from '../../components/Modal'
import { fieldClass, fieldStyle } from '../../lib/form'

const formOf = (member: TeamMember | null, group: TeamGroup, nextOrder: number): TeamMemberChanges => {
  if (!member) return { name: '', role: '', group, bio: '', order: nextOrder, isVisible: true, signsAs: '' }
  const { id: _id, photoUrl: _photo, ...fields } = member
  return fields
}

/** Adds (`member` null) or edits someone on the public Team page; one person can sign certificates. */
export default function TeamMemberModal({
  member,
  group,
  nextOrder,
  signers,
  onSaved,
  onClose,
}: {
  member: TeamMember | null
  /** Where a new person goes. */
  group: TeamGroup
  nextOrder: number
  /** Who signs certificates now, to say who a title would move from. */
  signers: Partial<Record<Exclude<SignsAs, ''>, string>>
  onSaved: () => void
  onClose: () => void
}) {
  const [form, setForm] = useState<TeamMemberChanges>(() => formOf(member, group, nextOrder))
  const [photo, setPhoto] = useState<File[]>([])
  const [removePhoto, setRemovePhoto] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = <K extends keyof TeamMemberChanges>(key: K, value: TeamMemberChanges[K]) => setForm({ ...form, [key]: value })
  const changed = JSON.stringify(form) !== JSON.stringify(formOf(member, group, nextOrder)) || photo.length > 0 || removePhoto
  const complete = form.role.trim() !== ''
  const movesFrom = form.signsAs && form.signsAs !== member?.signsAs ? signers[form.signsAs] : undefined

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

  const title = member ? `Edit ${member.name || member.role}` : 'Add Person'
  return (
    <Modal label={title} onClose={onClose}>
      <div className="p-8">
        <h2 className="text-xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Name (empty while the post is vacant)">
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Amina Said" className={fieldClass} style={fieldStyle} />
          </Field>
          <Field label="Role (required)">
            <input value={form.role} onChange={e => set('role', e.target.value)} placeholder="e.g. Chairperson" className={fieldClass} style={fieldStyle} />
          </Field>
          <Field label="Section of the page">
            <select value={form.group} onChange={e => set('group', e.target.value as TeamGroup)} className={fieldClass} style={fieldStyle}>
              <option value="LEADERSHIP">Leadership Council</option>
              <option value="SECRETARIAT">Secretariat</option>
            </select>
          </Field>
          <Field label="Position (1 = first)">
            <input type="number" min={0} value={form.order} onChange={e => set('order', Math.max(0, Number(e.target.value) || 0))} className={fieldClass} style={fieldStyle} />
          </Field>
          <Field label="Short description" wide>
            <textarea rows={4} value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="What this person does for TCTA, in two or three sentences." className={fieldClass} style={fieldStyle} />
          </Field>
          <Field label="Signs certificates as">
            <select value={form.signsAs} onChange={e => set('signsAs', e.target.value as SignsAs)} className={fieldClass} style={fieldStyle}>
              <option value="">Doesn't sign certificates</option>
              <option value="CHAIRPERSON">Chairperson</option>
              <option value="SECRETARY">Secretary</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm self-end pb-3" style={{ color: '#3D3830' }}>
            <input type="checkbox" checked={form.isVisible} onChange={e => set('isVisible', e.target.checked)} />
            Show on the Team page
          </label>
          {movesFrom !== undefined && (
            <p className="text-xs md:col-span-2" style={{ color: '#7A5C10' }}>
              {movesFrom ? `${movesFrom} will no longer sign` : 'The current signer will be replaced'} as {form.signsAs === 'CHAIRPERSON' ? 'Chairperson' : 'Secretary'}: only one person signs as each.
            </p>
          )}
          <div className="md:col-span-2">
            <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Photo (JPEG or PNG, a square head-and-shoulders photo works best)</span>
            {member?.photoUrl && !removePhoto && photo.length === 0 && (
              <p className="text-xs mb-2" style={{ color: '#3D3830' }}>
                A photo is attached.{' '}
                <button type="button" onClick={() => setRemovePhoto(true)} className="underline" style={{ color: '#991B1B' }}>Remove</button>
              </p>
            )}
            <FilePicker files={photo} onChange={files => setPhoto(files.slice(-1))}>
              <span className="block text-center text-xs py-3 rounded-lg" style={{ border: '1px dashed #C49228', color: '#1B3D2B' }}>
                {member?.photoUrl && !removePhoto ? 'Replace photo' : 'Choose photo'}
              </span>
            </FilePicker>
          </div>
        </div>
        {error && <div role="alert" className="mt-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>}
      </div>
      <div className="p-6 flex flex-wrap items-center justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
        {member && (
          <span className="mr-auto">
            {confirmingDelete ? (
              <span className="flex items-center gap-2 text-sm">
                Remove from the Team page?
                <button onClick={() => run(() => deleteTeamMember(member.id))} disabled={saving} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Remove</button>
                <button onClick={() => setConfirmingDelete(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
              </span>
            ) : (
              <button onClick={() => setConfirmingDelete(true)} className="px-4 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #991B1B', color: '#991B1B' }}>Remove…</button>
            )}
          </span>
        )}
        <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
        <button
          onClick={() => run(() => saveTeamMember(member?.id ?? null, form, { image: photo[0] ?? null, remove: removePhoto }))}
          disabled={saving || !complete || !changed}
          className="px-5 py-2.5 rounded text-white text-sm font-semibold"
          style={{ backgroundColor: '#1B3D2B', opacity: saving || !complete || !changed ? 0.5 : 1 }}
        >
          {saving ? 'Saving…' : member ? 'Save' : 'Add Person'}
        </button>
      </div>
    </Modal>
  )
}
