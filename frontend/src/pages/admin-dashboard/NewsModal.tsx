import { useState } from 'react'
import { ApiError } from '../../api/client'
import { deleteNewsPost, saveNewsPost } from '../../api/news'
import type { NewsCategory, NewsChanges, NewsPost, NewsStatus } from '../../api/types'
import FilePicker from '../../components/FilePicker'
import { NEWS_CATEGORY_LABELS, todayISO } from '../../lib/format'

const fieldClass = 'w-full px-3 py-2 rounded border text-sm bg-white'
const fieldStyle = { borderColor: '#E0D8CE', color: '#1A1714' }
const CATEGORIES = Object.keys(NEWS_CATEGORY_LABELS) as NewsCategory[]

const formOf = (post: NewsPost | null): NewsChanges =>
  post
    ? { title: post.title, category: post.category, summary: post.summary, body: post.body, status: post.status, publishedOn: post.publishedOn }
    : { title: '', category: 'TCTA_NEWS', summary: '', body: '', status: 'DRAFT', publishedOn: todayISO() }

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? 'md:col-span-2' : ''}`}>
      <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{label}</span>
      {children}
    </label>
  )
}

/** Writes a News & Updates post (`post` null for a new one): text, picture, PDF, and whether it's on the website. */
export default function NewsModal({ post, onSaved, onClose }: { post: NewsPost | null; onSaved: () => void; onClose: () => void }) {
  const [form, setForm] = useState<NewsChanges>(() => formOf(post))
  const [image, setImage] = useState<File[]>([])
  const [attachment, setAttachment] = useState<File[]>([])
  const [removeImage, setRemoveImage] = useState(false)
  const [removeAttachment, setRemoveAttachment] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const set = <K extends keyof NewsChanges>(key: K, value: NewsChanges[K]) => setForm({ ...form, [key]: value })
  const changed =
    JSON.stringify(form) !== JSON.stringify(formOf(post)) || image.length > 0 || attachment.length > 0 || removeImage || removeAttachment
  const canSave = changed && form.title.trim() !== '' && form.summary.trim() !== '' && form.publishedOn !== ''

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
  const save = (status: NewsStatus) =>
    run(() =>
      saveNewsPost(post?.id ?? null, { ...form, status }, { image: image[0] ?? null, attachment: attachment[0] ?? null, removeImage, removeAttachment }),
    )

  const title = post ? 'Edit Post' : 'New Post'
  const published = post?.status === 'PUBLISHED'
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
            <Field label="Category">
              <select value={form.category} onChange={e => set('category', e.target.value as NewsCategory)} className={fieldClass} style={fieldStyle}>
                {CATEGORIES.map(c => <option key={c} value={c}>{NEWS_CATEGORY_LABELS[c]}</option>)}
              </select>
            </Field>
            <Field label="Date shown">
              <input type="date" value={form.publishedOn} onChange={e => set('publishedOn', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Summary for the news card (required)" wide>
              <textarea rows={2} maxLength={500} value={form.summary} onChange={e => set('summary', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>
            <Field label="Full article (leave a blank line between paragraphs)" wide>
              <textarea rows={8} value={form.body} onChange={e => set('body', e.target.value)} className={fieldClass} style={fieldStyle} />
            </Field>

            <div>
              <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Picture (JPEG or PNG)</span>
              {post?.imageUrl && !removeImage && image.length === 0 && (
                <p className="text-xs mb-2" style={{ color: '#3D3830' }}>
                  A picture is attached.{' '}
                  <button type="button" onClick={() => setRemoveImage(true)} className="underline" style={{ color: '#991B1B' }}>Remove</button>
                </p>
              )}
              <FilePicker files={image} onChange={files => setImage(files.slice(-1))}>
                <span className="block text-center text-xs py-3 rounded-lg" style={{ border: '1px dashed #C49228', color: '#1B3D2B' }}>
                  {post?.imageUrl && !removeImage ? 'Replace picture' : 'Choose picture'}
                </span>
              </FilePicker>
            </div>
            <div>
              <span className="block text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Attachment (PDF, optional)</span>
              {post?.attachmentName && !removeAttachment && attachment.length === 0 && (
                <p className="text-xs mb-2" style={{ color: '#3D3830' }}>
                  {post.attachmentName}{' '}
                  <button type="button" onClick={() => setRemoveAttachment(true)} className="underline" style={{ color: '#991B1B' }}>Remove</button>
                </p>
              )}
              <FilePicker files={attachment} onChange={files => setAttachment(files.slice(-1))}>
                <span className="block text-center text-xs py-3 rounded-lg" style={{ border: '1px dashed #C49228', color: '#1B3D2B' }}>
                  {post?.attachmentName && !removeAttachment ? 'Replace attachment' : 'Choose attachment'}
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
            {post &&
              (confirmingDelete ? (
                <span className="flex items-center gap-2 text-xs">
                  Delete this post?
                  <button onClick={() => run(() => deleteNewsPost(post.id))} disabled={saving} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
                  <button onClick={() => setConfirmingDelete(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
                </span>
              ) : (
                <button onClick={() => setConfirmingDelete(true)} className="text-xs underline" style={{ color: '#991B1B' }}>Delete post…</button>
              ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
            {published ? (
              <>
                <button onClick={() => save('DRAFT')} disabled={saving || form.title.trim() === ''} className="px-5 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #1B3D2B', color: '#1B3D2B' }}>
                  Unpublish
                </button>
                <button onClick={() => save('PUBLISHED')} disabled={!canSave || saving} className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B', opacity: !canSave || saving ? 0.5 : 1 }}>
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </>
            ) : (
              <>
                <button onClick={() => save('DRAFT')} disabled={!canSave || saving} className="px-5 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #1B3D2B', color: '#1B3D2B', opacity: !canSave || saving ? 0.5 : 1 }}>
                  Save Draft
                </button>
                <button
                  onClick={() => save('PUBLISHED')}
                  disabled={saving || form.title.trim() === '' || form.summary.trim() === ''}
                  className="px-5 py-2.5 rounded text-white text-sm font-semibold"
                  style={{ backgroundColor: '#1B3D2B', opacity: saving || form.title.trim() === '' || form.summary.trim() === '' ? 0.5 : 1 }}
                >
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
