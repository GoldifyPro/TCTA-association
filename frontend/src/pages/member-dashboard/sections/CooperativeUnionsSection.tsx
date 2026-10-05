import { useState } from 'react'
import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { CooperativeUnion } from '../../../api/types'
import { formatNumber } from '../../../lib/format'
import UnionDetailsModal from '../UnionDetailsModal'

function CooperativeUnionsView({ items }: { items: CooperativeUnion[] }) {
  const [viewing, setViewing] = useState<CooperativeUnion | null>(null)
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Cooperative Unions</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(union => (
          <div key={union.id} className="rounded-lg p-6" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white', textAlign: 'center' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto text-2xl font-bold text-white"
              style={{ backgroundColor: '#C49228' }}
            >
              {union.name.charAt(0)}
            </div>
            <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              {union.name} LTD
            </h3>
            <div className="space-y-2 mb-4">
              <div>
                <p className="text-xs" style={{ color: '#746C64' }}>Location</p>
                <p className="text-xs font-semibold" style={{ color: '#1A1714' }}>{union.location}</p>
              </div>
              <div>
                <p className="text-xs" style={{ color: '#746C64' }}>Members</p>
                <p className="text-xs font-semibold" style={{ color: '#1B3D2B' }}>{union.memberCount === null ? '—' : formatNumber(union.memberCount)}</p>
              </div>
            </div>
            <button onClick={() => setViewing(union)} className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
              View Details
            </button>
          </div>
        ))}
      </div>
      {viewing && <UnionDetailsModal union={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}

export default function CooperativeUnionsSection() {
  return <Loaded resource={RESOURCES.unions}>{items => <CooperativeUnionsView items={items} />}</Loaded>
}
