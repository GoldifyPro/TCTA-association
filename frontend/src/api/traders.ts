import { isLive } from '../config'
import { nowISODateTime } from '../lib/format'
import { mockMemberDetail, mockMembersCsv, mockResetPassword, mockUpdateMember } from '../mocks/traders'
import { apiBlob, apiRequest } from './client'
import type { MemberDetail, MemberChanges } from './types'

// Admin member management; live together with `traders`. `author` (the signed-in admin's name) is only used for sample data.

const memberPath = (memberId: string) => `/traders/${encodeURIComponent(memberId)}/`

export function getMember(memberId: string, signal?: AbortSignal): Promise<MemberDetail> {
  if (!isLive('traders')) return Promise.resolve(mockMemberDetail(memberId))
  return apiRequest<MemberDetail>(memberPath(memberId), { signal })
}

export function updateMember(memberId: string, changes: MemberChanges, author: string): Promise<MemberDetail> {
  if (!isLive('traders')) return Promise.resolve(mockUpdateMember(memberId, changes, author, nowISODateTime()))
  return apiRequest<MemberDetail>(memberPath(memberId), { method: 'PATCH', body: changes })
}

/** Gives the member a new temporary password (returned once) and signs out their open sessions. */
export async function resetMemberPassword(memberId: string, author: string): Promise<string> {
  if (!isLive('traders')) return mockResetPassword(memberId, author, nowISODateTime())
  const { temporaryPassword } = await apiRequest<{ temporaryPassword: string }>(`${memberPath(memberId)}reset-password/`, {
    method: 'POST',
  })
  return temporaryPassword
}

/** Every member as a CSV file (opens in Excel). */
export function exportMembers(): Promise<Blob> {
  if (!isLive('traders')) return Promise.resolve(mockMembersCsv())
  return apiBlob('/traders/export/')
}
