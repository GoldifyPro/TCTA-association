import { useState } from 'react'
import type { ReactNode } from 'react'
import type { ApplicationDetail, ApplicationStatus, ApplicationSummary } from '../../../api/types'
import { useAuth } from '../../../auth/useAuth'
import { APPLICATION_STATUS_LABELS, daysBetween, formatDateShort, todayISO } from '../../../lib/format'
import ApplicationModal from '../ApplicationModal'
import { STATUS_STYLES } from '../applicationStatus'

type Filter = 'ALL' | 'PAYMENT_TO_CONFIRM' | ApplicationStatus
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'SUBMITTED', label: 'Pending Review' },
  { key: 'PAYMENT_TO_CONFIRM', label: 'Payment to Confirm' },
  { key: 'APPROVED', label: 'Awaiting Payment' },
  { key: 'ACTIVATED', label: 'Activated' },
  { key: 'REJECTED', label: 'Rejected' },
]
/** The date of the latest step: approved, activated (membership start) or rejected. */
function decisionOf(application: ApplicationSummary): { label: string; on: string } | null {
  if (application.status === 'ACTIVATED' && application.activatedOn) return { label: 'Activated', on: application.activatedOn }
  if (!application.decidedAt) return null
  return { label: application.status === 'REJECTED' ? 'Rejected' : 'Approved', on: application.decidedAt.slice(0, 10) }
}

/** One labelled value on a card; every value row has the same height so they line up. */
function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <span className="block text-xs mb-1.5" style={{ color: '#746C64' }}>{label}</span>
      <div className="h-6 flex items-center">{children}</div>
    </div>
  )
}

const summaryOf = (detail: ApplicationDetail): ApplicationSummary => ({
  applicationId: detail.applicationId,
  companyName: detail.companyName,
  status: detail.status,
  submittedAt: detail.submittedAt,
  decidedAt: detail.decidedAt,
  documentsSubmitted: detail.documentsSubmitted,
  documentsRequired: detail.documentsRequired,
  documentsChecked: detail.documentsChecked,
  receiptsPending: detail.receipts.filter(r => r.status === 'SUBMITTED').length,
  memberId: detail.memberId,
  activatedOn: detail.activatedOn,
  rejectionReason: detail.rejectionReason,
  contactEmail: detail.contactEmail,
  tinNumber: detail.tinNumber,
  brelaNumber: detail.brelaNumber,
})

const matchesSearch = (application: ApplicationSummary, search: string) => {
  const query = search.trim().toLowerCase()
  const fields = [application.companyName, application.applicationId, application.memberId ?? '', application.contactEmail, application.tinNumber, application.brelaNumber]
  return !query || fields.some(text => text.toLowerCase().includes(query))
}

const matches = (application: ApplicationSummary, filter: Filter) =>
  filter === 'ALL' ||
  (filter === 'PAYMENT_TO_CONFIRM' ? application.receiptsPending > 0 : application.status === filter)

export default function VerificationSection({
  applications,
  onUpdate,
}: {
  applications: ApplicationSummary[]
  onUpdate: (application: ApplicationSummary) => void
}) {
  const { user } = useAuth()
  const [openId, setOpenId] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [search, setSearch] = useState('')
  const found = applications.filter(a => matchesSearch(a, search))
  const shown = found.filter(a => matches(a, filter))

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Membership Applications
      </h2>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="chip-row flex flex-wrap gap-2" role="group" aria-label="Filter applications">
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
                {label} ({found.filter(a => matches(a, key)).length})
              </button>
            )
          })}
        </div>
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search name, ID, email, TIN…"
          title="Search by company name, application or member ID, email, TIN or BRELA number"
          aria-label="Search applications"
          className="w-full md:w-56 shrink-0 px-3 py-2 rounded border text-sm"
          style={{ borderColor: '#E0D8CE', color: '#1A1714' }}
        />
      </div>
      {shown.length === 0 && (
        <div className="rounded-lg p-10 text-center text-sm" style={{ border: '1px solid #E0D8CE', color: '#746C64' }}>
          {search.trim() ? `No applications match "${search.trim()}".` : 'No applications here.'}
        </div>
      )}
      <div className="space-y-4">
        {shown.map(application => {
          const submitted = application.submittedAt.slice(0, 10)
          const waiting = daysBetween(submitted, todayISO())
          const decided = decisionOf(application)
          const needsAction = application.status === 'SUBMITTED' || application.receiptsPending > 0
          return (
            <article key={application.applicationId} className="rounded-xl px-6 py-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
              <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-semibold tracking-wide" style={{ color: '#8A6410' }}>{application.applicationId}</span>
                    {application.receiptsPending > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ backgroundColor: '#8A6410', color: 'white' }}>
                        Payment to confirm
                      </span>
                    )}
                  </div>
                  <h3 className="text-[15px] font-bold mb-3" style={{ color: '#1B3D2B' }}>{application.companyName}</h3>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 md:flex md:flex-wrap md:gap-x-10 md:gap-y-3 text-[13px]" style={{ color: '#1A1714' }}>
                    {application.memberId && (
                      <Detail label="Member ID"><span className="font-semibold" style={{ color: '#1B3D2B' }}>{application.memberId}</span></Detail>
                    )}
                    <Detail label="Documents">
                      <span className="font-medium">
                        {`${application.documentsChecked}/${application.documentsRequired} checked`}
                        {application.documentsSubmitted > application.documentsRequired &&
                          ` · ${application.documentsSubmitted - application.documentsRequired} optional`}
                      </span>
                    </Detail>
                    <Detail label="Submitted">
                      {formatDateShort(submitted)}
                      {application.status === 'SUBMITTED' && waiting > 0 && ` · ${waiting} ${waiting === 1 ? 'day' : 'days'} ago`}
                    </Detail>
                    {decided && <Detail label={decided.label}>{formatDateShort(decided.on)}</Detail>}
                    <Detail label="Status">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold" style={STATUS_STYLES[application.status]}>
                        {APPLICATION_STATUS_LABELS[application.status]}
                      </span>
                    </Detail>
                    {application.status === 'REJECTED' && application.rejectionReason && (
                      <Detail label="Reason">
                        <span className="block truncate max-w-xs" style={{ color: '#746C64' }} title={application.rejectionReason}>
                          {application.rejectionReason.split('\n')[0]}
                        </span>
                      </Detail>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setOpenId(application.applicationId)}
                  className="shrink-0 min-w-24 h-11 px-5 rounded-lg text-sm font-semibold"
                  style={needsAction ? { backgroundColor: '#1B3D2B', color: 'white' } : { backgroundColor: 'white', color: '#1B3D2B', border: '1px solid #C9BFB3' }}
                >
                  {needsAction ? 'Review' : 'View'}
                </button>
              </div>
            </article>
          )
        })}
      </div>
      {openId && (
        <ApplicationModal
          applicationId={openId}
          author={user?.name ?? 'TCTA Admin'}
          onChanged={detail => onUpdate(summaryOf(detail))}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  )
}
