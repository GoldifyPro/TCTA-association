import { ApiError } from '../api/client'
import type { ContactMessage, NewContactMessage } from '../api/types'
import { nowISODateTime } from '../lib/format'

const messages: ContactMessage[] = [
  { id: 2, name: 'Rehema Mussa', email: 'rehema@example.com', phone: '+255 713 222 111', subject: 'MEMBERSHIP', message: 'Good morning. Our company buys cashew in Masasi. What documents do we need to apply for membership?', receivedAt: '2026-10-04T09:12:00+03:00', handled: false, handledByName: '', handledAt: null, note: '' },
  { id: 1, name: 'John Peter', email: 'john.peter@example.com', phone: '', subject: 'ONE_STOP_CENTRE', message: 'What are the opening hours of the One-Stop Centre in Mtwara during the season?', receivedAt: '2026-10-01T15:40:00+03:00', handled: true, handledByName: 'TCTA Admin', handledAt: '2026-10-02T08:30:00+03:00', note: 'Answered by email.' },
]

export const mockMessages = () => [...messages]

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
  })
}

export function mockUpdateMessage(id: number, changes: { handled?: boolean; note?: string }, author: string): ContactMessage {
  const message = messages.find(m => m.id === id)
  if (!message) throw new ApiError('Not found.', 404)
  const handled = changes.handled ?? message.handled
  Object.assign(message, {
    note: changes.note ?? message.note,
    handled,
    handledByName: handled ? (message.handled ? message.handledByName : author) : '',
    handledAt: handled ? (message.handledAt ?? nowISODateTime()) : null,
  })
  return { ...message }
}

export function mockDeleteMessage(id: number): void {
  const index = messages.findIndex(m => m.id === id)
  if (index !== -1) messages.splice(index, 1)
}
