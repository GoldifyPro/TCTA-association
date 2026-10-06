import { useState } from 'react'
import { ApiError } from '../../../api/client'
import { exportMembers } from '../../../api/traders'
import type { MemberDetail, Trader, TraderStatus } from '../../../api/types'
import { useAuth } from '../../../auth/useAuth'
import { saveFile } from '../../../lib/files'
import { formatDateShort, todayISO } from '../../../lib/format'
import MemberModal from '../MemberModal'

type StatusFilter = 'ALL' | 'RENEWAL' | TraderStatus
const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'RENEWAL', label: 'Renewal pending' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'SUSPENDED', label: 'Suspended' },
  { key: 'INACTIVE', label: 'Inactive' },
  { key: 'BLOCKED', label: 'Blocked' },
]

const matchesSearch = (member: Trader, search: string) => {
  const query = search.trim().toLowerCase()
  return !query || [member.businessName, member.memberId, member.contactPerson, member.phone, member.location].some(text => text.toLowerCase().includes(query))
}

const matchesFilter = (member: Trader, filter: StatusFilter) =>
  filter === 'ALL' || (filter === 'RENEWAL' ? member.renewalPending : member.status === filter)

/** The list row after the member popup saved a change (details, status or a renewal). */
const traderFromDetail = (row: Trader, detail: MemberDetail): Trader => ({
  ...row,
  businessName: detail.businessName,
  contactPerson: detail.contactPerson,
  phone: detail.phone,
  location: detail.location,
  status: detail.status,
  validUntil: detail.validUntil,
  membershipState: detail.membershipState,
  renewalPending: detail.renewalReceipts.some(receipt => receipt.status === 'SUBMITTED'),
})

/** Registered Traders. The parent loads the list (the menu counts renewals waiting) and keeps the changes. */
export default function TradersSection({
  members,
  onUpdate,
  onViewClaims,
}: {
  members: Trader[]
  onUpdate: (member: Trader) => void
  onViewClaims: (memberId: string) => void
}) {
  const { user } = useAuth()
  const [openId, setOpenId] = useState<string | null>(null)
  const [filter, setFilter] = useState<StatusFilter>('ALL')
  const [search, setSearch] = useState('')
  const [exportError, setExportError] = useState('')
  const found = members.filter(member => matchesSearch(member, search))
  const shown = found.filter(member => matchesFilter(member, filter))
  const today = todayISO()

  const updateRow = (detail: MemberDetail) => {
    const row = members.find(m => m.memberId === detail.memberId)
    if (row) onUpdate(traderFromDetail(row, detail))
  }

  const download = async () => {
    setExportError('')
    try {
      saveFile(await exportMembers(), `tcta-members-${todayISO()}.csv`)
    } catch (err) {
      setExportError(err instanceof ApiError ? err.message : 'Could not export the list. Please try again.')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Registered Traders
        </h2>
        <button
          onClick={download}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + Export List
        </button>
      </div>
      {exportError && (
        <p role="alert" className="mb-4 text-sm" style={{ color: '#991B1B' }}>{exportError}</p>
      )}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter members">
          {FILTERS.map(({ key, label }) => {
            const active = filter === key
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                aria-pressed={active}
                className="px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{ backgroundColor: active ? '#1B3D2B' : 'white', color: active ? 'white' : '#3D3830', border: `1px solid ${active ? '#1B3D2B' : '#E0D8CE'}` }}
              >
                {label} ({found.filter(member => matchesFilter(member, key)).length})
              </button>
            )
          })}
        </div>
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search name, member ID, phone or location"
          aria-label="Search members"
          className="w-full md:w-80 px-3 py-2 rounded border text-sm"
          style={{ borderColor: '#E0D8CE', color: '#1A1714' }}
        />
      </div>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #E0D8CE' }}>
        <div className="overflow-x-auto">
          <table className="w-full stack-table" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                <th className="px-6 py-3 text-left text-sm font-semibold">Business Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Member ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Contact Person</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Phone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Location</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Join Date</th>
                <th className="px-6 py-3 text-center text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map(member => (
                <tr key={member.memberId} style={{ borderBottom: '1px solid #E0D8CE' }}>
                  <td data-label="Business Name" className="px-6 py-4 text-sm font-semibold" style={{ color: '#1B3D2B' }}>{member.businessName}</td>
                  <td data-label="Member ID" className="px-6 py-4 text-sm" style={{ color: '#C49228', fontWeight: 'bold' }}>{member.memberId}</td>
                  <td data-label="Contact Person" className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{member.contactPerson}</td>
                  <td data-label="Phone" className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{member.phone}</td>
                  <td data-label="Location" className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{member.location}</td>
                  <td data-label="Status" className="px-6 py-4 text-sm">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: member.status === 'ACTIVE' ? '#C9E5D4' : member.status === 'BLOCKED' ? '#FEE2E2' : '#FAF0D4', color: '#1B3D2B' }}>
                      {member.status}
                    </span>
                    {member.status === 'ACTIVE' && member.validUntil < today && (
                      <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }} title={`Membership ended ${formatDateShort(member.validUntil)}`}>
                        Expired
                      </span>
                    )}
                    {member.renewalPending && (
                      <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#FAF0D4', color: '#7A5C10' }}>
                        Renewal pending
                      </span>
                    )}
                  </td>
                  <td data-label="Join Date" className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{formatDateShort(member.joinDate)}</td>
                  <td data-label="" className="px-6 py-4 text-center">
                    <button onClick={() => setOpenId(member.memberId)} className="text-xs px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-sm" style={{ color: '#746C64' }}>No members match.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {openId && (
        <MemberModal
          memberId={openId}
          author={user?.name ?? 'TCTA Admin'}
          onSaved={updateRow}
          onViewClaims={onViewClaims}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  )
}
