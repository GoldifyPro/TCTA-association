import { isLive } from '../config'
import { mockAddStaff, mockUpdateStaff } from '../mocks/accounts'
import { apiRequest } from './client'
import type { StaffChanges, StaffUser } from './types'

// TCTA staff accounts (Admin › User Management); live together with `staffUsers`.

/** Adds a staff account; its temporary password is returned once, to give to the person. */
export function addStaff(changes: StaffChanges): Promise<{ staff: StaffUser; temporaryPassword: string }> {
  if (!isLive('staffUsers')) return Promise.resolve().then(() => mockAddStaff(changes))
  return apiRequest('/staff/', { method: 'POST', body: changes })
}

/** Edits a staff account, or revokes / restores its access (`isActive`). Revoking signs the person out. */
export function updateStaff(id: number, changes: Partial<StaffChanges> & { isActive?: boolean }): Promise<StaffUser> {
  if (!isLive('staffUsers')) return Promise.resolve().then(() => mockUpdateStaff(id, changes))
  return apiRequest<StaffUser>(`/staff/${id}/`, { method: 'PATCH', body: changes })
}

/** A new temporary password, shown once; the person is signed out and chooses their own at next sign-in. */
export async function resetStaffPassword(id: number): Promise<string> {
  if (!isLive('staffUsers')) return 'Demo-Pass-2026'
  const { temporaryPassword } = await apiRequest<{ temporaryPassword: string }>(`/staff/${id}/reset-password/`, { method: 'POST' })
  return temporaryPassword
}
