import type { Payment, StaffUser } from '../api/types'

export const MOCK_MEMBER_PAYMENTS: Payment[] = [
  { reference: 'PAY-2026-REG-001', type: 'REGISTRATION_FEE', amountTzs: 2000000, status: 'SUCCESS', paidAt: '2026-09-25' },
  { reference: 'PAY-2026-ANN-001', type: 'ANNUAL_FEE', amountTzs: 1000000, status: 'SUCCESS', paidAt: '2026-09-25' },
]

export const MOCK_STAFF_USERS: StaffUser[] = [
  { name: 'John Mwale', email: 'john@tcta.or.tz', role: 'ADMIN', status: 'ACTIVE' },
  { name: 'Sarah Mkumbwa', email: 'sarah@tcta.or.tz', role: 'MANAGER', status: 'ACTIVE' },
  { name: 'David Khambi', email: 'david@tcta.or.tz', role: 'EDITOR', status: 'ACTIVE' },
]
