import { useState } from 'react'
import type { ReactNode } from 'react'
import type { ISODateTime } from '../../api/types'
import { ChevronLeftIcon } from '../../components/Icons'
import Modal from '../../components/Modal'
import { daysBetween, formatDateShort, todayISO } from '../../lib/format'

export interface HistoryItem {
  at: ISODateTime
  author: string
  /** Written by the applicant or member rather than TCTA staff: drawn with a grey line instead of gold. */
  fromOutside?: boolean
  /** Filter keys this entry belongs to, e.g. ['payment']. */
  kinds: string[]
  content: ReactNode
}

const chip = (active: boolean) => ({
  backgroundColor: active ? '#1B3D2B' : 'white',
  color: active ? 'white' : '#3D3830',
  border: `1px solid ${active ? '#1B3D2B' : '#E0D8CE'}`,
})

function dayLabel(day: string): string {
  const ago = daysBetween(day, todayISO())
  if (ago === 0) return 'Today'
  if (ago === 1) return 'Yesterday'
  return formatDateShort(day)
}

/**
 * The record of an application, member or claim on its own, opened from the window's History button:
 * newest first, grouped by day, with filters. Back returns to the window as it was.
 */
export default function HistoryView({
  subject,
  items,
  filters,
  onBack,
}: {
  /** What the history is of, e.g. the company name. */
  subject: string
  items: HistoryItem[]
  filters: { key: string; label: string }[]
  onBack: () => void
}) {
  const [filter, setFilter] = useState('ALL')
  const shown = items
    .filter(item => filter === 'ALL' || item.kinds.includes(filter))
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
  const days = [...new Set(shown.map(item => item.at.slice(0, 10)))]

  return (
    <Modal label={`History of ${subject}`} onClose={onBack}>
      <div className="flex items-center gap-3 px-6 py-4" style={{ borderBottom: '1px solid #E0D8CE' }}>
        <button onClick={onBack} className="h-11 px-3 -ml-2 rounded-lg text-sm font-semibold flex items-center gap-1" style={{ color: '#1B3D2B' }}>
          <ChevronLeftIcon />Back
        </button>
        <div className="min-w-0">
          <h2 className="text-lg font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>History</h2>
          <p className="text-xs truncate" style={{ color: '#746C64' }}>{subject}</p>
        </div>
      </div>

      <div className="p-6">
        {filters.length > 0 && (
          <div className="chip-row flex flex-wrap gap-2 mb-5" role="group" aria-label="Filter history">
            {[{ key: 'ALL', label: 'All' }, ...filters].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                className="px-3 py-1.5 rounded-full text-xs font-semibold"
                style={chip(filter === key)}
              >
                {label} ({key === 'ALL' ? items.length : items.filter(item => item.kinds.includes(key)).length})
              </button>
            ))}
          </div>
        )}

        {shown.length === 0 ? (
          <p className="text-sm" style={{ color: '#746C64' }}>Nothing here yet.</p>
        ) : (
          days.map(day => (
            <section key={day} className="mb-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#746C64' }}>{dayLabel(day)}</h3>
              <ol className="space-y-3">
                {shown.filter(item => item.at.slice(0, 10) === day).map((item, i) => (
                  <li key={i} className="pl-4" style={{ borderLeft: `2px solid ${item.fromOutside ? '#E0D8CE' : '#C49228'}` }}>
                    <p className="text-xs mb-0.5" style={{ color: '#746C64' }}>
                      {item.at.slice(11, 16)} · <span style={{ color: '#1A1714' }}>{item.author}</span>
                    </p>
                    <div className="text-sm" style={{ color: '#3D3830' }}>{item.content}</div>
                  </li>
                ))}
              </ol>
            </section>
          ))
        )}
      </div>
    </Modal>
  )
}
