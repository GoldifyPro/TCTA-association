import { useEffect, useState } from 'react'
import { ApiError } from '../../api/client'
import { getSiteSettings, updateSiteSettings } from '../../api/site'
import type { SiteSettings } from '../../api/types'
import Field from '../../components/Field'
import { fieldClass, fieldStyle } from '../../lib/form'

/** TCTA's name and contact details, as shown in the website's footer and WhatsApp button. */
export default function SiteSettingsCard() {
  const [saved, setSaved] = useState<SiteSettings | null>(null)
  const [form, setForm] = useState<SiteSettings | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getSiteSettings(controller.signal).then(setSaved, (err: unknown) => {
      if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Could not load the contact details.')
    })
    return () => controller.abort()
  }, [])

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => form && setForm({ ...form, [key]: value })

  const save = async () => {
    if (!form || saving) return
    setSaving(true)
    setError('')
    try {
      setSaved(await updateSiteSettings(form))
      setForm(null)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const rows: [string, string][] = saved
    ? [
        ['Organization Name', saved.organizationName],
        ['Contact Email', saved.contactEmail],
        ['Phone Number', saved.phone || 'Not set'],
        ['WhatsApp Button', saved.whatsapp || 'Hidden'],
        ['Postal Address', saved.address || 'Not set'],
        ['Certificates: Chairperson', saved.chairpersonName || 'Not set'],
        ['Certificates: Secretary', saved.secretaryName || 'Not set'],
      ]
    : []

  return (
    <div className="rounded-xl p-8 bg-white" style={{ border: '1px solid #E0D8CE' }}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h3 className="text-lg font-bold" style={{ color: '#1B3D2B' }}>General Settings</h3>
        {saved && !form && (
          <button onClick={() => setForm(saved)} className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
            Edit
          </button>
        )}
      </div>
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
      )}
      {!saved ? (
        !error && <p className="text-sm" style={{ color: '#746C64' }}>Loading…</p>
      ) : form ? (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Field label="Organization name">
              <input value={form.organizationName} onChange={e => set('organizationName', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Contact email">
              <input type="email" value={form.contactEmail} onChange={e => set('contactEmail', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Phone number">
              <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+255 ..." className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="WhatsApp number (empty hides the button)">
              <input type="tel" value={form.whatsapp} onChange={e => set('whatsapp', e.target.value)} placeholder="+255 754 000 000" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Postal address (one line per line)" wide>
              <textarea rows={3} value={form.address} onChange={e => set('address', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Chairperson's name (on certificates)">
              <input value={form.chairpersonName} onChange={e => set('chairpersonName', e.target.value)} placeholder="e.g. Amina Said" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Secretary's name (on certificates)">
              <input value={form.secretaryName} onChange={e => set('secretaryName', e.target.value)} placeholder="e.g. Juma Mohamed" className={fieldClass} style={fieldStyle} />
            </Field>
          </div>
          <p className="text-xs mb-4" style={{ color: '#746C64' }}>The contact details show in the footer of every page; the two names print under the signature lines of members’ certificates.</p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setForm(null)} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
            <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-4">
              <span style={{ color: '#746C64' }}>{label}</span>
              <span className="text-right whitespace-pre-line" style={{ color: '#1A1714' }}>{value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
