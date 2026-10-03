import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { TraderVerification } from '../../../api/types'
import { VERIFICATION_STATUS_LABELS, formatDateShort } from '../../../lib/format'

function VerificationView({ items }: { items: TraderVerification[] }) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Trader Details & Document Verification
      </h2>
      <div className="space-y-4">
        {items.map((trader, i) => (
          <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{trader.memberId}</p>
                <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>{trader.businessName}</h3>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <span style={{ color: '#746C64' }}>Documents:</span>
                    <p style={{ color: '#1A1714' }} className="font-medium">{`${trader.documentsSubmitted}/${trader.documentsRequired}`}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Status:</span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold inline-block" style={{ backgroundColor: trader.status === 'VERIFIED' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                      {VERIFICATION_STATUS_LABELS[trader.status]}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Date:</span>
                    <p style={{ color: '#1A1714' }}>{trader.verifiedAt ? formatDateShort(trader.verifiedAt) : 'Awaiting'}</p>
                  </div>
                </div>
              </div>
              <button className="text-sm px-4 py-2 rounded text-white" style={{ backgroundColor: '#1B3D2B' }}>
                {trader.status === 'VERIFIED' ? 'View' : 'Review'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function VerificationSection() {
  return <Loaded resource={RESOURCES.verifications}>{items => <VerificationView items={items} />}</Loaded>
}
