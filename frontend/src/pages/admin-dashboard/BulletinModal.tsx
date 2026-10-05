import { useState } from 'react'
import { deleteBulletin, getBulletinDraft, openBulletinPdfAsAdmin, saveBulletin } from '../../api/bulletins'
import { ApiError } from '../../api/client'
import type { BulletinChanges, MarketBulletin, NewsStatus } from '../../api/types'
import FilePicker from '../../components/FilePicker'
import { todayISO } from '../../lib/format'

const fieldClass = 'w-full px-3 py-2 rounded border text-sm bg-white'
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }

const formOf = (bulletin: MarketBulletin | null): BulletinChanges => {
  if (!bulletin) return { issueNumber: '', title: '', period: '', summary: '', content: '', status: 'DRAFT', publishedOn: todayISO() }
  const { id: _id, pdfUrl: _url, pdfName: _name, ...fields } = bulletin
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

/**
 * Writes a market bulletin (`bulletin` null for a new one): details, the PDF, and whether it's on the
 * website. "Draft from auction data" fills the text from the auction results entered so far.
 */
export default function BulletinModal({ bulletin, onSaved, onClose }: { bulletin: MarketBulletin | null; onSaved: () => void; onClose: () => void }) {
  const [form, setForm] = useState<BulletinChanges>(() => formOf(bulletin))
  const [pdf, setPdf] = useState<File[]>([])
  const [removePdf, setRemovePdf] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const set = <K extends keyof BulletinChanges>(key: K, value: BulletinChanges[K]) => setForm({ ...form, [key]: value })
  const complete = form.title.trim() !== '' && form.period.trim() !== '' && form.summary.trim() !== ''
  const changed = JSON.stringify(form) !== JSON.stringify(formOf(bulletin)) || pdf.length > 0 || removePdf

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
  const save = (status: NewsStatus) => run(() => saveBulletin(bulletin?.id ?? null, { ...form, status }, { pdf: pdf[0] ?? null, removePdf }))

  const draft = async () => {
    setError('')
    try {
      const filled = await getBulletinDraft()
      setForm({ ...form, ...filled })
      setNotice('Filled from the auction results. Check the text and add anything TCTA wants to say before publishing.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not prepare a draft. Please try again.')
    }
  }

  const title = bulletin ? 'Edit Bulletin' : 'New Bulletin'
  const published = bulletin?.status === 'PUBLISHED'
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div role="dialog" aria-label={title} className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold mb-1" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{title}</h2>
              <p className="text-xs" style={{ color: '#746C64' }}>
                {published ? 'On the website now.' : 'Not on the website yet. Publish it when it is ready.'}
              </p>
            </div>
            <button type="button" onClick={draft} className="px-4 py-2 rounded text-xs font-semibold" style={{ border: '1px solid #C49228', color: '#1B3D2B' }}>
              Draft from auction data
            </button>
          </div>
          {notice && (
            <p role="status" className="text-xs mb-4 p-3 rounded" style={{ backgroundColor: '#F7F5F0', borderLeft: '3px solid #C49228', color: '#3D3830' }}>{notice}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Issue number">
              <input value={form.issueNumber} onChange={e => set('issueNumber', e.target.value)} placeholder="e.g. 12" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Period covered (required)">
              <input value={form.period} onChange={e => set('period', e.target.value)} placeholder="e.g. September 2026" className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Title (required)" wide>
              <input value={form.title} onChange={e => set('title', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Summary for the bulletin list (required)" wide>
              <textarea rows={3} value={form.summary} onChange={e => set('summary', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Bulletin text (optional if the PDF has everything)" wide>
              <textarea rows={8} value={form.content} onChange={e => set('content', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Date shown">
              <input type="date" value={form.publishedOn} onChange={e => set('publishedOn', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <div>
              <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>The bulletin (PDF)</span>
              {bulletin?.pdfName && !removePdf && pdf.length === 0 && (
                <p className="text-xs mb-2" style={{ color: '#3D3830' }}>
                  {bulletin.pdfName}{' '}
                  <button type="button" onClick={() => openBulletinPdfAsAdmin(bulletin).catch(() => setError('Could not open the PDF.'))} className="underline font-semibold" style={{ color: '#1B3D2B' }}>View</button>{' '}
                  <button type="button" onClick={() => setRemovePdf(true)} className="underline" style={{ color: '#991B1B' }}>Remove</button>
                </p>
              )}
              <FilePicker files={pdf} onChange={files => setPdf(files.slice(-1))}>
                <span className="block text-center text-xs py-3 rounded-lg" style={{ border: '1px dashed #C49228', color: '#1B3D2B' }}>
                  {bulletin?.pdfName && !removePdf ? 'Replace PDF' : 'Choose PDF'}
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
            {bulletin &&
              (confirmingDelete ? (
                <span className="flex items-center gap-2 text-xs">
                  Delete this bulletin?
                  <button onClick={() => run(() => deleteBulletin(bulletin.id))} disabled={saving} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
                  <button onClick={() => setConfirmingDelete(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
                </span>
              ) : (
                <button onClick={() => setConfirmingDelete(true)} className="text-xs underline" style={{ color: '#991B1B' }}>Delete bulletin…</button>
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
