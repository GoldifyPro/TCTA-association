import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { getMembersGroup, updateMembersGroup } from '../../api/site'
import Field from '../../components/Field'
import { fieldClass, fieldStyle } from '../../lib/form'

/** The members' WhatsApp group invite link, shown only to paid-up members (dashboard and welcome email). */
export default function MembersGroupCard() {
  const [saved, setSaved] = useState<string | null>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getMembersGroup(controller.signal).then(
      group => setSaved(group.membersGroupLink),
      (err: unknown) => {
        if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Could not load the group link.')
      },
    )
    return () => controller.abort()
  }, [])

  const save = async () => {
    if (draft === null || saving) return
    setSaving(true)
    setError('')
    try {
      setSaved((await updateMembersGroup({ membersGroupLink: draft })).membersGroupLink)
      setDraft(null)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl p-8 bg-white" style={{ border: '1px solid #E0D8CE' }}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h3 className="text-lg font-bold" style={{ color: '#1B3D2B' }}>Members WhatsApp Group</h3>
        {saved !== null && draft === null && (
          <button onClick={() => setDraft(saved)} className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
            Edit
          </button>
        )}
      </div>
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
      )}
      {saved === null ? (
        !error && <p className="text-sm" style={{ color: '#746C64' }}>Loading…</p>
      ) : draft !== null ? (
        <div>
          <Field label="Group invite link (empty hides the invitation)">
            <input
              type="url"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              placeholder="https://chat.whatsapp.com/..."
              className={fieldClass}
              style={fieldStyle}
            />
          </Field>
          <p className="text-xs mt-3 mb-6" style={{ color: '#746C64' }}>
            In WhatsApp open the group › Group info › Invite via link › Copy link. Turn on “Approve new participants” in the
            group settings so a shared link can't let others in. If the link leaks, reset it in WhatsApp and paste the new one here.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDraft(null)} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
            <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="flex items-start justify-between gap-4">
            <span style={{ color: '#746C64' }}>Invite Link</span>
            <span className="text-right break-all" style={{ color: '#1A1714' }}>{saved || 'Not set'}</span>
          </div>
          <p className="text-xs" style={{ color: '#746C64' }}>
            Paid-up members see a “Join Group” button on their dashboard, and new members get the link in their welcome
            email. Members whose membership has lapsed no longer see it; remove them from the group in WhatsApp.
          </p>
        </div>
      )}
    </div>
  )
}
