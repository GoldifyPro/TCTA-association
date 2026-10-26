import { ApiError } from '../api/client'
import type {
  Activation,
  AdminReceipt,
  ApplicationDetail,
  ApplicationDocument,
  ApplicationDocumentKind,
  ApplicationStatusInfo,
  ApplicationSummary,
  NewReceipt,
  PaymentInstructions,
} from '../api/types'

const REQUIRED: ApplicationDocumentKind[] = ['CERT', 'TIN', 'LICENSE', 'DIRECTOR_ID']

function documents(checked: boolean, by = 'TCTA Admin'): ApplicationDocument[] {
  const names: Record<ApplicationDocumentKind, string> = {
    CERT: 'certificate-of-registration.pdf',
    TIN: 'tin-certificate.pdf',
    LICENSE: 'business-license.pdf',
    DIRECTOR_ID: 'director-id.jpg',
    OTHER: 'company-profile.pdf',
  }
  return REQUIRED.map((kind, i) => ({
    id: i + 1,
    kind,
    name: names[kind],
    size: 180_000 + i * 20_000,
    required: true,
    checkedAt: checked ? '2026-09-18T10:00:00+03:00' : null,
    checkedBy: checked ? by : null,
    sameFileAs: [],
  }))
}

// Demo payment details; admins edit them in Settings.
let demoPaymentSettings: PaymentInstructions = {
  registrationFee: 2_000_000,
  annualFee: 1_000_000,
  joiningTotal: 3_000_000,
  bankName: 'CRDB Bank',
  accountName: 'Tanzania Cashew Traders Association',
  accountNumber: '0150 2233 4455 00',
  branch: 'Mtwara',
  mobileMoney: 'M-Pesa: Lipa Namba 123456 (TCTA)',
  instructions: 'Keep your receipt until your membership is activated.',
}

export function mockPaymentSettings(): PaymentInstructions {
  return demoPaymentSettings
}

export function mockUpdatePaymentSettings(changes: Partial<PaymentInstructions>): PaymentInstructions {
  const next = { ...demoPaymentSettings, ...changes }
  demoPaymentSettings = { ...next, joiningTotal: next.registrationFee + next.annualFee }
  return demoPaymentSettings
}

const base = {
  brelaNumber: '',
  tinNumber: '',
  location: '',
  contactPhone: '',
  contactEmail: '',
  rejectionReason: '',
  memberId: null,
  activatedOn: null,
  decidedAt: null,
  documentsSubmitted: 4,
  documentsRequired: 4,
  receiptsPending: 0,
  flags: [],
  receipts: [] as AdminReceipt[],
  amountDue: 3_000_000,
  amountConfirmed: 0,
}

// Newest first, as the API returns them. Edits in demo mode are kept for the session.
const demoApplications: ApplicationDetail[] = [
  {
    ...base,
    applicationId: 'TCTA-APP-2026-00027',
    companyName: 'Premium Foods Inc',
    status: 'SUBMITTED',
    submittedAt: '2026-09-24T11:20:00+03:00',
    brelaNumber: '154-882-301',
    tinNumber: '128-445-990',
    location: 'Dar es Salaam',
    contactPhone: '+255 765 432 109',
    contactEmail: 'info@premiumfoods.co.tz',
    documentsChecked: 0,
    directors: [{ id: 1, name: 'Fatima Mohamed', contact: '+255 765 432 109', hasPhoto: true }],
    // The same scan sent as two documents, so demo mode shows the warning.
    documents: documents(false).map(doc =>
      doc.kind === 'CERT' ? { ...doc, name: 'scan.pdf', sameFileAs: ['Business License'] }
      : doc.kind === 'LICENSE' ? { ...doc, name: 'scan.pdf', sameFileAs: ['Certificate of Registration'] }
      : doc,
    ),
    flags: [{ kind: 'SAME_FILE', message: 'The same file was uploaded more than once (marked on the documents). Check each is the right one.' }],
    history: [{ at: '2026-09-24T11:20:00+03:00', author: 'Applicant', action: 'SUBMITTED', note: '' }],
  },
  {
    ...base,
    applicationId: 'TCTA-APP-2026-00026',
    companyName: 'Coastal Cashew Traders',
    status: 'APPROVED',
    submittedAt: '2026-09-15T09:05:00+03:00',
    decidedAt: '2026-09-18T10:30:00+03:00',
    brelaNumber: '149-220-118',
    tinNumber: '117-302-664',
    location: 'Mtwara',
    contactPhone: '+255 654 321 098',
    contactEmail: 'info@coastal.co.tz',
    documentsChecked: 4,
    directors: [{ id: 2, name: 'Ahmed Hassan', contact: '+255 654 321 098', hasPhoto: false }],
    documents: documents(true),
    history: [
      { at: '2026-09-15T09:05:00+03:00', author: 'Applicant', action: 'SUBMITTED', note: '' },
      { at: '2026-09-18T10:30:00+03:00', author: 'TCTA Admin', action: 'APPROVED', note: '' },
    ],
  },
  {
    ...base,
    applicationId: 'TCTA-APP-2026-00025',
    companyName: 'Global Traders Ltd',
    status: 'ACTIVATED',
    submittedAt: '2026-09-10T14:00:00+03:00',
    decidedAt: '2026-09-15T16:00:00+03:00',
    brelaNumber: '140-113-207',
    tinNumber: '109-876-543',
    location: 'Lindi',
    contactPhone: '+255 876 543 210',
    contactEmail: 'info@globaltraders.co.tz',
    memberId: 'TCTA-MEM-2026-00023',
    activatedOn: '2026-09-15',
    documentsChecked: 4,
    directors: [{ id: 3, name: 'John Mwale', contact: '+255 876 543 210', hasPhoto: true }],
    documents: documents(true),
    history: [
      { at: '2026-09-10T14:00:00+03:00', author: 'Applicant', action: 'SUBMITTED', note: '' },
      { at: '2026-09-15T16:00:00+03:00', author: 'TCTA Admin', action: 'APPROVED', note: '' },
    ],
  },
]

const summaryOf = ({ applicationId, companyName, status, submittedAt, decidedAt, documentsSubmitted, documentsRequired, documentsChecked, receipts, memberId, activatedOn, rejectionReason, contactEmail, tinNumber, brelaNumber }: ApplicationDetail): ApplicationSummary => ({
  applicationId,
  companyName,
  status,
  submittedAt,
  decidedAt,
  documentsSubmitted,
  documentsRequired,
  documentsChecked,
  receiptsPending: receipts.filter(r => r.status === 'SUBMITTED').length,
  memberId,
  activatedOn,
  rejectionReason,
  contactEmail,
  tinNumber,
  brelaNumber,
})

const statusOf = (a: ApplicationDetail): ApplicationStatusInfo => ({
  applicationId: a.applicationId,
  companyName: a.companyName,
  status: a.status,
  submittedAt: a.submittedAt,
  rejectionReason: a.rejectionReason,
  amountDue: demoPaymentSettings.joiningTotal,
  receipts: a.receipts.map(({ id, method, reference, amount, paidOn, status, rejectionReason, submittedAt }) => ({
    id,
    method,
    reference,
    amount,
    paidOn,
    status,
    rejectionReason,
    submittedAt,
  })),
})

function find(applicationId: string): ApplicationDetail {
  const application = demoApplications.find(a => a.applicationId === applicationId)
  if (!application) throw new ApiError('The requested item was not found.', 404)
  return application
}

function save(updated: ApplicationDetail): ApplicationDetail {
  demoApplications[demoApplications.findIndex(a => a.applicationId === updated.applicationId)] = updated
  return updated
}

export function mockApplicationSummaries(): ApplicationSummary[] {
  return demoApplications.map(summaryOf)
}

export function mockSubmitApplication(companyName: string, contactEmail: string, at: string): ApplicationStatusInfo {
  const number = 25 + demoApplications.length
  const application: ApplicationDetail = {
    ...base,
    applicationId: `TCTA-APP-2026-${String(number).padStart(5, '0')}`,
    companyName,
    contactEmail: contactEmail.toLowerCase(),
    status: 'SUBMITTED',
    submittedAt: at,
    documentsChecked: 0,
    directors: [],
    documents: documents(false),
    history: [{ at, author: 'Applicant', action: 'SUBMITTED', note: '' }],
  }
  demoApplications.unshift(application)
  return statusOf(application)
}

const normalised = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '')

export function mockApplicationStatus(email: string, by: { applicationId: string } | { tinNumber: string }): ApplicationStatusInfo {
  const application = demoApplications.find(
    a =>
      a.contactEmail === email.trim().toLowerCase() &&
      ('applicationId' in by
        ? a.applicationId.toLowerCase() === by.applicationId.trim().toLowerCase()
        : normalised(a.tinNumber) === normalised(by.tinNumber)),
  )
  if (!application) throw new ApiError('No application matches those details.', 404)
  return statusOf(application)
}

export function mockApplicationDetail(applicationId: string): ApplicationDetail {
  return find(applicationId)
}

export function mockCheckDocument(applicationId: string, documentId: number, checked: boolean, author: string, at: string): ApplicationDetail {
  const application = find(applicationId)
  const docs = application.documents.map(d =>
    d.id === documentId ? { ...d, checkedAt: checked ? at : null, checkedBy: checked ? author : null } : d,
  )
  const changed = application.documents.find(d => d.id === documentId)!
  return save({
    ...application,
    documents: docs,
    documentsChecked: docs.filter(d => d.required && d.checkedAt).length,
    history: [...application.history, { at, author, action: checked ? 'DOCUMENT_CHECKED' : 'DOCUMENT_UNCHECKED', note: changed.name }],
  })
}

export function mockDecideApplication(applicationId: string, decision: 'APPROVED' | 'REJECTED', reason: string, author: string, at: string): ApplicationDetail {
  const application = find(applicationId)
  if (decision === 'APPROVED' && application.documentsChecked < application.documentsRequired) {
    throw new ApiError('Check every required document before approving.', 400)
  }
  if (decision === 'REJECTED' && !reason.trim()) throw new ApiError('Give a reason; the applicant will see it.', 400)
  return save({
    ...application,
    status: decision,
    decidedAt: at,
    rejectionReason: decision === 'REJECTED' ? reason.trim() : '',
    history: [...application.history, { at, author, action: decision, note: decision === 'REJECTED' ? reason.trim() : '' }],
  })
}

let nextReceiptId = 1

export function mockSubmitReceipt(applicationId: string, email: string, receipt: NewReceipt, at: string): ApplicationStatusInfo {
  const application = demoApplications.find(
    a => a.applicationId.toLowerCase() === applicationId.toLowerCase() && a.contactEmail === email.trim().toLowerCase(),
  )
  if (!application) throw new ApiError('No application matches those details.', 404)
  if (application.status !== 'APPROVED') throw new ApiError('Receipts can only be uploaded once the application is approved.', 400)
  const { file, ...fields } = receipt
  const added: AdminReceipt = {
    id: nextReceiptId++,
    ...fields,
    status: 'SUBMITTED',
    rejectionReason: '',
    submittedAt: at,
    name: file.name,
    size: file.size,
    reviewedAt: null,
    reviewedBy: null,
    duplicateReference: demoApplications.some(a => a.receipts.some(r => r.reference.toLowerCase() === fields.reference.toLowerCase())),
    sameFileAs: [],
  }
  const note = `${fields.reference}, TZS ${fields.amount.toLocaleString('en-US')}`
  return statusOf(
    save({
      ...application,
      receipts: [...application.receipts, added],
      history: [...application.history, { at, author: 'Applicant', action: 'RECEIPT_SUBMITTED', note }],
    }),
  )
}

export function mockReviewReceipt(applicationId: string, receiptId: number, decision: 'CONFIRMED' | 'REJECTED', reason: string, author: string, at: string): ApplicationDetail {
  const application = find(applicationId)
  if (decision === 'REJECTED' && !reason.trim()) throw new ApiError('Give a reason; the applicant will see it.', 400)
  const receipts = application.receipts.map(r =>
    r.id === receiptId ? { ...r, status: decision, rejectionReason: reason.trim(), reviewedAt: at, reviewedBy: author } : r,
  )
  const receipt = receipts.find(r => r.id === receiptId)!
  return save({
    ...application,
    receipts,
    amountConfirmed: receipts.filter(r => r.status === 'CONFIRMED').reduce((sum, r) => sum + r.amount, 0),
    history: [
      ...application.history,
      { at, author, action: decision === 'CONFIRMED' ? 'RECEIPT_CONFIRMED' : 'RECEIPT_REJECTED', note: receipt.reference },
    ],
  })
}

export function mockActivate(applicationId: string, author: string, at: string): Activation {
  const application = find(applicationId)
  if (application.amountConfirmed < demoPaymentSettings.joiningTotal) {
    throw new ApiError(`Confirm payments of at least TZS ${demoPaymentSettings.joiningTotal.toLocaleString('en-US')} first.`, 400)
  }
  const memberId = `TCTA-MEM-2026-000${30 + demoApplications.indexOf(application)}`
  const activated = save({
    ...application,
    status: 'ACTIVATED',
    memberId,
    activatedOn: at.slice(0, 10),
    history: [...application.history, { at, author, action: 'ACTIVATED', note: memberId }],
  })
  return { application: activated, memberId, temporaryPassword: 'Demo-Pass-2026' }
}

/** Demo only: approves the visitor's own sample application, or picks the sample approved one. */
export function mockSimulateApproval(applicationId: string | null): { info: ApplicationStatusInfo; email: string } {
  const application = applicationId ? find(applicationId) : demoApplications.find(a => a.applicationId === 'TCTA-APP-2026-00026')!
  const approved = save({ ...application, status: 'APPROVED', documentsChecked: application.documentsRequired })
  return { info: statusOf(approved), email: approved.contactEmail }
}

export function mockApplicationFile(): Blob {
  return new Blob(['Sample application document (demo mode).'], { type: 'text/plain' })
}
