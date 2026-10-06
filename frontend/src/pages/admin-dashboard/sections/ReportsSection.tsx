import { useState } from 'react'
import { ApiError } from '../../../api/client'
import { downloadReport, type ReportKind } from '../../../api/reports'
import { saveFile } from '../../../lib/files'
import { seasonOf, todayISO } from '../../../lib/format'

const REPORTS: { kind: ReportKind; title: string; about: (season: string) => string }[] = [
  { kind: 'members', title: 'Members Report', about: () => 'Every member with contacts, status and membership dates.' },
  { kind: 'sales', title: 'Sales Report', about: season => `Sold auctions in ${season}, with totals by union.` },
  { kind: 'auctions', title: 'Auctions Report', about: season => `Every auction in ${season}, whatever its result.` },
  { kind: 'claims', title: 'Claims Report', about: season => `Claims lodged in ${season}, by status and type.` },
]

/** The current season and the four before it, newest first. */
function recentSeasons(): string[] {
  const start = Number(seasonOf(todayISO()).slice(0, 4))
  return [0, 1, 2, 3, 4].map(back => `${start - back}/${String((start - back + 1) % 100).padStart(2, '0')}`)
}

export default function ReportsSection() {
  const seasons = recentSeasons()
  const [season, setSeason] = useState(seasons[0])
  const [busy, setBusy] = useState<ReportKind | null>(null)
  const [error, setError] = useState('')

  const generate = async (kind: ReportKind) => {
    setBusy(kind)
    setError('')
    try {
      const { file, name } = await downloadReport(kind, season)
      saveFile(file, name)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not make the report. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Reports
        </h2>
        <label className="flex items-center gap-2 text-xs" style={{ color: '#746C64' }}>
          Season
          <select
            value={season}
            onChange={e => setSeason(e.target.value)}
            className="px-3 py-1.5 rounded text-sm bg-white"
            style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
          >
            {seasons.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      {error && <p role="alert" className="text-sm mb-4" style={{ color: '#991B1B' }}>{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {REPORTS.map(report => (
          <div key={report.kind} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow" style={{ border: '1px solid #E0D8CE' }}>
            <p className="font-semibold mb-1" style={{ color: '#1B3D2B' }}>{report.title}</p>
            <p className="text-xs mb-4" style={{ color: '#746C64' }}>{report.about(season)}</p>
            <button
              onClick={() => generate(report.kind)}
              disabled={busy !== null}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: '#1B3D2B', opacity: busy !== null && busy !== report.kind ? 0.5 : 1 }}
            >
              {busy === report.kind ? 'Generating…' : 'Generate'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
