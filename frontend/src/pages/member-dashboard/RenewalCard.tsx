import { useState } from 'react'
import { RESOURCES } from '../../api/resources'
import { submitRenewal } from '../../api/renewals'
import type { MembershipState, RenewalStatus } from '../../api/types'
import { useFees } from '../../api/useFees'
import { useResource } from '../../api/useResource'
import { ResourceStatus } from '../../components/Loaded'
import { HowToPay, ReceiptForm, ReceiptList } from '../../components/Receipts'
import { formatDateLong, formatTzs } from '../../lib/format'

const STATE_CHIPS: Record<MembershipState, { label: string; background: string; color: string }> = {
  CURRENT: { label: 'Current', background: '#C9E5D4', color: '#1B3D2B' },
  RENEWAL_DUE: { label: 'Renewal open', background: '#FAF0D4', color: '#7A5C10' },
  GRACE: { label: 'Ended', background: '#FEE2E2', color: '#991B1B' },
  LAPSED: { label: 'Ended', background: '#FEE2E2', color: '#991B1B' },
}

function RenewalView({ status, onChanged }: { status: RenewalStatus; onChanged: (status: RenewalStatus) => void }) {
  const fees = useFees()
  const chip = STATE_CHIPS[status.state]
  const waiting = status.receipts.some(r => r.status === 'SUBMITTED')
  return (
    <>
      <div className="bg-white rounded-lg p-6 mb-6" style={{ border: '1px solid #E0D8CE' }}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 className="font-semibold" style={{ color: '#1B3D2B' }}>Membership Renewal</h3>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: chip.background, color: chip.color }}>
            {chip.label}
          </span>
        </div>
        <p className="text-sm mb-1" style={{ color: '#1A1714' }}>
          {status.state === 'GRACE' || status.state === 'LAPSED' ? 'Your membership ended on ' : 'Your membership is valid until '}
          <strong>{formatDateLong(status.validUntil)}</strong>.
        </p>
        {status.state === 'CURRENT' ? (
          <p className="text-xs" style={{ color: '#746C64' }}>
            Renewal opens on {formatDateLong(status.renewalOpensOn)}. Each annual fee adds one year to your membership.
          </p>
        ) : (
          <p className="text-xs" style={{ color: '#746C64' }}>
            Annual membership fee: <strong>{formatTzs(status.annualFee)}</strong>. Paying now renews your membership until{' '}
            {formatDateLong(status.renewsUntil)}.
            {status.state === 'GRACE' && ` Renew by ${formatDateLong(status.accessUntil)} to keep using the whole dashboard.`}
          </p>
        )}
        {status.receipts.length > 0 && (
          <div className="mt-4">
            <ReceiptList receipts={status.receipts} />
          </div>
        )}
        {waiting && (
          <p className="text-xs mt-3" style={{ color: '#7A5C10' }}>
            TCTA is checking your receipt. Your new end date shows here once it is confirmed.
          </p>
        )}
      </div>
      {status.canUpload && (
        <>
          {fees && <HowToPay fees={fees} reference={status.memberId} />}
          <ReceiptForm
            description="A photo or PDF of the bank slip or mobile money confirmation for the annual fee."
            amountPlaceholder={String(status.annualFee)}
            onUpload={async receipt => onChanged(await submitRenewal(receipt))}
          />
        </>
      )}
    </>
  )
}

/** Member › Payments: where the membership stands, and paying the annual fee to renew it. */
export default function RenewalCard() {
  const state = useResource(RESOURCES.myRenewal)
  const [latest, setLatest] = useState<RenewalStatus | null>(null)
  return (
    <ResourceStatus state={state} onRetry={state.reload}>
      {loaded => <RenewalView status={latest ?? loaded} onChanged={setLatest} />}
    </ResourceStatus>
  )
}
