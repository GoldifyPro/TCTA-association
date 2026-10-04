import { ApiError } from '../api/client'
import type {
  ApplicationDetail,
  ApplicationDocument,
  ApplicationDocumentKind,
  ApplicationStatusInfo,
  ApplicationSummary,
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
  }))
}

const base = {
  brelaNumber: '',
  tinNumber: '',
  location: '',
  contactPhone: '',
  contactEmail: '',
  rejectionReason: '',
  memberId: null,
  decidedAt: null,
  documentsSubmitted: 4,
  documentsRequired: 4,
  flags: [],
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
    documents: documents(false),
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
    documentsChecked: 4,
    directors: [{ id: 3, name: 'John Mwale', contact: '+255 876 543 210', hasPhoto: true }],
    documents: documents(true),
    history: [
      { at: '2026-09-10T14:00:00+03:00', author: 'Applicant', action: 'SUBMITTED', note: '' },
      { at: '2026-09-15T16:00:00+03:00', author: 'TCTA Admin', action: 'APPROVED', note: '' },
    ],
  },
]

const summaryOf = ({ applicationId, companyName, status, submittedAt, decidedAt, documentsSubmitted, documentsRequired, documentsChecked }: ApplicationDetail): ApplicationSummary => ({
  applicationId,
  companyName,
  status,
  submittedAt,
  decidedAt,
  documentsSubmitted,
  documentsRequired,
  documentsChecked,
})

const statusOf = (a: ApplicationDetail): ApplicationStatusInfo => ({
  applicationId: a.applicationId,
  companyName: a.companyName,
  status: a.status,
  submittedAt: a.submittedAt,
  rejectionReason: a.rejectionReason,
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

export function mockApplicationFile(): Blob {
  return new Blob(['Sample application document (demo mode).'], { type: 'text/plain' })
}
