import { isLive } from '../config'
import { saveFile } from '../lib/files'
import {
  mockAddTimetable,
  mockAuctionTemplate,
  mockCatalogueFile,
  mockDeleteAuction,
  mockDeleteTimetable,
  mockImportAuctions,
  mockSaveAuction,
} from '../mocks/market'
import { apiBlob, apiRequest } from './client'
import type { Auction, AuctionChanges, AuctionImportResult, AuctionTimetable, NewAuctionTimetable } from './types'

// Admins schedule auctions and record results; live together with the auction lists.
const live = () => isLive('ongoingAuctions') || isLive('upcomingAuctions')

/** Schedules (`id` null) or edits an auction, then attaches the catalogue if one was picked. */
export async function saveAuction(id: number | null, changes: AuctionChanges, catalogue: File | null): Promise<Auction> {
  if (!live()) return mockSaveAuction(id, changes, catalogue !== null)
  const saved = await apiRequest<Auction>(id === null ? '/auctions/' : `/auctions/${id}/`, {
    method: id === null ? 'POST' : 'PATCH',
    body: changes,
  })
  if (!catalogue) return saved
  const form = new FormData()
  form.append('catalogue', catalogue)
  return apiRequest<Auction>(`/auctions/${saved.id}/`, { method: 'PATCH', body: form })
}

export async function deleteAuction(id: number): Promise<void> {
  if (!live()) return mockDeleteAuction(id)
  await apiRequest(`/auctions/${id}/`, { method: 'DELETE' })
}

/** The auction's sales catalogue, for the in-page viewer. */
export function getAuctionCatalogue(auction: Auction): Promise<Blob> {
  return live() ? apiBlob(`/auctions/${auction.id}/catalogue/`) : Promise.resolve(mockCatalogueFile())
}

/** Saves the Excel template for uploading a timetable. */
export async function downloadAuctionTemplate(): Promise<void> {
  if (!live()) return saveFile(mockAuctionTemplate(), 'TCTA auction timetable template.csv')
  saveFile(await apiBlob('/auctions/template/'), 'TCTA auction timetable template.xlsx')
}

/** Reads an uploaded timetable (Excel or CSV): a preview of its rows, or with `confirm` also adds the ready ones. */
export function importAuctions(file: File, confirm: boolean): Promise<AuctionImportResult> {
  if (!live()) return Promise.resolve(mockImportAuctions(confirm))
  const form = new FormData()
  form.append('file', file)
  if (confirm) form.append('confirm', 'true')
  return apiRequest<AuctionImportResult>('/auctions/import/', { method: 'POST', body: form })
}

// Original timetable documents; live together with `auctionTimetables`.

export function addTimetable(timetable: NewAuctionTimetable): Promise<AuctionTimetable> {
  if (!isLive('auctionTimetables')) return Promise.resolve(mockAddTimetable(timetable))
  const form = new FormData()
  form.append('title', timetable.title)
  if (timetable.union !== null) form.append('union', String(timetable.union))
  form.append('season', timetable.season)
  form.append('file', timetable.file)
  return apiRequest<AuctionTimetable>('/auctions/timetables/', { method: 'POST', body: form })
}

export async function deleteTimetable(id: number): Promise<void> {
  if (!isLive('auctionTimetables')) return mockDeleteTimetable(id)
  await apiRequest(`/auctions/timetables/${id}/`, { method: 'DELETE' })
}

/** A timetable document, for the in-page viewer. */
export function getTimetableFile(timetable: AuctionTimetable): Promise<Blob> {
  return isLive('auctionTimetables') ? apiBlob(`/auctions/timetables/${timetable.id}/file/`) : Promise.resolve(mockCatalogueFile())
}
