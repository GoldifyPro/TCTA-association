import { useId, useState } from 'react'
import { downloadAuctionTemplate, importAuctions } from '../../api/auctions'
import { ApiError } from '../../api/client'
import type { AuctionImportRow } from '../../api/types'
import { formatDateShort, formatTonnes } from '../../lib/format'

const headingStyle = { color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }
const th = 'px-3 py-2 text-left text-xs font-semibold'
const td = 'px-3 py-2 text-xs align-top'

function RowStatus({ row }: { row: AuctionImportRow }) {
  if (row.ready) return <span style={{ color: '#1B3D2B', fontWeight: 600 }}>Ready</span>
  if (row.duplicate) return <span style={{ color: '#746C64' }}>Already scheduled — skipped</span>
  return (
    <ul style={{ color: '#991B1B' }}>
      {row.problems.map(problem => <li key={problem}>{problem}</li>)}
    </ul>
  )
}

/**
 * Upload a timetable as Excel or CSV: check the file (a preview with each row's problems), then add
 * the ready rows as scheduled auctions. Rows with problems are left out until the file is fixed.
 */
export default function ImportTimetableModal({ onImported, onClose }: { onImported: () => void; onClose: () => void }) {
  const inputId = useId()
  const [file, setFile] = useState<File | null>(null)
  const [rows, setRows] = useState<AuctionImportRow[] | null>(null)
  const [created, setCreated] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const ready = rows?.filter(row => row.ready).length ?? 0
  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not read the file. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  const check = () => file && run(async () => setRows((await importAuctions(file, false)).rows))
  const confirm = () =>
    file &&
    run(async () => {
      const result = await importAuctions(file, true)
      setRows(result.rows)
      setCreated(result.created)
      onImported()
    })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div role="dialog" aria-label="Upload Timetable" className="bg-white rounded-lg max-w-3xl w-full max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <h2 className="text-xl font-bold mb-2" style={headingStyle}>Upload Timetable</h2>
          <p className="text-sm mb-6" style={{ color: '#746C64' }}>
            One auction per row, in Excel (.xlsx) or CSV, with the template's headings. You'll see every row before anything is added.
          </p>

          {created !== null ? (
            <div role="status" className="rounded p-4 text-sm" style={{ backgroundColor: '#F7F5F0', borderLeft: '3px solid #C49228', color: '#1B3D2B' }}>
              {created === 1 ? '1 auction added' : `${created} auctions added`} to Upcoming Auctions.
              {rows && rows.length > created && ` ${rows.length - created} row${rows.length - created === 1 ? '' : 's'} left out (see below).`}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <button
                type="button"
                onClick={() => run(downloadAuctionTemplate)}
                className="px-4 py-2 rounded text-xs font-semibold"
                style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
              >
                Download Template
              </button>
              <input
                id={inputId}
                type="file"
                accept=".xlsx,.csv"
                aria-label="Timetable file"
                className="sr-only peer"
                onChange={e => {
                  setFile(e.target.files?.[0] ?? null)
                  setRows(null)
                  setError('')
                  e.target.value = ''
                }}
              />
              <label
                htmlFor={inputId}
                className="cursor-pointer px-4 py-2 rounded text-xs font-semibold peer-focus-visible:ring-2 peer-focus-visible:ring-[#1B3D2B]"
                style={{ border: '1px dashed #C49228', color: '#1B3D2B' }}
              >
                {file ? `📎 ${file.name}` : 'Choose timetable file'}
              </label>
            </div>
          )}

          {error && (
            <div role="alert" className="mt-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>
          )}

          {rows && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                    <th className={th}>Row</th>
                    <th className={th}>Union</th>
                    <th className={th}>No.</th>
                    <th className={th}>Date</th>
                    <th className={th}>Venue</th>
                    <th className={th}>Tonnes</th>
                    <th className={th}>Check</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(row => (
                    <tr key={row.row} style={{ borderBottom: '1px solid #E0D8CE', backgroundColor: row.ready ? 'white' : '#FBF9F6' }}>
                      <td className={td} style={{ color: '#746C64' }}>{row.row}</td>
                      <td className={td}>{row.unionName || '—'}</td>
                      <td className={td}>{row.number ?? '—'}</td>
                      <td className={td}>{row.date ? formatDateShort(row.date) : '—'}</td>
                      <td className={td}>{row.venue || '—'}</td>
                      <td className={td}>{row.offeredTonnes === null ? '—' : formatTonnes(row.offeredTonnes)}</td>
                      <td className={td}><RowStatus row={row} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {created === null && (
                <p className="text-xs mt-3" style={{ color: '#746C64' }}>
                  {ready} of {rows.length} rows ready. Rows with problems are left out; fix them in the file and upload it again to add them.
                </p>
              )}
            </div>
          )}
        </div>
        <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            {created !== null ? 'Close' : 'Cancel'}
          </button>
          {created === null &&
            (rows ? (
              <button
                onClick={confirm}
                disabled={busy || ready === 0}
                className="px-5 py-2.5 rounded text-white text-sm font-semibold"
                style={{ backgroundColor: '#1B3D2B', opacity: busy || ready === 0 ? 0.5 : 1 }}
              >
                {busy ? 'Adding…' : `Add ${ready} Auction${ready === 1 ? '' : 's'}`}
              </button>
            ) : (
              <button
                onClick={check}
                disabled={busy || !file}
                className="px-5 py-2.5 rounded text-white text-sm font-semibold"
                style={{ backgroundColor: '#1B3D2B', opacity: busy || !file ? 0.5 : 1 }}
              >
                {busy ? 'Checking…' : 'Check File'}
              </button>
            ))}
        </div>
      </div>
    </div>
  )
}
