import { ApiError } from '../api/client'
import type { ContactMessage, NewContactMessage, ReplyTemplate } from '../api/types'
import { nowISODateTime } from '../lib/format'

const messages: ContactMessage[] = [
  { id: 2, name: 'Rehema Mussa', email: 'rehema@example.com', phone: '+255 713 222 111', subject: 'MEMBERSHIP', message: 'Good morning. Our company buys cashew in Masasi. What documents do we need to apply for membership?', receivedAt: '2026-10-04T09:12:00+03:00', handled: false, handledByName: '', handledAt: null, note: '', deletedAt: null, deletedByName: '', replies: [] },
  { id: 1, name: 'John Peter', email: 'john.peter@example.com', phone: '', subject: 'ONE_STOP_CENTRE', message: 'What are the opening hours of the One-Stop Centre in Mtwara during the season?', receivedAt: '2026-10-01T15:40:00+03:00', handled: true, handledByName: 'TCTA Admin', handledAt: '2026-10-02T08:30:00+03:00', note: '', deletedAt: null, deletedByName: '', replies: [{ id: 1, body: 'Dear John, the One-Stop Centre in Mtwara is open Monday to Saturday, 8:00 to 17:00, during the season.', sentByName: 'TCTA Admin', sentAt: '2026-10-02T08:30:00+03:00' }] },
]

export const mockMessages = () => messages.map(m => ({ ...m, replies: [...m.replies] }))

export function mockSendMessage(message: NewContactMessage): void {
  if (!message.name.trim() || !message.email.trim() || !message.message.trim()) throw new ApiError('Fill in your name, email and message.', 400)
  messages.unshift({
    ...message,
    id: Math.max(0, ...messages.map(m => m.id)) + 1,
    receivedAt: nowISODateTime(),
    handled: false,
    handledByName: '',
    handledAt: null,
    note: '',
    deletedAt: null,
    deletedByName: '',
    replies: [],
  })
}

function find(id: number): ContactMessage {
  const message = messages.find(m => m.id === id)
  if (!message) throw new ApiError('Not found.', 404)
  return message
}

export function mockUpdateMessage(id: number, changes: { handled?: boolean; note?: string; deleted?: boolean }, author: string): ContactMessage {
  const message = find(id)
  const handled = changes.handled ?? message.handled
  const deleted = changes.deleted ?? message.deletedAt !== null
  Object.assign(message, {
    note: changes.note ?? message.note,
    handled,
    handledByName: handled ? (message.handled ? message.handledByName : author) : '',
    handledAt: handled ? (message.handledAt ?? nowISODateTime()) : null,
    deletedAt: deleted ? (message.deletedAt ?? nowISODateTime()) : null,
    deletedByName: deleted ? (message.deletedAt ? message.deletedByName : author) : '',
  })
  return { ...message }
}

export function mockReplyToMessage(id: number, body: string, repliesSeen: number, author: string): ContactMessage {
  const message = find(id)
  if (!body.trim()) throw new ApiError('Write your reply.', 400)
  if (message.deletedAt) throw new ApiError('Restore this message before replying.', 400)
  const latest = message.replies[message.replies.length - 1]
  if (latest && message.replies.length > repliesSeen) {
    throw new ApiError(`${latest.sentByName} replied while you were writing. Read it first; your text is kept.`, 409)
  }
  const now = nowISODateTime()
  message.replies = [...message.replies, { id: Math.max(0, ...messages.flatMap(m => m.replies.map(r => r.id))) + 1, body: body.trim(), sentByName: author, sentAt: now }]
  if (!message.handled) Object.assign(message, { handled: true, handledByName: author, handledAt: now })
  return { ...message }
}

const templates: ReplyTemplate[] = [
  { id: 1, title: 'Membership: documents needed', body: "Dear {name},\n\nThank you for your interest in joining TCTA. To apply, register on our website with your BRELA certificate, TIN certificate, business licence and a copy of each director's ID. Once your application is approved you will receive the payment details by email.\n\nKind regards," },
  { id: 2, title: 'Passed on to the right team', body: 'Dear {name},\n\nThank you for your message. We have passed it on to the right team and will get back to you shortly.\n\nKind regards,' },
]

export const mockReplyTemplates = () => templates.map(t => ({ ...t }))

export function mockSaveTemplate(template: { id?: number; title: string; body: string }): ReplyTemplate {
  if (!template.title.trim()) throw new ApiError('Give it a short title.', 400)
  if (!template.body.trim()) throw new ApiError('Write the reply.', 400)
  const saved = { id: template.id ?? Math.max(0, ...templates.map(t => t.id)) + 1, title: template.title.trim(), body: template.body }
  const index = templates.findIndex(t => t.id === saved.id)
  if (index === -1) templates.push(saved)
  else templates[index] = saved
  templates.sort((a, b) => a.title.localeCompare(b.title))
  return { ...saved }
}

export function mockDeleteTemplate(id: number): void {
  const index = templates.findIndex(t => t.id === id)
  if (index !== -1) templates.splice(index, 1)
}
