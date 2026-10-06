import { ApiError } from '../api/client'
import type { AdminRenewalReceipt, MembershipState, NewReceipt, OfficePayment, RenewalStatus } from '../api/types'
import { todayISO } from '../lib/format'

// Renewal rules as the backend applies them (apps/traders/models.py), for demo mode.

const RENEWAL_WINDOW_DAYS = 60
const GRACE_DAYS = 30
export const DEMO_ANNUAL_FEE = 1_000_000

/** `2026-12-31` + 30 → `2027-01-30`, worked out in UTC so the viewer's timezone never shifts it. */
export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

/** The last day of a membership year starting on `start`: 2026-03-10 → 2027-03-09. */
export function oneYearFrom(start: string): string {
  const [year, month, day] = start.split('-').map(Number)
  if (month === 2 && day === 29) return `${year + 1}-02-28`
  return addDays(`${year + 1}-${start.slice(5)}`, -1)
}

export function membershipStateOf(validUntil: string, today = todayISO()): MembershipState {
  if (today > addDays(validUntil, GRACE_DAYS)) return 'LAPSED'
  if (today > validUntil) return 'GRACE'
  if (today >= addDays(validUntil, -RENEWAL_WINDOW_DAYS)) return 'RENEWAL_DUE'
  return 'CURRENT'
}

/** A year on from the current end if paid before it, otherwise a year from the payment. */
export function renewedUntil(validUntil: string, paidOn: string): string {
  const next = addDays(validUntil, 1)
  return oneYearFrom(next > paidOn ? next : paidOn)
}

// ── The signed-in demo member's own renewal ─────────────────────

let demoReceipts: RenewalStatus['receipts'] = []

export function mockRenewalStatus(memberId: string, validUntil: string): RenewalStatus {
  const state = membershipStateOf(validUntil)
  const waiting = demoReceipts.some(r => r.status === 'SUBMITTED')
  return {
    memberId,
    state,
    validUntil,
    renewalOpensOn: addDays(validUntil, -RENEWAL_WINDOW_DAYS),
    accessUntil: addDays(validUntil, GRACE_DAYS),
    annualFee: DEMO_ANNUAL_FEE,
    renewsUntil: renewedUntil(validUntil, todayISO()),
    canUpload: state !== 'CURRENT' && !waiting,
    receipts: demoReceipts,
  }
}

export function mockSubmitRenewal(memberId: string, validUntil: string, receipt: NewReceipt, at: string): RenewalStatus {
  const status = mockRenewalStatus(memberId, validUntil)
  if (status.state === 'CURRENT') throw new ApiError(`Renewal opens on ${status.renewalOpensOn}.`, 400)
  if (!status.canUpload) throw new ApiError('Your last receipt is still being checked. You will see the result here.', 400)
  const { file: _file, ...fields } = receipt
  demoReceipts = [{ id: Date.now(), ...fields, status: 'SUBMITTED', rejectionReason: '', submittedAt: at }, ...demoReceipts]
  return mockRenewalStatus(memberId, validUntil)
}

// ── Admins: receipts waiting on other members (demo) ────────────

export function demoRenewalReceipt(id: number, paidOn: string, submittedAt: string): AdminRenewalReceipt {
  return {
    id,
    method: 'MPESA',
    reference: 'QK7H2M9XPL',
    amount: DEMO_ANNUAL_FEE,
    paidOn,
    status: 'SUBMITTED',
    rejectionReason: '',
    submittedAt,
    name: 'mpesa-receipt.jpg',
    size: 182_000,
    reviewedAt: null,
    reviewedBy: null,
    duplicateReference: false,
    validUntil: null,
  }
}

export function officeReceipt(payment: OfficePayment, author: string, at: string): AdminRenewalReceipt {
  const { file, ...fields } = payment
  return {
    id: Date.now(),
    ...fields,
    status: 'SUBMITTED',
    rejectionReason: '',
    submittedAt: at,
    name: file?.name ?? '',
    size: file?.size ?? 0,
    reviewedAt: at,
    reviewedBy: author,
    duplicateReference: false,
    validUntil: null,
  }
}
