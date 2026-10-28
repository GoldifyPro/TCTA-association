import { useState } from 'react'
import Loaded from '../../../components/Loaded'
import { ApiError } from '../../../api/client'
import { downloadMyDocument, getMyDocument } from '../../../api/payments'
import { RESOURCES } from '../../../api/resources'
import type { MemberDocument } from '../../../api/types'
import { isLive } from '../../../config'
import FilePreviewModal from '../../../components/FilePreviewModal'
import { FileIcon } from '../../../components/Icons'
import { DOCUMENT_STATUS_LABELS } from '../../../lib/format'
import StatusBadge from '../StatusBadge'

function DocumentsView({ items }: { items: MemberDocument[] }) {
  const [error, setError] = useState('')
  const [previewing, setPreviewing] = useState<number | null>(null)
  const live = isLive('myDocuments')
  // Only documents the server still has can be shown (sample data: all of them).
  const files = items
    .map((doc, i) => ({ doc, key: String(i) }))
    .filter(({ doc }) => !live || doc.id)
    .map(({ doc, key }) => ({ key, label: doc.name, detail: doc.fileName, downloadName: doc.fileName, load: () => getMyDocument(doc) }))
  const handle = (action: Promise<void>) => {
    setError('')
    action.catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'Could not open the document.'))
  }
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
        Documents
      </h1>
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
      )}
      <div className="space-y-3">
        {items.map((doc, i) => (
          <div
            key={i}
            className="bg-white rounded-lg p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            style={{ border: '1px solid #E0D8CE' }}
          >
            <div className="flex items-center gap-4">
              <span style={{ color: '#1B3D2B' }}><FileIcon size={28} /></span>
              <div>
                <p className="text-sm font-medium" style={{ color: '#1A1714' }}>{doc.name}</p>
                <p className="text-xs" style={{ color: '#746C64' }}>{doc.fileName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={DOCUMENT_STATUS_LABELS[doc.status]} />
              <div className="flex gap-2">
                <button
                  onClick={() => setPreviewing(i)}
                  disabled={live && !doc.id}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#746C64' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#5A4F47')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#746C64')}
                >
                  Preview
                </button>
                <button
                  onClick={() => handle(downloadMyDocument(doc))}
                  disabled={live && !doc.id}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#1B3D2B' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {previewing !== null && (
        <FilePreviewModal files={files} startKey={String(previewing)} onClose={() => setPreviewing(null)} />
      )}
    </div>
  )
}

export default function DocumentsSection() {
  return <Loaded resource={RESOURCES.myDocuments}>{items => <DocumentsView items={items} />}</Loaded>
}
