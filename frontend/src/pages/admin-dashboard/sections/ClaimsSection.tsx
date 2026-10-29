import { useState } from 'react'
import { addClaimEvent } from '../../../api/claims'
import type { AdminClaim, ClaimAction } from '../../../api/types'
import { useAuth } from '../../../auth/useAuth'
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_ORDER, CLAIM_TYPE_LABELS, formatDateShort } from '../../../lib/format'
import ClaimModal from '../ClaimModal'
import { type ClaimFilter, matchesDates, matchesFilter, matchesSearch, needsReply } from '../claimFilters'

const FILTERS: { key: ClaimFilter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'NEEDS_REPLY', label: 'Needs Reply' },
  ...CLAIM_STATUS_ORDER.map(status => ({ key: status, label: CLAIM_STATUS_LABELS[status] })),
]

export default function ClaimsSection({
  claims,
  onUpdate,
  initialSearch = '',
}: {
  claims: AdminClaim[]
  onUpdate: (claim: AdminClaim) => void
  initialSearch?: string
}) {
  const { user } = useAuth()
  const [openId, setOpenId] = useState<string | null>(null)
  const [filter, setFilter] = useState<ClaimFilter>('ALL')
  const [search, setSearch] = useState(initialSearch)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const openClaim = claims.find(claim => claim.id === openId)
  // The chip counts follow the dates and search, so they double as a quick report for a period.
  const inScope = claims.filter(claim => matchesDates(claim, from, to) && matchesSearch(claim, search))
  const shown = inScope.filter(claim => matchesFilter(claim, filter))
  const dateInput = 'w-full sm:w-auto min-w-0 px-3 py-2 rounded border text-sm bg-white'

  const save = async (claim: AdminClaim, action: ClaimAction) => {
    onUpdate(await addClaimEvent(claim, action, user?.name ?? 'TCTA Admin'))
    setOpenId(null)
  }

  return (
    <div>
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-4">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Manage Claims
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <label className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5 text-xs min-w-0" style={{ color: '#746C64' }}>
            From
            <input type="date" value={from} max={to || undefined} onChange={e => setFrom(e.target.value)} aria-label="Lodged from" className={dateInput} style={{ borderColor: '#E0D8CE', color: '#1A1714' }} />
          </label>
          <label className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5 text-xs min-w-0" style={{ color: '#746C64' }}>
            To
            <input type="date" value={to} min={from || undefined} onChange={e => setTo(e.target.value)} aria-label="Lodged to" className={dateInput} style={{ borderColor: '#E0D8CE', color: '#1A1714' }} />
          </label>
          {(from || to) && (
            <button
              onClick={() => {
                setFrom('')
                setTo('')
              }}
              className="col-span-2 justify-self-start text-xs underline"
              style={{ color: '#1B3D2B' }}
            >
              Clear dates
            </button>
          )}
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search claim ID, member or description"
            aria-label="Search claims"
            className="col-span-2 w-full sm:w-72 px-3 py-2 rounded border text-sm"
            style={{ borderColor: '#E0D8CE', color: '#1A1714' }}
          />
        </div>
      </div>
      <div className="chip-row flex flex-wrap gap-2 mb-6" role="group" aria-label="Filter claims">
        {FILTERS.map(({ key, label }) => {
          const active = filter === key
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              aria-pressed={active}
              className="px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: active ? '#1B3D2B' : 'white',
                color: active ? 'white' : '#3D3830',
                border: `1px solid ${active ? '#1B3D2B' : '#E0D8CE'}`,
              }}
            >
              {label} ({inScope.filter(claim => matchesFilter(claim, key)).length})
            </button>
          )
        })}
      </div>
      {shown.length === 0 && (
        <div className="rounded-lg p-10 text-center text-sm" style={{ border: '1px solid #E0D8CE', color: '#746C64' }}>
          No claims match.
        </div>
      )}
      <div className="space-y-4">
        {shown.map(claim => (
          <div key={claim.id} className="rounded-lg p-5" style={{ border: '1px solid #E0D8CE', backgroundColor: 'white' }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>
                  {claim.id}
                  {needsReply(claim) && (
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C49228', color: 'white' }}>
                      {claim.history.length > 1 ? 'Member replied' : 'New'}
                    </span>
                  )}
                </p>
                <h3 className="text-sm font-bold mb-2 line-clamp-1" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{claim.description}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs break-words [&>*]:min-w-0">
                  <div>
                    <span style={{ color: '#746C64' }}>Type:</span>
                    <p style={{ color: '#1A1714' }}>{CLAIM_TYPE_LABELS[claim.type]}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Member:</span>
                    <p style={{ color: '#1A1714' }}>{claim.memberName}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Date:</span>
                    <p style={{ color: '#1A1714' }}>{formatDateShort(claim.submittedAt)}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Status:</span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold inline-block" style={{ backgroundColor: claim.status === 'UNDER_REVIEW' ? '#dbeafe' : claim.status === 'IN_PROGRESS' ? '#fef9c3' : '#FAF0D4', color: '#1B3D2B' }}>
                      {CLAIM_STATUS_LABELS[claim.status]}
                    </span>
                  </div>
                </div>
              </div>
              <button onClick={() => setOpenId(claim.id)} className="text-sm px-4 py-2 rounded text-white" style={{ backgroundColor: '#1B3D2B' }}>
                View
              </button>
            </div>
          </div>
        ))}
      </div>
      {openClaim && (
        <ClaimModal claim={openClaim} onSave={action => save(openClaim, action)} onClose={() => setOpenId(null)} />
      )}
    </div>
  )
}
