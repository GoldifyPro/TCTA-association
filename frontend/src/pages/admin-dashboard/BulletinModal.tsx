import { useState } from 'react'
import { deleteBulletin, getBulletinDraft, openBulletinPdfAsAdmin, saveBulletin } from '../../api/bulletins'
import { ApiError } from '../../api/client'
import type { BulletinChanges, MarketBulletin, NewsStatus } from '../../api/types'
import FilePicker from '../../components/FilePicker'
import { todayISO } from '../../lib/format'
import Modal from '../../components/Modal'
import Field from '../../components/Field'
import { fieldClass, fieldStyle } from '../../lib/form'
import PublishActions from './PublishActions'

const formOf = (bulletin: MarketBulletin | null): BulletinChanges => {
  if (!bulletin) return { issueNumber: '', title: '', period: '', summary: '', content: '', status: 'DRAFT', publishedOn: todayISO() }
  const { id: _id, pdfUrl: _url, pdfName: _name, ...fields } = bulletin
  return fields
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
    <Modal label={title} onClose={onClose}>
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
    <PublishActions
        noun="bulletin"
        isNew={!bulletin}
        published={published}
        complete={complete}
        changed={changed}
        saving={saving}
        onSave={save}
        onDelete={() => bulletin && run(() => deleteBulletin(bulletin.id))}
        onCancel={onClose}
      />
    </Modal>
  )
}
