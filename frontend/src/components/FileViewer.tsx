import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ApiError } from '../api/client'
import { saveFile } from '../lib/files'
import { DownloadIcon, ExternalIcon, FileIcon } from './Icons'
import PdfPages from './PdfPages'

type Loaded = { blob: Blob; url: string }

// The type the server sent decides; the name only when it sent none.
const isPdf = (blob: Blob, name: string) => (blob.type ? blob.type === 'application/pdf' : /\.pdf$/i.test(name))
const isImage = (blob: Blob, name: string) => (blob.type ? blob.type.startsWith('image/') : /\.(jpe?g|png)$/i.test(name))

const EXTENSIONS: Record<string, string> = { 'application/pdf': '.pdf', 'image/jpeg': '.jpg', 'image/png': '.png' }
/** "TANECU #5 sales catalogue" → "… .pdf": names given without an extension get one from the type. */
const withExtension = (name: string, blob: Blob) => (/\.\w{2,4}$/.test(name) ? name : name + (EXTENSIONS[blob.type] ?? ''))

const buttonClass = 'h-11 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2'
const outline = { border: '1px solid #C9BFB3', color: '#1B3D2B', backgroundColor: 'white' }

/**
 * Shows a private file inside the page, in the site's own look: PDFs as white pages (`PdfPages`), photos
 * and scans as images. Anything else, or a PDF that can't be read, gets Open and Download instead.
 * `load` fetches the file (with the signed-in user's access). Give each file its own `key` so the
 * viewer starts afresh when the file changes.
 */
export default function FileViewer({
  name,
  title,
  extra,
  load,
}: {
  /** The file name, used to recognise the type and when downloading. */
  name: string
  /** Shown in the toolbar, e.g. the document's label and file size. */
  title: ReactNode
  /** More toolbar buttons after Open and Download, e.g. Close. */
  extra?: ReactNode
  load: () => Promise<Blob>
}) {
  const [file, setFile] = useState<Loaded | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [pdfFailed, setPdfFailed] = useState(false)

  useEffect(() => {
    let url = ''
    let cancelled = false
    load().then(
      blob => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setFile({ blob, url })
      },
      (err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load this file.')
      },
    )
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
    // `load` is a new function on every render; a different file gets a new `key` instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

  const actions = file && (
    <div className="flex flex-wrap gap-2">
      <a href={file.url} target="_blank" rel="noopener noreferrer" className={buttonClass} style={outline}>
        <ExternalIcon />Open in new tab
      </a>
      <button onClick={() => saveFile(file.blob, withExtension(name, file.blob))} className={buttonClass} style={outline}>
        <DownloadIcon />Download
      </button>
    </div>
  )

  let body
  if (error) {
    body = (
      <div role="alert" className="m-auto text-center text-sm" style={{ color: '#991B1B' }}>
        <p className="mb-3">{error}</p>
        <button onClick={() => { setError(''); setAttempt(n => n + 1) }} className={buttonClass + ' mx-auto'} style={outline}>Try again</button>
      </div>
    )
  } else if (!file) {
    body = <p role="status" className="m-auto text-sm" style={{ color: '#746C64' }}>Loading…</p>
  } else if (isImage(file.blob, name)) {
    body = (
      <div className="w-full h-full flex p-4">
        <img src={file.url} alt={name} className="m-auto max-w-full max-h-full object-contain bg-white shadow" />
      </div>
    )
  } else if (isPdf(file.blob, name) && !pdfFailed) {
    body = <PdfPages blob={file.blob} name={name} onFail={() => setPdfFailed(true)} />
  } else {
    body = (
      <div className="m-auto my-4 max-w-xs text-center flex flex-col items-center gap-3 p-6 rounded-xl bg-white" style={{ border: '1px solid #E0D8CE' }}>
        <span style={{ color: '#1B3D2B' }}><FileIcon size={44} /></span>
        <p className="text-base font-bold" style={{ color: '#1B3D2B' }}>This file can't be shown here</p>
        <p className="text-sm" style={{ color: '#746C64' }}>
          {pdfFailed ? 'The PDF could not be read here. ' : ''}Open or download it to look at it.
        </p>
        <div className="w-full flex flex-col gap-2">
          <a href={file.url} target="_blank" rel="noopener noreferrer" className={buttonClass + ' text-white'} style={{ backgroundColor: '#1B3D2B' }}>
            <ExternalIcon />Open
          </a>
          <button onClick={() => saveFile(file.blob, name)} className={buttonClass} style={outline}>
            <DownloadIcon />Download
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-0 h-full">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3" style={{ borderBottom: '1px solid #E0D8CE' }}>
        <div className="flex-1 min-w-0">{title}</div>
        {actions}
        {extra}
      </div>
      <div className="flex-1 min-h-0 flex" style={{ backgroundColor: '#F1EEE9' }}>{body}</div>
    </div>
  )
}
