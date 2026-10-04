import { useState } from 'react'
import type { ApplicationDetail, ApplicationStatus, ApplicationSummary } from '../../../api/types'
import { useAuth } from '../../../auth/useAuth'
import { APPLICATION_STATUS_LABELS, formatDateShort } from '../../../lib/format'
import ApplicationModal from '../ApplicationModal'

type Filter = 'ALL' | 'PAYMENT_TO_CONFIRM' | ApplicationStatus
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'SUBMITTED', label: 'Pending Review' },
  { key: 'PAYMENT_TO_CONFIRM', label: 'Payment to Confirm' },
  { key: 'APPROVED', label: 'Awaiting Payment' },
  { key: 'ACTIVATED', label: 'Verified' },
  { key: 'REJECTED', label: 'Rejected' },
]
const STATUS_COLOURS: Record<ApplicationStatus, string> = {
  SUBMITTED: '#FAF0D4',
  APPROVED: '#C9E5D4',
  ACTIVATED: '#C9E5D4',
  REJECTED: '#FEE2E2',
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
})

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
  const shown = applications.filter(a => matches(a, filter))

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Trader Details & Document Verification
      </h2>
      <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Filter applications">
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
              {label} ({applications.filter(a => matches(a, key)).length})
            </button>
          )
        })}
      </div>
      {shown.length === 0 && (
        <div className="rounded-lg p-10 text-center text-sm" style={{ border: '1px solid #E0D8CE', color: '#746C64' }}>
          No applications here.
        </div>
      )}
      <div className="space-y-4">
        {shown.map(application => (
          <div key={application.applicationId} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>
                  {application.applicationId}
                  {application.receiptsPending > 0 && (
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C49228', color: 'white' }}>
                      Payment to confirm
                    </span>
                  )}
                </p>
                <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>{application.companyName}</h3>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <span style={{ color: '#746C64' }}>Documents:</span>
                    <p style={{ color: '#1A1714' }} className="font-medium">{`${application.documentsChecked}/${application.documentsRequired} checked`}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Status:</span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold inline-block" style={{ backgroundColor: STATUS_COLOURS[application.status], color: '#1B3D2B' }}>
                      {APPLICATION_STATUS_LABELS[application.status]}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Date:</span>
                    <p style={{ color: '#1A1714' }}>{application.decidedAt ? formatDateShort(application.decidedAt.slice(0, 10)) : 'Awaiting'}</p>
                  </div>
                </div>
              </div>
              <button onClick={() => setOpenId(application.applicationId)} className="text-sm px-4 py-2 rounded text-white" style={{ backgroundColor: '#1B3D2B' }}>
                {application.status === 'SUBMITTED' ? 'Review' : 'View'}
              </button>
            </div>
          </div>
        ))}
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
