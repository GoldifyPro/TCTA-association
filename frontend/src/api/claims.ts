import { isLive } from '../config'
import { mockAddClaimEvent, mockCreateClaim } from '../mocks/claims'
import { nowISODateTime } from '../lib/format'
import { apiRequest } from './client'
import type { AdminClaim, Claim, ClaimAction, ISODate, NewClaim } from './types'

/** Lodges a claim for the signed-in member. Live together with `myClaims`; otherwise numbered after existing claims. */
export function createClaim(input: NewClaim, context: { existingCount: number; today: ISODate }): Promise<Claim> {
  if (!isLive('myClaims')) return Promise.resolve(mockCreateClaim(input, context.existingCount, context.today))
  return apiRequest<Claim>('/claims/', { method: 'POST', body: input })
}

/**
 * An admin adds to a claim's history: a status change, a response to the member and/or an internal note.
 * Live together with `claims`. `author` (the signed-in admin's name) is only used for sample data.
 */
export function addClaimEvent(claim: AdminClaim, action: ClaimAction, author: string): Promise<AdminClaim> {
  if (!isLive('claims')) return Promise.resolve(mockAddClaimEvent(claim, action, author, nowISODateTime()))
  return apiRequest<AdminClaim>(`/claims/${encodeURIComponent(claim.id)}/history/`, { method: 'POST', body: action })
}
