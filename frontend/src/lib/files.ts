// Upload rules shared by registration documents and claim evidence; the backend checks the same.
export const MAX_FILE_BYTES = 10 * 1024 * 1024
export const MAX_FILES_PER_UPLOAD = 5
export const ACCEPTED_FILES = '.pdf,.jpg,.jpeg,.png'
const ALLOWED_FILE = /\.(pdf|jpe?g|png)$/i

export function validateFile(file: File): string | null {
  if (!ALLOWED_FILE.test(file.name)) return 'Only PDF, JPEG or PNG files are accepted.'
  if (file.size > MAX_FILE_BYTES) return 'This file is larger than 10MB.'
  return null
}

/** `2400` → `2 KB`, `3500000` → `3.3 MB` */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Shows a file in a new tab. The tab is opened straight away, while the click still counts as the
 * user's action (browsers block pop-ups opened later), and pointed at the file once it has loaded.
 */
export async function openInNewTab(load: () => Promise<Blob>): Promise<void> {
  const tab = window.open('', '_blank')
  try {
    const url = URL.createObjectURL(await load())
    if (tab) tab.location.href = url
    else window.location.assign(url)
    // Long enough for the tab to load it; the browser frees it when the page closes anyway.
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (err) {
    tab?.close()
    throw err
  }
}

/** Saves a downloaded file (e.g. an export) under the given name. */
export function saveFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const ACCEPTED_PHOTOS = '.jpg,.jpeg,.png'

/** Director photos: JPEG or PNG up to 5MB (the backend checks the same). */
export function validatePhoto(file: File): string | null {
  if (!/\.(jpe?g|png)$/i.test(file.name)) return 'Only JPEG or PNG photos are accepted.'
  if (file.size > MAX_PHOTO_BYTES) return 'This photo is larger than 5MB.'
  return null
}
