import { USE_MOCKS } from '../config'
import { mockCreateClaim } from '../mocks/claims'
import { apiRequest } from './client'
import type { Claim, ISODate, NewClaim } from './types'

/** Lodges a claim for the signed-in member. Mock mode numbers it after the member's existing claims. */
export function createClaim(input: NewClaim, context: { existingCount: number; today: ISODate }): Promise<Claim> {
  if (USE_MOCKS) return Promise.resolve(mockCreateClaim(input, context.existingCount, context.today))
  return apiRequest<Claim>('/claims/', { method: 'POST', body: input })
}
