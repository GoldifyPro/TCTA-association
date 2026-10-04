import { useId, useState, type ReactNode } from 'react'
import { ACCEPTED_FILES, formatFileSize, MAX_FILES_PER_UPLOAD, validateFile } from '../lib/files'

/**
 * Picks evidence files (PDF, JPEG, PNG, up to 10MB each, at most 5). Clicking `children` opens the
 * file dialog (it is the input's label); the chosen files are listed underneath with a remove button.
 */
export default function FilePicker({
  files,
  onChange,
  children,
}: {
  files: File[]
  onChange: (files: File[]) => void
  children: ReactNode
}) {
  const inputId = useId()
  const [error, setError] = useState('')

  const add = (picked: File[]) => {
    const invalid = picked.map(file => [file, validateFile(file)] as const).find(([, problem]) => problem)
    if (invalid) {
      setError(`${invalid[0].name}: ${invalid[1]}`)
      return
    }
    if (files.length + picked.length > MAX_FILES_PER_UPLOAD) {
      setError(`Attach at most ${MAX_FILES_PER_UPLOAD} files.`)
      return
    }
    setError('')
    onChange([...files, ...picked])
  }

  return (
    <div>
      <input
        id={inputId}
        type="file"
        multiple
        accept={ACCEPTED_FILES}
        // Visually hidden but still focusable, so keyboard users can open the dialog.
        className="sr-only peer"
        data-testid="file-input"
        onChange={e => {
          add(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      <label htmlFor={inputId} className="block cursor-pointer rounded-lg peer-focus-visible:ring-2 peer-focus-visible:ring-[#1B3D2B]">
        {children}
      </label>
      {files.length > 0 && (
        <ul className="mt-2 space-y-1">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex items-center justify-between text-xs px-3 py-1.5 rounded" style={{ backgroundColor: '#F7F5F0', color: '#3D3830' }}>
              <span>
                📎 {file.name} <span style={{ color: '#746C64' }}>({formatFileSize(file.size)})</span>
              </span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onChange(files.filter((_, j) => j !== i))} style={{ color: '#746C64' }}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium" style={{ color: '#991B1B' }}>
          {error}
        </p>
      )}
    </div>
  )
}
