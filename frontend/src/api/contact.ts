import { isLive } from '../config'
import { mockDeleteMessage, mockSendMessage, mockUpdateMessage } from '../mocks/contact'
import { apiRequest } from './client'
import type { ContactMessage, NewContactMessage } from './types'

// The website's Contact form (follows `contact`) and the admin inbox (follows `adminMessages`).

/** Sends a message from the Contact page. `website` is the hidden trap field robots fill in. */
export async function sendContactMessage(message: NewContactMessage, website = ''): Promise<void> {
  if (!isLive('contact')) return mockSendMessage(message)
  await apiRequest('/contact/', { method: 'POST', body: { ...message, website }, auth: false })
}

/** Marks a message handled (or not) and keeps a note for TCTA. `author` is only used for sample data. */
export function updateMessage(id: number, changes: { handled?: boolean; note?: string }, author: string): Promise<ContactMessage> {
  if (!isLive('adminMessages')) return Promise.resolve().then(() => mockUpdateMessage(id, changes, author))
  return apiRequest<ContactMessage>(`/contact/manage/${id}/`, { method: 'PATCH', body: changes })
}

export async function deleteMessage(id: number): Promise<void> {
  if (!isLive('adminMessages')) return mockDeleteMessage(id)
  await apiRequest(`/contact/manage/${id}/`, { method: 'DELETE' })
}
