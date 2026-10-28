import type { MemberProfile } from '../../../api/types'
import ChangePasswordForm from '../../../auth/ChangePasswordForm'
import WhatsAppGroupCard from '../WhatsAppGroupCard'
import { MEMBER_STATUS_LABELS, formatDateLong, formatMonthYear, initials } from '../../../lib/format'

export default function AccountSection({ profile }: { profile: MemberProfile }) {
  return (
    <div>
      <h1
        className="text-2xl font-bold mb-6"
        style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}
      >
        Account
      </h1>

      {/* Profile Header */}
      <div
        className="rounded-lg p-8 mb-6 text-white"
        style={{ backgroundColor: '#1B3D2B' }}
      >
        <div className="flex items-center gap-6 mb-8">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-3xl"
            style={{ backgroundColor: '#C49228' }}
          >
            {initials(profile.businessName)}
          </div>
          <div>
            <h2 className="text-xl font-bold mb-1">{profile.businessName}</h2>
            <p style={{ color: '#80B295' }}>{MEMBER_STATUS_LABELS[profile.status]} • {profile.season} Season</p>
          </div>
        </div>
      </div>

      {/* Profile Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Membership Info */}
        <div className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: '#1B3D2B' }}>Membership Information</h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Status</p>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                {profile.status}
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Member ID</p>
              <p className="text-sm" style={{ color: '#1A1714' }}>{profile.memberId}</p>
            </div>
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Season</p>
              <p className="text-sm" style={{ color: '#1A1714' }}>{profile.season} Season</p>
            </div>
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Valid Until</p>
              <p className="text-sm" style={{ color: '#1A1714' }}>{formatDateLong(profile.validUntil)}</p>
            </div>
          </div>
        </div>

        {/* Organization Info */}
        <div className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: '#1B3D2B' }}>Organization Details</h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Business Name</p>
              <p className="text-sm" style={{ color: '#1A1714' }}>{profile.businessName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Location</p>
              <p className="text-sm" style={{ color: '#1A1714' }}>{profile.location}, {profile.country}</p>
            </div>
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Join Date</p>
              <p className="text-sm" style={{ color: '#1A1714' }}>{formatMonthYear(profile.joinDate)}</p>
            </div>
          </div>
        </div>
      </div>

      {profile.whatsappGroupLink && profile.membershipState !== 'LAPSED' && (
        <div className="mb-6">
          <WhatsAppGroupCard profile={profile} compact />
        </div>
      )}

      {/* Security */}
      <div className="rounded-lg p-6 max-w-md" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
        <h3 className="text-sm font-bold mb-4" style={{ color: '#1B3D2B' }}>Change Password</h3>
        <ChangePasswordForm />
      </div>
    </div>
  )
}
