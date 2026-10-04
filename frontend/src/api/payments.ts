import { isLive } from '../config'
import { nowISODateTime } from '../lib/format'
import { openInNewTab, saveFile } from '../lib/files'
import {
  mockActivate,
  mockPaymentSettings,
  mockReviewReceipt,
  mockSubmitReceipt,
  mockUpdatePaymentSettings,
} from '../mocks/applications'
import { apiBlob, apiRequest } from './client'
import type { Activation, ApplicationDetail, ApplicationStatusInfo, MemberDocument, NewReceipt, PaymentInstructions } from './types'

// The payment step of a membership application; live together with `applications`.
// `author` (the signed-in admin's name) is only used for sample data.

export function getPaymentInstructions(signal?: AbortSignal): Promise<PaymentInstructions> {
  if (!isLive('applications')) return Promise.resolve(mockPaymentSettings())
  return apiRequest<PaymentInstructions>('/payments/settings/', { signal, auth: false })
}

/** Admins edit the fees and account details from Settings. */
export function updatePaymentInstructions(changes: Partial<PaymentInstructions>): Promise<PaymentInstructions> {
  if (!isLive('applications')) return Promise.resolve(mockUpdatePaymentSettings(changes))
  const { joiningTotal: _total, ...body } = changes
  return apiRequest<PaymentInstructions>('/payments/settings/', { method: 'PATCH', body })
}

/** An approved applicant uploads a receipt (no login). Returns their updated status, with the receipt listed. */
export function submitReceipt(applicationId: string, email: string, receipt: NewReceipt): Promise<ApplicationStatusInfo> {
  if (!isLive('applications')) return Promise.resolve().then(() => mockSubmitReceipt(applicationId, email, receipt, nowISODateTime()))
  const form = new FormData()
  form.append('application_id', applicationId)
  form.append('email', email)
  form.append('method', receipt.method)
  form.append('reference', receipt.reference)
  form.append('amount', String(receipt.amount))
  form.append('paid_on', receipt.paidOn)
  form.append('file', receipt.file, receipt.file.name)
  return apiRequest<ApplicationStatusInfo>('/traders/applications/receipts/', { method: 'POST', body: form, auth: false })
}

const applicationPath = (applicationId: string) => `/traders/applications/${encodeURIComponent(applicationId)}/`

/** The admin checked whether the money arrived. A rejection reason is shown to the applicant. */
export function reviewReceipt(
  applicationId: string,
  receiptId: number,
  decision: 'CONFIRMED' | 'REJECTED',
  reason: string,
  author: string,
): Promise<ApplicationDetail> {
  if (!isLive('applications')) {
    return Promise.resolve().then(() => mockReviewReceipt(applicationId, receiptId, decision, reason, author, nowISODateTime()))
  }
  const action = decision === 'CONFIRMED' ? 'confirm' : 'reject'
  return apiRequest<ApplicationDetail>(`${applicationPath(applicationId)}receipts/${receiptId}/${action}/`, {
    method: 'POST',
    body: decision === 'REJECTED' ? { reason } : undefined,
  })
}

/** Fees paid in full: creates the member account. The temporary password in the result is shown once. */
export function activateApplication(applicationId: string, author: string): Promise<Activation> {
  if (!isLive('applications')) return Promise.resolve().then(() => mockActivate(applicationId, author, nowISODateTime()))
  return apiRequest<Activation>(`${applicationPath(applicationId)}activate/`, { method: 'POST' })
}

const documentBlob = (doc: MemberDocument) =>
  isLive('myDocuments') && doc.id
    ? apiBlob(`/traders/me/documents/${doc.id}/`)
    : Promise.resolve(new Blob([`${doc.name} (demo mode)`], { type: 'text/plain' }))

/** A member opens one of their own application documents. */
export function openMyDocument(doc: MemberDocument): Promise<void> {
  return openInNewTab(() => documentBlob(doc))
}

export async function downloadMyDocument(doc: MemberDocument): Promise<void> {
  saveFile(await documentBlob(doc), doc.fileName || `${doc.name}.pdf`)
}
