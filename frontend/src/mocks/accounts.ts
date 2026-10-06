import { ApiError } from '../api/client'
import type { Payment, StaffChanges, StaffUser } from '../api/types'

export const MOCK_MEMBER_PAYMENTS: Payment[] = [
  { reference: 'PAY-2026-REG-001', type: 'REGISTRATION_FEE', amountTzs: 2000000, status: 'SUCCESS', paidAt: '2026-09-25' },
  { reference: 'PAY-2026-ANN-001', type: 'ANNUAL_FEE', amountTzs: 1000000, status: 'SUCCESS', paidAt: '2026-09-25' },
]

const staff = (id: number, firstName: string, lastName: string, email: string, staffRole: StaffUser['staffRole'], isYou = false): StaffUser => ({
  id, firstName, lastName, name: `${firstName} ${lastName}`, email, staffRole, status: 'ACTIVE', lastLogin: '2026-10-04T08:15:00+03:00', isYou,
})

const staffUsers: StaffUser[] = [
  staff(1, 'John', 'Mwale', 'john@tcta.co.tz', 'ADMIN', true),
  staff(2, 'Sarah', 'Mkumbwa', 'sarah@tcta.co.tz', 'MANAGER'),
  staff(3, 'David', 'Khambi', 'david@tcta.co.tz', 'EDITOR'),
]

export const mockStaffUsers = () => staffUsers.map(s => ({ ...s }))

function checkEmail(email: string, id: number | null) {
  if (staffUsers.some(s => s.id !== id && s.email.toLowerCase() === email.trim().toLowerCase())) {
    throw new ApiError('Another account already uses this email.', 400)
  }
}

export function mockAddStaff(changes: StaffChanges): { staff: StaffUser; temporaryPassword: string } {
  if (!changes.firstName.trim()) throw new ApiError("Enter the person's name.", 400)
  checkEmail(changes.email, null)
  const added: StaffUser = {
    ...changes,
    id: Math.max(0, ...staffUsers.map(s => s.id)) + 1,
    name: `${changes.firstName.trim()} ${changes.lastName.trim()}`.trim(),
    email: changes.email.trim().toLowerCase(),
    status: 'ACTIVE',
    lastLogin: null,
    isYou: false,
  }
  staffUsers.push(added)
  return { staff: { ...added }, temporaryPassword: 'Demo-Pass-2026' }
}

export function mockUpdateStaff(id: number, changes: Partial<StaffChanges> & { isActive?: boolean }): StaffUser {
  const current = staffUsers.find(s => s.id === id)
  if (!current) throw new ApiError('Not found.', 404)
  if (changes.email !== undefined) checkEmail(changes.email, id)
  if (changes.isActive === false && current.isYou) throw new ApiError('You cannot revoke your own access.', 400)
  const { isActive, ...fields } = changes
  Object.assign(current, fields)
  current.name = `${current.firstName} ${current.lastName}`.trim()
  if (isActive !== undefined) current.status = isActive ? 'ACTIVE' : 'REVOKED'
  return { ...current }
}
