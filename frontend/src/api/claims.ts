import { isLive } from '../config'
import { mockCreateClaim } from '../mocks/claims'
import { apiRequest } from './client'
import type { Claim, ISODate, NewClaim } from './types'

/** Lodges a claim for the signed-in member. Live together with `myClaims`; otherwise numbered after existing claims. */
export function createClaim(input: NewClaim, context: { existingCount: number; today: ISODate }): Promise<Claim> {
  if (!isLive('myClaims')) return Promise.resolve(mockCreateClaim(input, context.existingCount, context.today))
  return apiRequest<Claim>('/claims/', { method: 'POST', body: input })
}
