import { isLive } from '../config'
import { mockSaveUnion } from '../mocks/market'
import { apiRequest } from './client'
import type { CooperativeUnion, UnionChanges } from './types'

// Admins add and edit cooperative unions; live together with `unions`.

export function createUnion(changes: UnionChanges): Promise<CooperativeUnion> {
  if (!isLive('unions')) return Promise.resolve().then(() => mockSaveUnion(null, changes))
  return apiRequest<CooperativeUnion>('/unions/', { method: 'POST', body: changes })
}

export function updateUnion(id: number, changes: UnionChanges): Promise<CooperativeUnion> {
  if (!isLive('unions')) return Promise.resolve().then(() => mockSaveUnion(id, changes))
  return apiRequest<CooperativeUnion>(`/unions/${id}/`, { method: 'PATCH', body: changes })
}
