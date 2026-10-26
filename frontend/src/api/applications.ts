import { isLive } from '../config'
import { openInNewTab } from '../lib/files'
import { nowISODateTime } from '../lib/format'
import {
  mockApplicationDetail,
  mockApplicationFile,
  mockApplicationStatus,
  mockCheckDocument,
  mockDecideApplication,
  mockSimulateApproval,
  mockSubmitApplication,
} from '../mocks/applications'
import type { RegFormData } from '../types'
import { apiBlob, apiRequest } from './client'
import type { ApplicationDetail, ApplicationStatusInfo } from './types'

// Everything here is live together with `applications`. `author` (the signed-in admin's name) is only used for sample data.

const toSnake = (key: string) => key.replace(/[A-Z]/g, c => `_${c.toLowerCase()}`)

/**
 * Builds the multipart body for `POST /api/traders/applications/`: company
 * fields, `directors` as a JSON string, one file per document as `doc_<key>`
 * (e.g. `doc_cert`, `doc_dir_id`) and director photos as `director_photo_<n>`.
 */
export function applicationFormData(data: RegFormData): FormData {
  const form = new FormData()
  form.append('company_name', data.companyName)
  form.append('brela_number', data.brelaNumber)
  form.append('tin_number', data.tinNumber)
  form.append('location', data.location)
  form.append('contact_phone', data.contactPhone)
  form.append('contact_email', data.contactEmail)
  const directors = data.directors.filter(d => d.name || d.contact)
  form.append('directors', JSON.stringify(directors.map(({ name, contact }) => ({ name, contact }))))
  directors.forEach((director, i) => {
    if (director.photo) form.append(`director_photo_${i}`, director.photo, director.photo.name)
  })
  for (const [key, file] of Object.entries(data.files)) {
    form.append(`doc_${toSnake(key)}`, file, file.name)
  }
  return form
}

/** Submits the Registration form (no login). Returns the new application's number and status. */
export function submitApplication(data: RegFormData): Promise<ApplicationStatusInfo> {
  if (!isLive('applications')) return Promise.resolve(mockSubmitApplication(data.companyName, data.contactEmail, nowISODateTime()))
  return apiRequest<ApplicationStatusInfo>('/traders/applications/', { method: 'POST', body: applicationFormData(data), auth: false })
}

/** An applicant looks up their application (no login): their email plus the application number or, if lost, their TIN. */
export function checkApplicationStatus(email: string, by: { applicationId: string } | { tinNumber: string }): Promise<ApplicationStatusInfo> {
  if (!isLive('applications')) return Promise.resolve().then(() => mockApplicationStatus(email, by))
  return apiRequest<ApplicationStatusInfo>('/traders/applications/status/', {
    method: 'POST',
    body: { email, ...by },
    auth: false,
  })
}

const applicationPath = (applicationId: string) => `/traders/applications/${encodeURIComponent(applicationId)}/`

export function getApplication(applicationId: string, signal?: AbortSignal): Promise<ApplicationDetail> {
  if (!isLive('applications')) return Promise.resolve().then(() => mockApplicationDetail(applicationId))
  return apiRequest<ApplicationDetail>(applicationPath(applicationId), { signal })
}

export function checkDocument(applicationId: string, documentId: number, checked: boolean, author: string): Promise<ApplicationDetail> {
  if (!isLive('applications')) return Promise.resolve(mockCheckDocument(applicationId, documentId, checked, author, nowISODateTime()))
  return apiRequest<ApplicationDetail>(`${applicationPath(applicationId)}documents/${documentId}/check/`, {
    method: 'POST',
    body: { checked },
  })
}

export function approveApplication(applicationId: string, author: string): Promise<ApplicationDetail> {
  if (!isLive('applications')) return Promise.resolve().then(() => mockDecideApplication(applicationId, 'APPROVED', '', author, nowISODateTime()))
  return apiRequest<ApplicationDetail>(`${applicationPath(applicationId)}approve/`, { method: 'POST' })
}

/** The reason is shown to the applicant when they check their status. */
export function rejectApplication(applicationId: string, reason: string, author: string): Promise<ApplicationDetail> {
  if (!isLive('applications')) return Promise.resolve().then(() => mockDecideApplication(applicationId, 'REJECTED', reason, author, nowISODateTime()))
  return apiRequest<ApplicationDetail>(`${applicationPath(applicationId)}reject/`, { method: 'POST', body: { reason } })
}

/** Sample-data mode only: the prototype's "simulate approval" button. */
export function simulateApproval(applicationId: string | null): { info: ApplicationStatusInfo; email: string } | null {
  return isLive('applications') ? null : mockSimulateApproval(applicationId)
}

/** A submitted document, a director's photo or a payment receipt, for the admin's document viewer. */
export function getApplicationFile(kind: 'documents' | 'photos' | 'receipts', id: number): Promise<Blob> {
  return isLive('applications') ? apiBlob(`/traders/applications/${kind}/${id}/`) : Promise.resolve(mockApplicationFile())
}

/** Opens one of those files in a new tab. */
export function openApplicationFile(kind: 'documents' | 'photos' | 'receipts', id: number): Promise<void> {
  return openInNewTab(() => getApplicationFile(kind, id))
}
