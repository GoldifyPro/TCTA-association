import type { MemberProfile } from '../../api/types'
import { formatDateLong } from '../../lib/format'

/** The reminder at the top of the member dashboard once renewal opens, and after the membership ends. */
export function MembershipBanner({ profile, onRenew }: { profile: MemberProfile; onRenew: () => void }) {
  if (profile.membershipState === 'CURRENT') return null
  const due = profile.membershipState === 'RENEWAL_DUE'
  const message = {
    RENEWAL_DUE: `Your membership ends on ${formatDateLong(profile.validUntil)}. Renew now so it continues without a break.`,
    GRACE: `Your membership ended on ${formatDateLong(profile.validUntil)}. Renew by ${formatDateLong(profile.accessUntil)} to keep using the whole dashboard.`,
    LAPSED: `Your membership ended on ${formatDateLong(profile.validUntil)}. Until you renew, only Payments and Account are open.`,
  }[profile.membershipState]
  return (
    <div
      role="status"
      className="mb-6 p-4 rounded-lg text-sm flex flex-wrap items-center justify-between gap-3"
      style={{ backgroundColor: due ? '#FAF0D4' : '#FEE2E2', color: due ? '#7A5C10' : '#991B1B' }}
    >
      <span>{message}</span>
      <button onClick={onRenew} className="px-3 py-1.5 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
        Renew Membership
      </button>
    </div>
  )
}

/** In place of a section a member can't open until they renew. */
export function RenewToOpen({ onRenew }: { onRenew: () => void }) {
  return (
    <div className="bg-white rounded-lg p-8 text-center" style={{ border: '1px solid #E0D8CE' }}>
      <h2 className="text-lg font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Renew to open this page</h2>
      <p className="text-sm mb-5" style={{ color: '#746C64' }}>
        Pay the annual fee and upload the receipt on Payments. Everything opens again once TCTA confirms it.
      </p>
      <button onClick={onRenew} className="px-5 py-2.5 rounded text-sm font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
        Go to Payments
      </button>
    </div>
  )
}
