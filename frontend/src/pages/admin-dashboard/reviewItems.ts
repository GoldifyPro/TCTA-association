import type { ApplicationDetail, ApplicationDocument } from '../../api/types'
import { formatFileSize } from '../../lib/files'
import { APPLICATION_DOCUMENT_LABELS, formatTzs } from '../../lib/format'

/** A file the admin can look at: a document, a director's photo or a payment receipt. */
export interface ReviewItem {
  key: string
  kind: 'documents' | 'photos' | 'receipts'
  id: number
  label: string
  /** The line under the label: file name and size, or the director's name. */
  detail: string
  /** The name it is saved under when downloaded. */
  downloadName: string
  sameFileAs: string[]
  /** Documents only: they are ticked as checked. */
  document?: ApplicationDocument
}

/** Every file of an application, in the order the viewer steps through them: documents, photos, receipts. */
export function reviewItems(application: ApplicationDetail): ReviewItem[] {
  return [
    ...application.documents.map(document => ({
      key: `documents-${document.id}`,
      kind: 'documents' as const,
      id: document.id,
      label: APPLICATION_DOCUMENT_LABELS[document.kind] + (document.required ? '' : ' (optional)'),
      detail: `${document.name} · ${formatFileSize(document.size)}`,
      downloadName: document.name,
      sameFileAs: document.sameFileAs,
      document,
    })),
    ...application.directors.filter(director => director.hasPhoto).map(director => ({
      key: `photos-${director.id}`,
      kind: 'photos' as const,
      id: director.id,
      label: 'Director photo',
      detail: director.name,
      downloadName: `${director.name} photo`,
      sameFileAs: [],
    })),
    ...application.receipts.filter(receipt => receipt.name).map(receipt => ({
      key: `receipts-${receipt.id}`,
      kind: 'receipts' as const,
      id: receipt.id,
      label: `Receipt: ${formatTzs(receipt.amount)}`,
      detail: `${receipt.name} · ${formatFileSize(receipt.size)}`,
      downloadName: receipt.name,
      sameFileAs: receipt.sameFileAs ?? [],
    })),
  ]
}
