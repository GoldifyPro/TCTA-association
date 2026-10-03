import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { Bulletin } from '../../../api/types'
import { PUBLICATION_STATUS_LABELS, formatDateShort } from '../../../lib/format'

function BulletinsView({ items }: { items: Bulletin[] }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Marketing Bulletins
        </h2>
        <button
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + New Bulletin
        </button>
      </div>
      <div className="space-y-4">
        {items.map((bulletin, i) => (
          <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-bold mb-1" style={{ color: '#1B3D2B' }}>{bulletin.title}</h3>
                <p className="text-xs" style={{ color: '#746C64' }}>Published: {formatDateShort(bulletin.publishedAt)}</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: bulletin.status === 'PUBLISHED' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                {PUBLICATION_STATUS_LABELS[bulletin.status]}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function BulletinsSection() {
  return <Loaded resource={RESOURCES.adminBulletins}>{items => <BulletinsView items={items} />}</Loaded>
}
