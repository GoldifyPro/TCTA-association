import { isLive } from '../config'
import type { RegFormData } from '../types'
import { apiRequest } from './client'

const toSnake = (key: string) => key.replace(/[A-Z]/g, c => `_${c.toLowerCase()}`)

/**
 * Builds the multipart body for `POST /api/traders/applications/`: company
 * fields, `directors` as a JSON string, and one file per document as
 * `doc_<key>` (e.g. `doc_cert`, `doc_dir_id`).
 */
export function applicationFormData(data: RegFormData): FormData {
  const form = new FormData()
  form.append('company_name', data.companyName)
  form.append('brela_number', data.brelaNumber)
  form.append('tin_number', data.tinNumber)
  form.append('location', data.location)
  form.append('contact_phone', data.contactPhone)
  form.append('contact_email', data.contactEmail)
  form.append('directors', JSON.stringify(data.directors.filter(d => d.name || d.contact)))
  for (const [key, file] of Object.entries(data.files)) {
    form.append(`doc_${toSnake(key)}`, file, file.name)
  }
  return form
}

export async function submitApplication(data: RegFormData): Promise<void> {
  if (!isLive('applications')) return
  await apiRequest('/traders/applications/', { method: 'POST', body: applicationFormData(data), auth: false })
}
