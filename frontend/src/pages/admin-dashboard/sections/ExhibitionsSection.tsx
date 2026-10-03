import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { Exhibition } from '../../../api/types'
import { EXHIBITION_STATUS_LABELS, formatDateRange } from '../../../lib/format'

function ExhibitionsView({ items }: { items: Exhibition[] }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Exhibitions
        </h2>
        <button
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + Add Exhibition
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((exhibition, i) => (
          <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
            <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>{exhibition.name}</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span style={{ color: '#746C64' }}>Location:</span>
                <span style={{ color: '#1A1714' }}>{exhibition.location}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: '#746C64' }}>Dates:</span>
                <span style={{ color: '#1A1714' }}>{formatDateRange(exhibition.startDate, exhibition.endDate)}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid #E0D8CE' }}>
                <span style={{ color: '#746C64' }}>Status:</span>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                  {EXHIBITION_STATUS_LABELS[exhibition.status]}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ExhibitionsSection() {
  return <Loaded resource={RESOURCES.adminExhibitions}>{items => <ExhibitionsView items={items} />}</Loaded>
}
