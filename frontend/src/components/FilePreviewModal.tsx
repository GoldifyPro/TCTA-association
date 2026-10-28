import { useState } from 'react'
import FileViewer from './FileViewer'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons'
import Modal from './Modal'

export interface PreviewFile {
  key: string
  label: string
  /** The line under the label, e.g. the file name. */
  detail: string
  /** The name it is saved under when downloaded. */
  downloadName: string
  load: () => Promise<Blob>
}

const outline = { border: '1px solid #C9BFB3', color: '#1B3D2B', backgroundColor: 'white' }

/** A file shown large in a window (`FileViewer`), with Previous / Next through the others and Close. */
export default function FilePreviewModal({ files, startKey, onClose }: { files: PreviewFile[]; startKey: string; onClose: () => void }) {
  const [currentKey, setCurrentKey] = useState(startKey)
  const index = Math.max(0, files.findIndex(file => file.key === currentKey))
  const file = files[index]
  const go = (to: number) => files[to] && setCurrentKey(files[to].key)

  return (
    <Modal label={file.label} width="full" onClose={onClose}>
      <div className="flex-1 min-h-0">
        <FileViewer
          key={file.key}
          name={file.downloadName}
          load={file.load}
          title={
            <>
              <h2 className="text-base font-bold" style={{ color: '#1B3D2B' }}>{file.label}</h2>
              <p className="text-xs truncate" style={{ color: '#6B635B' }} title={file.detail}>{file.detail}</p>
            </>
          }
          extra={
            <button onClick={onClose} className="h-11 px-4 rounded-lg text-sm font-semibold" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
              Close
            </button>
          }
        />
      </div>
      {files.length > 1 && (
        <div className="flex items-center gap-3 px-4 md:px-5 py-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button onClick={() => go(index - 1)} disabled={index === 0} className="h-11 px-3 rounded-lg text-sm font-semibold flex items-center gap-1" style={{ ...outline, opacity: index === 0 ? 0.5 : 1 }}>
            <ChevronLeftIcon />Previous
          </button>
          <span className="text-sm" style={{ color: '#6B635B' }}>{index + 1} of {files.length}</span>
          <button onClick={() => go(index + 1)} disabled={index === files.length - 1} className="h-11 px-3 rounded-lg text-sm font-semibold flex items-center gap-1" style={{ ...outline, opacity: index === files.length - 1 ? 0.5 : 1 }}>
            Next<ChevronRightIcon />
          </button>
        </div>
      )}
    </Modal>
  )
}
