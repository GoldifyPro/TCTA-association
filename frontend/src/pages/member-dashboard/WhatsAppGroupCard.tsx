import { useState } from 'react'
import type { MemberProfile } from '../../api/types'
import { WhatsAppLogo } from '../../components/Icons'

const hiddenKey = (memberId: string) => `tcta.groupCardHidden.${memberId}`

function readHidden(memberId: string): boolean {
  try {
    return localStorage.getItem(hiddenKey(memberId)) === '1'
  } catch {
    return false
  }
}

/** The invite to the members' WhatsApp group. At the top of the dashboard until the member hides it
 *  (`compact`: always on Account, so it can still be found). Only paid-up members get a link. */
export default function WhatsAppGroupCard({ profile, compact = false }: { profile: MemberProfile; compact?: boolean }) {
  const [hidden, setHidden] = useState(() => readHidden(profile.memberId))
  const link = profile.membershipState === 'LAPSED' ? null : profile.whatsappGroupLink
  if (!link || (hidden && !compact)) return null

  const hide = () => {
    setHidden(true)
    try {
      localStorage.setItem(hiddenKey(profile.memberId), '1')
    } catch {
      // Not remembered: it shows again next time.
    }
  }

  return (
    <div
      className={`${compact ? '' : 'mb-6 '}p-4 rounded-lg flex flex-wrap items-center gap-4`}
      style={{ backgroundColor: '#E7F6EC', border: '1px solid #B9E4C7' }}
    >
      <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: '#25D366' }}>
        <WhatsAppLogo className="w-6 h-6" />
      </span>
      <div className="flex-1 min-w-48">
        <p className="text-sm font-bold" style={{ color: '#1B3D2B' }}>TCTA Members WhatsApp Group</p>
        <p className="text-xs mt-0.5" style={{ color: '#2D6045' }}>
          News, auction updates and discussion with fellow members. Open to paid-up members.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded text-sm font-semibold text-white"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          Join Group
        </a>
        {!compact && (
          <button onClick={hide} className="text-xs underline" style={{ color: '#2D6045' }}>
            Hide
          </button>
        )}
      </div>
    </div>
  )
}
