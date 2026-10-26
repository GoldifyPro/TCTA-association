import { isLive } from '../config'
import {
  mockDeleteTemplate,
  mockReplyToMessage,
  mockSaveTemplate,
  mockSendMessage,
  mockUpdateMessage,
} from '../mocks/contact'
import { apiRequest } from './client'
import type { ContactMessage, NewContactMessage, ReplyTemplate } from './types'

// The website's Contact form (follows `contact`) and the admin inbox with its saved replies (follow `adminMessages`).

/** Sends a message from the Contact page. `website` is the hidden trap field robots fill in. */
export async function sendContactMessage(message: NewContactMessage, website = ''): Promise<void> {
  if (!isLive('contact')) return mockSendMessage(message)
  await apiRequest('/contact/', { method: 'POST', body: { ...message, website }, auth: false })
}

/**
 * Marks a message handled (or not), keeps a note for TCTA, or moves it to Deleted (`deleted: true`) and back.
 * `author` is only used for sample data.
 */
export function updateMessage(
  id: number,
  changes: { handled?: boolean; note?: string; deleted?: boolean },
  author: string,
): Promise<ContactMessage> {
  if (!isLive('adminMessages')) return Promise.resolve().then(() => mockUpdateMessage(id, changes, author))
  return apiRequest<ContactMessage>(`/contact/manage/${id}/`, { method: 'PATCH', body: changes })
}

/**
 * Emails an answer to the sender from TCTA's address and keeps it with the message (which becomes handled).
 * `repliesSeen` is how many replies the admin's screen showed: if another admin replied meanwhile, the
 * server refuses (409) so the sender doesn't get two answers.
 */
export function replyToMessage(id: number, body: string, repliesSeen: number, author: string): Promise<ContactMessage> {
  if (!isLive('adminMessages')) return Promise.resolve().then(() => mockReplyToMessage(id, body, repliesSeen, author))
  return apiRequest<ContactMessage>(`/contact/manage/${id}/reply/`, { method: 'POST', body: { body, repliesSeen } })
}

/** Adds a saved reply, or changes one when `id` is given. */
export function saveTemplate(template: { id?: number; title: string; body: string }): Promise<ReplyTemplate> {
  if (!isLive('adminMessages')) return Promise.resolve().then(() => mockSaveTemplate(template))
  const { id, ...fields } = template
  return id
    ? apiRequest<ReplyTemplate>(`/contact/templates/${id}/`, { method: 'PATCH', body: fields })
    : apiRequest<ReplyTemplate>('/contact/templates/', { method: 'POST', body: fields })
}

export async function deleteTemplate(id: number): Promise<void> {
  if (!isLive('adminMessages')) return mockDeleteTemplate(id)
  await apiRequest(`/contact/templates/${id}/`, { method: 'DELETE' })
}

/** A saved reply ready to insert: `{name}` becomes the sender's name. */
export const fillTemplate = (template: ReplyTemplate, name: string) => template.body.split('{name}').join(name)
