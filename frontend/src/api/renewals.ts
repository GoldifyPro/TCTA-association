import { isLive } from '../config'
import { nowISODateTime } from '../lib/format'
import { mockRecordRenewal, mockReviewRenewal, MOCK_MEMBER_PROFILE } from '../mocks/traders'
import { mockSubmitRenewal } from '../mocks/renewals'
import { apiRequest } from './client'
import type { MemberDetail, NewReceipt, OfficePayment, RenewalStatus } from './types'

// Membership renewal. The member's side follows `myRenewal`, the admin's follows `traders`.
// `author` (the signed-in admin's name) is only used for sample data.

function receiptForm(receipt: NewReceipt | OfficePayment): FormData {
  const form = new FormData()
  form.append('method', receipt.method)
  form.append('reference', receipt.reference)
  form.append('amount', String(receipt.amount))
  form.append('paid_on', receipt.paidOn)
  if (receipt.file) form.append('file', receipt.file, receipt.file.name)
  return form
}

/** A member uploads the receipt for this year's fee. Returns their renewal status with the receipt listed. */
export function submitRenewal(receipt: NewReceipt): Promise<RenewalStatus> {
  if (!isLive('myRenewal')) {
    return Promise.resolve().then(() => mockSubmitRenewal(MOCK_MEMBER_PROFILE.memberId, MOCK_MEMBER_PROFILE.validUntil, receipt, nowISODateTime()))
  }
  return apiRequest<RenewalStatus>('/payments/renewal/', { method: 'POST', body: receiptForm(receipt) })
}

const memberPath = (memberId: string) => `/traders/${encodeURIComponent(memberId)}/renewals/`

/** Confirming adds a year to the membership; a rejection reason is shown to the member. */
export function reviewRenewal(
  memberId: string,
  receiptId: number,
  decision: 'CONFIRMED' | 'REJECTED',
  reason: string,
  author: string,
): Promise<MemberDetail> {
  if (!isLive('traders')) return Promise.resolve().then(() => mockReviewRenewal(memberId, receiptId, decision, reason, author, nowISODateTime()))
  const action = decision === 'CONFIRMED' ? 'confirm' : 'reject'
  return apiRequest<MemberDetail>(`${memberPath(memberId)}${receiptId}/${action}/`, {
    method: 'POST',
    body: decision === 'REJECTED' ? { reason } : undefined,
  })
}

/** An annual fee paid at the office: recorded as confirmed, so the membership is extended at once. */
export function recordRenewal(memberId: string, payment: OfficePayment, author: string): Promise<MemberDetail> {
  if (!isLive('traders')) return Promise.resolve().then(() => mockRecordRenewal(memberId, payment, author, nowISODateTime()))
  return apiRequest<MemberDetail>(memberPath(memberId), { method: 'POST', body: receiptForm(payment) })
}
