import { useState } from 'react'
import { getApplicationFile } from '../../api/applications'
import type { ApplicationDetail, ApplicationDocument } from '../../api/types'
import FileViewer from '../../components/FileViewer'
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '../../components/Icons'
import Modal from '../../components/Modal'
import { reviewItems } from './reviewItems'

const outline = { border: '1px solid #C9BFB3', color: '#1B3D2B', backgroundColor: 'white' }

/**
 * One file of an application, large: opened from a View button in the application window, which Close
 * returns to. Previous / Next step through the application's files; documents are ticked here.
 */
export default function FileView({
  application,
  startKey,
  canCheck,
  busy,
  error,
  onCheck,
  onClose,
}: {
  application: ApplicationDetail
  /** Which file to open first, e.g. `documents-3` (see `reviewItems`). */
  startKey: string
  /** Documents can be ticked while the application waits for review. */
  canCheck: boolean
  busy: boolean
  error: string
  /** Ticks or unticks a document; resolves true when it was saved. */
  onCheck: (document: ApplicationDocument, checked: boolean) => Promise<boolean>
  onClose: () => void
}) {
  const items = reviewItems(application)
  const [currentKey, setCurrentKey] = useState(startKey)
  const index = Math.max(0, items.findIndex(item => item.key === currentKey))
  const item = items[index]
  const go = (to: number) => items[to] && setCurrentKey(items[to].key)
  const document = item.document

  return (
    <Modal label={item.label} width="full" onClose={onClose}>
      <div className="flex-1 min-h-0">
        <FileViewer
          key={item.key}
          name={item.downloadName}
          load={() => getApplicationFile(item.kind, item.id)}
          title={
            <>
              <h2 className="text-base font-bold" style={{ color: '#1B3D2B' }}>{item.label}</h2>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" style={{ color: '#6B635B' }}>
                <span className="truncate max-w-full" title={item.detail}>{item.detail}</span>
                {item.sameFileAs.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full font-semibold" style={{ backgroundColor: '#FDF3DC', color: '#5C420B' }}>
                    Same file as {item.sameFileAs.join(', ')}
                  </span>
                )}
              </p>
            </>
          }
          extra={
            <button onClick={onClose} className="h-11 px-4 rounded-lg text-sm font-semibold" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
              Close
            </button>
          }
        />
      </div>

      {error && (
        <div role="alert" className="mx-4 mt-3 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
      )}
      <div className="flex flex-wrap items-center gap-3 px-4 md:px-5 py-3" style={{ borderTop: '1px solid #E0D8CE' }}>
        <button onClick={() => go(index - 1)} disabled={index === 0} className="h-11 px-3 rounded-lg text-sm font-semibold flex items-center gap-1" style={{ ...outline, opacity: index === 0 ? 0.5 : 1 }}>
          <ChevronLeftIcon />Previous
        </button>
        <span className="text-sm" style={{ color: '#6B635B' }}>{index + 1} of {items.length}</span>
        <button onClick={() => go(index + 1)} disabled={index === items.length - 1} className="h-11 px-3 rounded-lg text-sm font-semibold flex items-center gap-1" style={{ ...outline, opacity: index === items.length - 1 ? 0.5 : 1 }}>
          Next<ChevronRightIcon />
        </button>
        <div className="flex-1" />
        {document && (
          document.checkedAt ? (
            <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: '#1B6B3A' }}>
              <CheckIcon />Checked
              {canCheck && (
                <button onClick={() => onCheck(document, false)} disabled={busy} className="ml-1 h-11 px-3 rounded-lg text-sm font-semibold" style={outline}>
                  Uncheck
                </button>
              )}
            </span>
          ) : canCheck && (
            <button
              onClick={() => onCheck(document, true)}
              disabled={busy}
              className="w-full sm:w-auto h-11 px-5 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2"
              style={{ backgroundColor: '#1B3D2B', opacity: busy ? 0.7 : 1 }}
            >
              <CheckIcon />Mark checked
            </button>
          )
        )}
      </div>
    </Modal>
  )
}
