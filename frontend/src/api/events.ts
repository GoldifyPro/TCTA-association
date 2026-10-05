import { isLive } from '../config'
import { formatDateRange, formatMonthYear } from '../lib/format'
import { mockDeleteEvent, mockSaveEvent } from '../mocks/events'
import { apiRequest } from './client'
import { fileUrl } from './news'
import type { EventChanges, EventItem } from './types'

// Events (exhibitions included). Reading follows `events` (public); writing follows `adminEvents`.

// Events without their own picture use one of the site's cashew photos.
const FALLBACK_IMAGES = ['/cahsnuts_image1.webp', '/cahsnuts_image3.jpg', '/cashenuts_image4.webp']

export function eventImage(event: EventItem): string {
  return event.imageUrl ? fileUrl(event.imageUrl) : FALLBACK_IMAGES[event.id % FALLBACK_IMAGES.length]
}

/** "15-18 Oct 2026", "28 Oct 2026", or "Date to be confirmed". */
export function eventDates(event: EventItem): string {
  if (!event.dateConfirmed) return 'Date to be confirmed'
  return formatDateRange(event.startDate, event.endDate ?? event.startDate).replace(/^(\d\d)-\1 /, '$1 ')
}

/** "Oct 2026": the month shown big on the event cards. */
export const eventMonth = (event: EventItem) => formatMonthYear(event.startDate)

/** Over once its last day has passed. */
export const eventIsPast = (event: EventItem, today: string) => (event.endDate ?? event.startDate) < today

/** Adds (`id` null) or edits an event, with a new or removed picture. */
export function saveEvent(id: number | null, changes: EventChanges, files: { image?: File | null; removeImage?: boolean } = {}): Promise<EventItem> {
  if (!isLive('adminEvents')) return Promise.resolve().then(() => mockSaveEvent(id, changes, files))
  const form = new FormData()
  form.append('title', changes.title)
  form.append('type', changes.type)
  form.append('location', changes.location)
  form.append('start_date', changes.startDate)
  form.append('end_date', changes.endDate ?? '')
  form.append('date_confirmed', String(changes.dateConfirmed))
  form.append('description', changes.description)
  form.append('booth', changes.booth)
  form.append('contact', changes.contact)
  form.append('registration_open', String(changes.registrationOpen))
  form.append('status', changes.status)
  if (files.image) form.append('image', files.image)
  if (files.removeImage) form.append('remove_image', 'true')
  return apiRequest<EventItem>(id === null ? '/events/manage/' : `/events/manage/${id}/`, {
    method: id === null ? 'POST' : 'PATCH',
    body: form,
  })
}

export async function deleteEvent(id: number): Promise<void> {
  if (!isLive('adminEvents')) return mockDeleteEvent(id)
  await apiRequest(`/events/manage/${id}/`, { method: 'DELETE' })
}
