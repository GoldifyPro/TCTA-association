import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { Exhibition } from '../../../api/types'
import { EXHIBITION_STATUS_LABELS, formatDateRange } from '../../../lib/format'

function ExhibitionsView({ items }: { items: Exhibition[] }) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Exhibitions</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((expo, i) => (
          <div key={i} className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white' }}>
            <div className="h-40 bg-cover bg-center" style={{ backgroundImage: `url(${expo.imageUrl})` }} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{expo.id}</p>
                  <h3 className="text-sm font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{expo.name}</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0" style={{
                  backgroundColor: expo.status === 'COMPLETED' ? '#F4F4F4' : expo.status === 'UPCOMING' ? '#C9E5D4' : '#FEF3C7',
                  color: expo.status === 'COMPLETED' ? '#746C64' : expo.status === 'UPCOMING' ? '#1B3D2B' : '#7A5C10'
                }}>
                  {EXHIBITION_STATUS_LABELS[expo.status]}
                </span>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Location:</span>
                  <span style={{ color: '#1A1714' }}>{expo.location}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Dates:</span>
                  <span className="font-bold" style={{ color: '#1B3D2B' }}>{formatDateRange(expo.startDate, expo.endDate)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Booth:</span>
                  <span style={{ color: '#1A1714' }}>{expo.booth}</span>
                </div>
                <div className="flex justify-between text-xs pt-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                  <span style={{ color: '#746C64' }}>Contact:</span>
                  <span style={{ color: '#1A1714' }}>{expo.contact}</span>
                </div>
              </div>
              <button className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                {expo.status === 'COMPLETED' ? 'View Report' : 'Learn More'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ExhibitionsSection() {
  return <Loaded resource={RESOURCES.exhibitions}>{items => <ExhibitionsView items={items} />}</Loaded>
}
