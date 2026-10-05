import { ApiError } from '../api/client'
import type { EventChanges, EventItem } from '../api/types'
import { unsplash } from './images'

const item = (id: number, fields: Partial<EventItem> & Pick<EventItem, 'title' | 'type' | 'location' | 'startDate'>): EventItem => ({
  id,
  endDate: null,
  dateConfirmed: true,
  description: '',
  booth: '',
  contact: '',
  registrationOpen: false,
  status: 'PUBLISHED',
  imageUrl: null,
  ...fields,
})

// The approved design's events and exhibitions, plus one draft that only admins see.
const events: EventItem[] = [
  item(1, { type: 'MEMBER_MEETING', title: 'TCTA Member Assembly: 2026 Season Opening', location: 'Mtwara, Tanzania', startDate: '2026-10-28', dateConfirmed: false, description: 'The annual member assembly to discuss TCTA operations, plans for the 2026 cashew season and key issues affecting traders.', imageUrl: unsplash('1573555657105-47a0bb37c3ea') }),
  item(2, { type: 'TRAINING', title: 'Member Orientation: One-Stop Centre & Member Services', location: 'Mtwara, Tanzania', startDate: '2026-10-29', dateConfirmed: false, description: 'An orientation session for new TCTA members covering how to use the One-Stop Centre, how to lodge a claim and other member services.', imageUrl: unsplash('1741635914985-256817ecba26') }),
  item(3, { type: 'INDUSTRY_EVENT', title: 'Tanzania Cashew Industry Convention 2026', location: 'Dar es Salaam, Tanzania', startDate: '2026-11-15', dateConfirmed: false, description: 'The annual cashew industry convention bringing together traders, buyers, government officials and industry stakeholders.', imageUrl: unsplash('1778079247396-9c0e01c83c8b') }),
  item(4, { type: 'TCTA_MEETING', title: 'TCTA Leadership Council Quarterly Meeting', location: 'Mtwara, Tanzania', startDate: '2026-12-10', dateConfirmed: false, description: 'Quarterly meeting of the TCTA Leadership Council to review operations, finances and member feedback.', imageUrl: unsplash('1744973055006-a1c7dd30da62') }),
  item(5, { type: 'EXHIBITION', title: 'Tanzania Trade & Commodities Fair 2026', location: 'Dar es Salaam', startDate: '2026-10-15', endDate: '2026-10-18', booth: 'A-12', contact: 'TCTA Exhibitions Team', imageUrl: unsplash('1573555657105-47a0bb37c3ea') }),
  item(6, { type: 'EXHIBITION', title: 'East African Agribusiness Conference', location: 'Nairobi, Kenya', startDate: '2026-11-22', endDate: '2026-11-24', booth: 'Premium Pavilion', contact: 'Regional Affairs Division', imageUrl: unsplash('1741635914985-256817ecba26') }),
  item(7, { type: 'EXHIBITION', title: 'Global Nuts & Dried Fruits Expo', location: 'Dubai, UAE', startDate: '2026-12-05', endDate: '2026-12-08', booth: 'International Hall', contact: 'Trade & Export Division', registrationOpen: true, imageUrl: unsplash('1710141530542-f792450e736e') }),
  item(8, { type: 'EXHIBITION', title: 'Mtwara Regional Business Expo 2025', location: 'Mtwara', startDate: '2025-06-12', endDate: '2025-06-14', booth: 'A-5', contact: 'Regional Marketing', imageUrl: unsplash('1744973055006-a1c7dd30da62') }),
  item(9, { type: 'TRAINING', title: 'Grading workshop (draft)', location: 'Mtwara', startDate: '2026-11-05', status: 'DRAFT' }),
]

const byDate = (a: EventItem, b: EventItem) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title)

export const mockEvents = () => events.filter(e => e.status === 'PUBLISHED').sort(byDate)
export const mockAllEvents = () => [...events].sort(byDate)

export function mockSaveEvent(id: number | null, changes: EventChanges, files: { image?: File | null; removeImage?: boolean }): EventItem {
  if (!changes.title.trim()) throw new ApiError('Give the event a title.', 400)
  if (changes.endDate && changes.endDate < changes.startDate) throw new ApiError('The end date cannot be before the start date.', 400)
  const current = events.find(e => e.id === id)
  const saved: EventItem = { ...(current ?? { id: Math.max(0, ...events.map(e => e.id)) + 1, imageUrl: null }), ...changes, title: changes.title.trim() }
  if (files.removeImage) saved.imageUrl = null
  if (files.image) saved.imageUrl = URL.createObjectURL(files.image)
  if (current) events[events.indexOf(current)] = saved
  else events.push(saved)
  return saved
}

export function mockDeleteEvent(id: number): void {
  const index = events.findIndex(e => e.id === id)
  if (index !== -1) events.splice(index, 1)
}
