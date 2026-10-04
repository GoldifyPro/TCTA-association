import StatusBadge from '../StatusBadge'
import type { Claim } from '../../../api/types'
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_ORDER, CLAIM_TYPE_LABELS, formatDateLong, formatDateTime } from '../../../lib/format'

export default function ClaimsSection({ claims, onLodgeClaim }: { claims: Claim[]; onLodgeClaim: () => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
          My Claims
        </h1>
        <button
          onClick={onLodgeClaim}
          className="px-5 py-2.5 rounded text-white text-sm font-semibold"
          style={{ backgroundColor: '#C49228' }}
        >
          + Lodge a Claim
        </button>
      </div>
      {claims.length === 0 ? (
        <div
          className="bg-white rounded-lg p-12 text-center"
          style={{ border: '1px solid #E0D8CE' }}
        >
            <p className="text-sm" style={{ color: '#3D3830' }}>No claims submitted yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map(claim => (
            <div key={claim.id} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E0D8CE' }}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{claim.id}</p>
                  <h3 className="font-semibold" style={{ color: '#1A1714' }}>{CLAIM_TYPE_LABELS[claim.type]}</h3>
                </div>
                <StatusBadge status={CLAIM_STATUS_LABELS[claim.status]} />
              </div>
              <p className="text-sm mb-3" style={{ color: '#3D3830' }}>{claim.description}</p>
              <p className="text-xs" style={{ color: '#746C64' }}>Submitted: {formatDateLong(claim.submittedAt)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {CLAIM_STATUS_ORDER.map((s, i) => (
                  <span
                    key={s}
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: claim.status === s ? '#1B3D2B' :
                        CLAIM_STATUS_ORDER.indexOf(claim.status) > i ? '#C9E5D4' : '#F4F4F4',
                      color: claim.status === s ? 'white' :
                        CLAIM_STATUS_ORDER.indexOf(claim.status) > i ? '#1B3D2B' : '#746C64',
                    }}
                  >
                    {CLAIM_STATUS_LABELS[s]}
                  </span>
                ))}
              </div>
              {claim.responses.map((response, i) => (
                <div key={i} className="mt-4 rounded p-4" style={{ backgroundColor: '#F7F5F0', borderLeft: '3px solid #C49228' }}>
                  <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>
                    TCTA response · {formatDateTime(response.sentAt)}
                  </p>
                  <p className="text-sm whitespace-pre-line" style={{ color: '#3D3830' }}>{response.message}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
