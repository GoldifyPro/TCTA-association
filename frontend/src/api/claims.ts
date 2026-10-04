import { isLive } from '../config'
import { openInNewTab } from '../lib/files'
import { nowISODateTime } from '../lib/format'
import { mockAddClaimEvent, mockAttachmentFile, mockCreateClaim, mockReplyToClaim } from '../mocks/claims'
import { apiBlob, apiRequest } from './client'
import type { AdminClaim, Claim, ClaimAction, ClaimAttachment, ClaimReply, ISODate, NewClaim } from './types'

// Member-side calls are live together with `myClaims`, admin-side ones with `claims`.

function withFiles(fields: Record<string, string>, files: File[]): FormData {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.append(key, value)
  for (const file of files) form.append('files', file)
  return form
}

/** Lodges a claim for the signed-in member, with any evidence files. Sample IDs follow the existing claims. */
export function createClaim(input: NewClaim, context: { existingCount: number; today: ISODate }): Promise<Claim> {
  if (!isLive('myClaims')) return Promise.resolve(mockCreateClaim(input, context.existingCount, context.today))
  const { files, ...fields } = input
  return apiRequest<Claim>('/claims/', { method: 'POST', body: withFiles(fields, files) })
}

/** The member replies on their own claim with a message and/or files. */
export function replyToClaim(claim: Claim, reply: ClaimReply): Promise<Claim> {
  if (!isLive('myClaims')) return Promise.resolve(mockReplyToClaim(claim, reply, nowISODateTime()))
  const body = withFiles({ message: reply.message }, reply.files)
  return apiRequest<Claim>(`/claims/${encodeURIComponent(claim.id)}/replies/`, { method: 'POST', body })
}

/** The member opened My Claims: TCTA's responses so far stop counting as new. Best effort. */
export function markClaimsSeen(): void {
  if (!isLive('myClaims')) return
  apiRequest('/claims/mine/seen/', { method: 'POST' }).catch(() => {})
}

/**
 * An admin adds to a claim's history: a status change, a message to the member and/or an internal note.
 * `author` (the signed-in admin's name) is only used for sample data.
 */
export function addClaimEvent(claim: AdminClaim, action: ClaimAction, author: string): Promise<AdminClaim> {
  if (!isLive('claims')) return Promise.resolve(mockAddClaimEvent(claim, action, author, nowISODateTime()))
  return apiRequest<AdminClaim>(`/claims/${encodeURIComponent(claim.id)}/history/`, { method: 'POST', body: action })
}

/** Opens an attachment in a new tab (members their own, admins any). */
export function openClaimAttachment(attachment: ClaimAttachment): Promise<void> {
  const live = isLive('claims') || isLive('myClaims')
  return openInNewTab(async () => (live ? apiBlob(`/claims/attachments/${attachment.id}/`) : mockAttachmentFile(attachment.id)))
}
