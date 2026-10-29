import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ApiError } from '../../../api/client'
import { fillTemplate, replyToMessage, saveTemplate, updateMessage } from '../../../api/contact'
import { REPLY_TEMPLATES } from '../../../api/resources'
import type { ContactMessage, ContactSubject, ReplyTemplate } from '../../../api/types'
import { useResource } from '../../../api/useResource'
import { useAuth } from '../../../auth/useAuth'
import { CheckIcon, ChevronLeftIcon } from '../../../components/Icons'
import { CONTACT_SUBJECT_LABELS, daysBetween, formatDateShort, formatDateTime, todayISO } from '../../../lib/format'
import SavedRepliesModal from '../SavedRepliesModal'

type Filter = 'NEW' | 'HANDLED' | 'DELETED' | 'ALL'
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'NEW', label: 'New' },
  { key: 'HANDLED', label: 'Handled' },
  { key: 'DELETED', label: 'Deleted' },
  { key: 'ALL', label: 'All' },
]
const EMPTY: Record<Filter, string> = {
  NEW: 'No new messages.',
  HANDLED: 'No handled messages.',
  DELETED: 'Nothing in Deleted.',
  ALL: 'No messages yet.',
}
/** Messages listed at first, and added by "Show more". */
const PAGE = 20

const GREY = '#6B635B'
const outline: CSSProperties = { border: '1px solid #C9BFB3', color: '#1B3D2B', backgroundColor: 'white' }
const field: CSSProperties = { border: '1px solid #E0D8CE', color: '#1A1714', backgroundColor: 'white' }

function inFilter(message: ContactMessage, filter: Filter): boolean {
  if (filter === 'DELETED') return message.deletedAt !== null
  if (message.deletedAt) return false
  return filter === 'ALL' || (filter === 'NEW' ? !message.handled : message.handled)
}

function matches(message: ContactMessage, search: string): boolean {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const text = [message.name, message.email, message.phone, message.message, message.note, ...message.replies.map(r => r.body)]
    .join(' ')
    .toLowerCase()
  return words.every(word => text.includes(word))
}

/** "17:07" today, "Yesterday", "24 Oct" this year, otherwise "24 Oct 2025". */
function listTime(at: string): string {
  const day = at.slice(0, 10)
  const ago = daysBetween(day, todayISO())
  if (ago === 0) return at.slice(11, 16)
  if (ago === 1) return 'Yesterday'
  const date = formatDateShort(day)
  return day.slice(0, 4) === todayISO().slice(0, 4) ? date.replace(/ \d{4}$/, '') : date
}

/** "0757697765" → "0757 697 765"; numbers in any other shape are left as typed. */
const spacedPhone = (phone: string) => (/^0\d{9}$/.test(phone) ? `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}` : phone)

function MessageRow({ message, open, onOpen }: { message: ContactMessage; open: boolean; onOpen: () => void }) {
  const fresh = !message.handled && !message.deletedAt
  return (
    <li>
      <button
        onClick={onOpen}
        aria-current={open ? 'true' : undefined}
        className="w-full text-left flex gap-2.5 px-4 py-3.5"
        style={{ borderBottom: '1px solid #EFEBE5', backgroundColor: open ? '#F3F7F4' : 'white', boxShadow: open ? 'inset 3px 0 0 #1B3D2B' : undefined }}
      >
        <span
          aria-label={fresh ? 'New' : undefined}
          className="w-2 h-2 mt-1.5 rounded-full shrink-0"
          style={{ backgroundColor: fresh ? '#1B3D2B' : 'transparent' }}
        />
        <span className="flex-1 min-w-0">
          <span className="flex justify-between gap-2">
            <span className={`text-sm truncate ${fresh ? 'font-bold' : 'font-medium'}`} style={{ color: fresh ? '#1A1714' : '#3D3830' }}>{message.name}</span>
            <span className="text-xs shrink-0" style={{ color: GREY }}>{listTime(message.receivedAt)}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs mt-0.5" style={{ color: fresh ? '#8A6410' : GREY }}>
            <span className={fresh ? 'font-semibold' : ''}>{CONTACT_SUBJECT_LABELS[message.subject]}</span>
            {message.deletedAt ? (
              <> · Deleted</>
            ) : message.handled && (
              <span className="flex items-center gap-0.5 font-semibold" style={{ color: '#1B6B3A' }}>
                · <CheckIcon size={12} />{message.replies.length > 0 ? 'Replied' : 'Handled'}
              </span>
            )}
          </span>
          <span className="block text-[13px] truncate mt-0.5" style={{ color: GREY }}>{message.message.split('\n')[0]}</span>
        </span>
      </button>
    </li>
  )
}

interface DetailProps {
  message: ContactMessage
  author: string
  draft: string
  onDraft: (text: string | undefined) => void
  onChanged: () => void
  onReplied: (message: ContactMessage) => void
  onBack: () => void
  templates: ReplyTemplate[]
  onTemplatesChanged: () => void
}

/** The open message: the conversation with the visitor, an internal note, and the reply box. */
function MessageDetail({ message, author, draft, onDraft, onChanged, onReplied, onBack, templates, onTemplatesChanged }: DetailProps) {
  const [note, setNote] = useState(message.note)
  const [noteOpen, setNoteOpen] = useState(!!message.note)
  const [noteStatus, setNoteStatus] = useState<'' | 'saving' | 'saved'>('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  // "Save as a saved reply": the title being typed, or null while closed.
  const [templateTitle, setTemplateTitle] = useState<string | null>(null)
  const [templateSaved, setTemplateSaved] = useState(false)
  const deleted = message.deletedAt !== null

  const run = async (action: () => Promise<unknown>): Promise<boolean> => {
    setBusy(true)
    setError('')
    try {
      await action()
      onChanged()
      return true
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
      return false
    } finally {
      setBusy(false)
    }
  }

  // The note saves itself when the admin clicks away from it, so it isn't lost on opening another message.
  const saveNote = async () => {
    if (note === message.note) return
    setNoteStatus('saving')
    setNoteStatus((await run(() => updateMessage(message.id, { note }, author))) ? 'saved' : '')
  }

  const sendReply = async () => {
    setBusy(true)
    setError('')
    try {
      const updated = await replyToMessage(message.id, draft, message.replies.length, author)
      onDraft(undefined)
      onReplied(updated)
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'The reply could not be sent. Please try again.')
      // Another admin replied meanwhile: show their reply (the draft stays).
      if (err instanceof ApiError && err.status === 409) onChanged()
    } finally {
      setBusy(false)
    }
  }

  const insertTemplate = (id: string) => {
    const template = templates.find(t => String(t.id) === id)
    if (!template) return
    const text = fillTemplate(template, message.name)
    onDraft(draft.trim() ? `${draft.trimEnd()}\n\n${text}` : text)
  }

  const saveAsTemplate = async () => {
    if (!templateTitle?.trim() || !draft.trim()) return
    setBusy(true)
    setError('')
    try {
      // Saved with {name} back in place of this sender's name, so it fits the next sender too.
      // (Not for a very short name, which could match inside other words.)
      const body = message.name.trim().length >= 3 ? draft.split(message.name).join('{name}') : draft
      await saveTemplate({ title: templateTitle, body })
      setTemplateTitle(null)
      setTemplateSaved(true)
      onTemplatesChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col min-h-0 h-full">
      <header className="flex flex-wrap items-start gap-3 px-4 md:px-6 py-4" style={{ borderBottom: '1px solid #E0D8CE' }}>
        <button onClick={onBack} aria-label="Back to messages" className="md:hidden w-11 h-11 -ml-2 -my-1 rounded-lg flex items-center justify-center" style={{ color: '#1B3D2B' }}>
          <ChevronLeftIcon />
        </button>
        <div className="w-full order-last md:w-auto md:order-none md:flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold" style={{ color: '#1B3D2B' }}>{message.name}</h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#F1EEE9', color: '#5C554D' }}>
              {CONTACT_SUBJECT_LABELS[message.subject]}
            </span>
          </div>
          <p className="text-[13px] mt-1 [overflow-wrap:anywhere]" style={{ color: GREY }}>
            <a href={`mailto:${message.email}`} className="underline">{message.email}</a>
            {message.phone && <> · <a href={`tel:${message.phone.replace(/\s/g, '')}`} className="underline">{spacedPhone(message.phone)}</a></>}
          </p>
        </div>
        <div className="ml-auto md:ml-0 flex">
        {deleted ? (
          <button onClick={() => run(() => updateMessage(message.id, { deleted: false }, author))} disabled={busy} className="h-9 px-3 rounded-lg text-[13px] font-semibold" style={outline}>
            Restore
          </button>
        ) : confirmingDelete ? (
          <span className="flex items-center gap-2 text-[13px]">
            Move to Deleted?
            <button onClick={() => run(() => updateMessage(message.id, { deleted: true }, author))} disabled={busy} className="h-9 px-3 rounded-lg text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
            <button onClick={() => setConfirmingDelete(false)} className="h-9 px-3 rounded-lg" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <button
              onClick={() => run(() => updateMessage(message.id, { handled: !message.handled, note }, author))}
              disabled={busy}
              className="h-9 px-3 rounded-lg text-[13px] font-semibold"
              style={outline}
            >
              {message.handled ? 'Mark as new' : 'Mark as handled'}
            </button>
            <button onClick={() => setConfirmingDelete(true)} aria-label="Delete…" title="Delete" className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ border: '1px solid #E8C4C4', color: '#991B1B' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13" /><path d="M9 7V4h6v3" />
              </svg>
            </button>
          </span>
        )}
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-5 flex flex-col gap-4" style={{ backgroundColor: '#FCFBF9' }}>
        <div className="max-w-xl self-start">
          <p className="text-xs mb-1" style={{ color: GREY }}>{message.name} · {formatDateTime(message.receivedAt)}</p>
          <p className="px-4 py-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed whitespace-pre-line break-words bg-white" style={{ border: '1px solid #E0D8CE', color: '#1A1714' }}>
            {message.message}
          </p>
        </div>
        {message.replies.length > 0 && (
          <ul aria-label="Replies sent" className="flex flex-col gap-4">
            {message.replies.map(reply => (
              <li key={reply.id} className="max-w-xl self-end">
                <p className="text-xs mb-1 text-right" style={{ color: GREY }}>{reply.sentByName || 'TCTA'} · {formatDateTime(reply.sentAt)} · emailed</p>
                <p className="px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed whitespace-pre-line break-words text-white" style={{ backgroundColor: '#1B3D2B' }}>
                  {reply.body}
                </p>
              </li>
            ))}
          </ul>
        )}
        {noteOpen && (
          <label className="block p-3 rounded-lg" style={{ backgroundColor: '#FFF8E1', border: '1px dashed #E8C877' }}>
            <span className="block text-xs mb-1.5" style={{ color: '#5C420B' }}>
              <strong>Internal note</strong> · only TCTA staff see this
              {noteStatus && <span className="ml-2">{noteStatus === 'saving' ? 'Saving…' : 'Saved'}</span>}
            </span>
            <textarea
              rows={2}
              value={note}
              onChange={e => {
                setNote(e.target.value)
                setNoteStatus('')
              }}
              onBlur={saveNote}
              disabled={deleted}
              placeholder="e.g. Called back on Monday"
              className="w-full px-3 py-2 rounded-md text-sm"
              style={{ ...field, borderColor: '#E8C877' }}
            />
          </label>
        )}
        {deleted && (
          <p className="text-xs" style={{ color: GREY }}>
            Deleted{message.deletedByName && ` by ${message.deletedByName}`}{message.deletedAt && ` on ${formatDateTime(message.deletedAt)}`}. Restore it to reply or mark it handled; it is removed for good 30 days after deletion.
          </p>
        )}
      </div>

      {error && <p role="alert" className="mx-4 md:mx-6 mt-3 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</p>}
      {!deleted && (
        <div className="px-4 md:px-6 pt-3 pb-4 flex flex-col gap-2.5" style={{ borderTop: '1px solid #E0D8CE' }}>
          <label className="block">
            <span className="sr-only">Reply to {message.name}</span>
            <textarea
              rows={3}
              value={draft}
              onChange={e => onDraft(e.target.value)}
              disabled={busy}
              placeholder={`Write a reply… it is emailed to ${message.email}`}
              className="w-full px-3.5 py-3 rounded-xl text-sm resize-y"
              style={field}
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {templates.length > 0 && (
              <select
                value=""
                onChange={e => insertTemplate(e.target.value)}
                disabled={busy}
                aria-label="Insert a saved reply"
                className="h-10 px-2 rounded-lg text-[13px] font-semibold max-w-[12rem]"
                style={outline}
              >
                <option value="">Insert saved reply</option>
                {templates.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            )}
            {!noteOpen && (
              <button onClick={() => setNoteOpen(true)} className="h-10 px-2 text-[13px] font-semibold" style={{ color: GREY }}>+ Internal note</button>
            )}
            {draft.trim() && (templateTitle === null ? (
              <button
                onClick={() => {
                  setTemplateTitle('')
                  setTemplateSaved(false)
                }}
                disabled={busy}
                className="h-10 px-2 text-[13px] underline"
                style={{ color: '#1B3D2B' }}
              >
                {templateSaved ? 'Saved as a saved reply ✓' : 'Save as a saved reply'}
              </button>
            ) : (
              <span className="flex flex-wrap items-center gap-2">
                <input
                  value={templateTitle}
                  onChange={e => setTemplateTitle(e.target.value)}
                  placeholder="Title, e.g. Opening hours"
                  aria-label="Saved reply title"
                  className="h-10 px-3 rounded-lg text-[13px]"
                  style={field}
                />
                <button onClick={saveAsTemplate} disabled={busy || !templateTitle.trim()} className="h-10 px-3 rounded-lg text-[13px] font-semibold disabled:opacity-50" style={outline}>Save</button>
                <button onClick={() => setTemplateTitle(null)} className="text-[13px] underline" style={{ color: GREY }}>Cancel</button>
              </span>
            ))}
            <div className="flex-1" />
            <button
              onClick={sendReply}
              disabled={busy || !draft.trim()}
              className="h-10 px-5 rounded-lg text-sm font-semibold text-white disabled:opacity-50 flex items-center gap-2"
              style={{ backgroundColor: '#1B3D2B' }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l16-8-6 16-2-7z" /></svg>
              {busy ? 'Sending…' : 'Send reply'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Admin › Messages: what visitors sent from the Contact page, as an inbox. New ones first by default. */
export default function MessagesSection({ messages, onChanged }: { messages: ContactMessage[]; onChanged: () => void }) {
  const { user } = useAuth()
  const [filter, setFilter] = useState<Filter>('NEW')
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState<ContactSubject | ''>('')
  // The message the admin opened; on a computer the first one shows until they pick another.
  const [openId, setOpenId] = useState<number | null>(null)
  const inbox = useRef<HTMLDivElement>(null)
  // On phones the inbox has no fixed height, so an opened message is brought to the top of the screen.
  const openMessage = (id: number) => {
    setOpenId(id)
    if (window.matchMedia('(max-width: 767px)').matches) inbox.current?.scrollIntoView?.({ block: 'start' })
  }
  // Replies being written, by message, so a draft survives opening another message or a refresh of the list.
  const [drafts, setDrafts] = useState<Record<number, string>>({})
  const [sentTo, setSentTo] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const templatesState = useResource(REPLY_TEMPLATES)
  const templates = templatesState.status === 'success' ? templatesState.data : []
  const [managingTemplates, setManagingTemplates] = useState(false)

  const narrowed = messages.filter(m => (!subject || m.subject === subject) && matches(m, search))
  const matching = narrowed.filter(m => inFilter(m, filter))
  const shown = matching.slice(0, limit)
  const opened = matching.find(m => m.id === openId) ?? null
  const current = opened ?? matching[0] ?? null
  const setDraft = (id: number, text: string | undefined) =>
    setDrafts(drafts => {
      const next = { ...drafts }
      if (text === undefined) delete next[id]
      else next[id] = text
      return next
    })
  const resetList = () => setLimit(PAGE)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Messages</h2>
          <p className="text-sm mt-1" style={{ color: GREY }}>Sent from the website's Contact page.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button onClick={() => setManagingTemplates(true)} className="h-10 px-4 shrink-0 rounded-lg text-[13px] font-semibold" style={outline}>
            Saved replies ({templates.length})
          </button>
          <input
            type="search"
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              resetList()
            }}
            placeholder="Search name, email or text"
            aria-label="Search messages"
            className="flex-1 sm:flex-none sm:w-64 min-w-0 h-10 px-3 rounded-lg text-[13px]"
            style={field}
          />
        </div>
      </div>
      {managingTemplates && (
        <SavedRepliesModal templates={templates} onChanged={templatesState.refresh} onClose={() => setManagingTemplates(false)} />
      )}
      {sentTo && (
        <p role="status" className="text-sm rounded-lg px-4 py-2.5 mb-4" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
          Reply sent to {sentTo}. The message is now under Handled.
        </p>
      )}

      <div ref={inbox} className="flex rounded-2xl overflow-hidden bg-white scroll-mt-20 md:h-[min(78vh,52rem)]" style={{ border: '1px solid #E0D8CE' }}>
        <aside className={`${opened ? 'hidden md:flex' : 'flex'} w-full md:w-96 shrink-0 flex-col`} style={{ borderRight: '1px solid #E0D8CE' }}>
          <div className="p-3.5 flex flex-col gap-2.5" style={{ borderBottom: '1px solid #E0D8CE' }}>
            <div role="group" aria-label="Show" className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: '#F1EEE9' }}>
              {FILTERS.map(f => {
                const active = filter === f.key
                return (
                  <button
                    key={f.key}
                    onClick={() => {
                      setFilter(f.key)
                      resetList()
                    }}
                    aria-pressed={active}
                    className="flex-auto md:flex-1 h-8 px-1.5 md:px-0 whitespace-nowrap rounded-lg text-[13px]"
                    style={active ? { backgroundColor: 'white', color: '#1B3D2B', fontWeight: 600, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' } : { color: '#5C554D' }}
                  >
                    {f.label} ({narrowed.filter(m => inFilter(m, f.key)).length})
                  </button>
                )
              })}
            </div>
            <div className="flex">
              <select
                value={subject}
                onChange={e => {
                  setSubject(e.target.value as ContactSubject | '')
                  resetList()
                }}
                aria-label="Subject"
                className="flex-1 min-w-0 h-9 px-2 rounded-lg text-[13px]"
                style={field}
              >
                <option value="">All subjects</option>
                {(Object.keys(CONTACT_SUBJECT_LABELS) as ContactSubject[]).map(key => (
                  <option key={key} value={key}>{CONTACT_SUBJECT_LABELS[key]}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {shown.length === 0 ? (
              <p className="text-sm p-5" style={{ color: GREY }}>{search || subject ? 'No messages match your search.' : EMPTY[filter]}</p>
            ) : (
              <ul aria-label="Messages">
                {shown.map(message => (
                  <MessageRow key={message.id} message={message} open={current?.id === message.id} onOpen={() => openMessage(message.id)} />
                ))}
              </ul>
            )}
            {matching.length > shown.length && (
              <button onClick={() => setLimit(l => l + PAGE)} className="w-full py-3 text-[13px] font-semibold" style={{ color: '#1B3D2B' }}>
                Show more ({matching.length - shown.length} older)
              </button>
            )}
          </div>
        </aside>

        <section aria-label="Open message" className={`${opened ? 'flex' : 'hidden md:flex'} flex-1 min-w-0 flex-col`}>
          {current ? (
            <MessageDetail
              key={current.id}
              message={current}
              author={user?.name ?? 'Admin'}
              draft={drafts[current.id] ?? ''}
              onDraft={text => setDraft(current.id, text)}
              onChanged={onChanged}
              onReplied={updated => setSentTo(updated.email)}
              onBack={() => setOpenId(null)}
              templates={templates}
              onTemplatesChanged={templatesState.refresh}
            />
          ) : (
            <p className="m-auto text-sm" style={{ color: GREY }}>Select a message to read it.</p>
          )}
        </section>
      </div>
    </div>
  )
}
