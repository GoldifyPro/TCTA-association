import { useState } from 'react'
import { ApiError } from '../api/client'
import { openClaimAttachment } from '../api/claims'
import type { ClaimAttachment } from '../api/types'
import { formatFileSize } from '../lib/files'

/** A claim's files as small buttons; clicking one opens it in a new tab. */
export default function AttachmentList({ attachments }: { attachments: ClaimAttachment[] }) {
  const [error, setError] = useState('')
  if (attachments.length === 0) return null

  const open = (attachment: ClaimAttachment) => {
    setError('')
    openClaimAttachment(attachment).catch((err: unknown) =>
      setError(err instanceof ApiError ? err.message : 'Could not open the file. Please try again.'),
    )
  }

  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {attachments.map(attachment => (
        <button
          key={attachment.id}
          type="button"
          onClick={() => open(attachment)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs bg-white"
          style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
        >
          📎 {attachment.name} <span style={{ color: '#746C64' }}>({formatFileSize(attachment.size)})</span>
        </button>
      ))}
      {error && (
        <p role="alert" className="w-full text-xs" style={{ color: '#991B1B' }}>
          {error}
        </p>
      )}
    </div>
  )
}
