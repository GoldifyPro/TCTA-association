import { isLive } from '../config'
import { openInNewTab } from '../lib/files'
import { mockBulletinDraft, mockDeleteBulletin, mockSaveBulletin } from '../mocks/bulletins'
import { apiBlob, apiRequest } from './client'
import type { BulletinChanges, BulletinDraft, MarketBulletin } from './types'

// Market bulletins. Reading follows `bulletins` (public); writing follows `adminBulletins`.

/** Adds (`id` null) or edits a bulletin, with a new or removed PDF. */
export function saveBulletin(id: number | null, changes: BulletinChanges, files: { pdf?: File | null; removePdf?: boolean } = {}): Promise<MarketBulletin> {
  if (!isLive('adminBulletins')) return Promise.resolve().then(() => mockSaveBulletin(id, changes, files))
  const form = new FormData()
  form.append('issue_number', changes.issueNumber)
  form.append('title', changes.title)
  form.append('period', changes.period)
  form.append('summary', changes.summary)
  form.append('content', changes.content)
  form.append('status', changes.status)
  form.append('published_on', changes.publishedOn)
  if (files.pdf) form.append('pdf', files.pdf)
  if (files.removePdf) form.append('remove_pdf', 'true')
  return apiRequest<MarketBulletin>(id === null ? '/bulletins/manage/' : `/bulletins/manage/${id}/`, {
    method: id === null ? 'POST' : 'PATCH',
    body: form,
  })
}

export async function deleteBulletin(id: number): Promise<void> {
  if (!isLive('adminBulletins')) return mockDeleteBulletin(id)
  await apiRequest(`/bulletins/manage/${id}/`, { method: 'DELETE' })
}

/** A draft worked out from the auction results entered so far this season. */
export function getBulletinDraft(): Promise<BulletinDraft> {
  if (!isLive('adminBulletins')) return Promise.resolve(mockBulletinDraft())
  return apiRequest<BulletinDraft>('/bulletins/manage/draft/')
}

/** Admins open any bulletin's PDF, drafts included, to check it before publishing. */
export function openBulletinPdfAsAdmin(bulletin: MarketBulletin): Promise<void> {
  const live = isLive('adminBulletins')
  return openInNewTab(async () => (live ? apiBlob(`/bulletins/manage/${bulletin.id}/pdf/`) : new Blob(['Sample bulletin (demo).'], { type: 'text/plain' })))
}
