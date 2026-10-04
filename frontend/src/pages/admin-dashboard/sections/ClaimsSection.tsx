import { useState } from 'react'
import Loaded from '../../../components/Loaded'
import { addClaimEvent } from '../../../api/claims'
import { RESOURCES } from '../../../api/resources'
import type { AdminClaim, ClaimAction } from '../../../api/types'
import { useAuth } from '../../../auth/useAuth'
import { CLAIM_STATUS_LABELS, CLAIM_TYPE_LABELS, formatDateShort } from '../../../lib/format'
import ClaimModal from '../ClaimModal'

function ClaimsView({ items }: { items: AdminClaim[] }) {
  const { user } = useAuth()
  const [claims, setClaims] = useState(items)
  const [openId, setOpenId] = useState<string | null>(null)
  const openClaim = claims.find(claim => claim.id === openId)

  const save = async (claim: AdminClaim, action: ClaimAction) => {
    const updated = await addClaimEvent(claim, action, user?.name ?? 'TCTA Admin')
    setClaims(prev => prev.map(c => (c.id === updated.id ? updated : c)))
    setOpenId(null)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Manage Claims
        </h2>
      </div>
      <div className="space-y-4">
        {claims.map(claim => (
          <div key={claim.id} className="rounded-lg p-5" style={{ border: '1px solid #E0D8CE', backgroundColor: 'white' }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{claim.id}</p>
                <h3 className="text-sm font-bold mb-2 line-clamp-1" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{claim.description}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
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

export default function ClaimsSection() {
  return <Loaded resource={RESOURCES.claims}>{items => <ClaimsView items={items} />}</Loaded>
}
