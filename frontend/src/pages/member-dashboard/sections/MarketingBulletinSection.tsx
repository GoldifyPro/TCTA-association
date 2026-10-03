import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { Bulletin } from '../../../api/types'
import { PUBLICATION_STATUS_LABELS, formatDateShort } from '../../../lib/format'

function MarketingBulletinView({ items }: { items: Bulletin[] }) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Marketing Bulletin</h1>
      <div className="space-y-5">
        {items.map((bulletin, i) => (
          <div key={i} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#F4F4F4', color: '#746C64' }}>
                    {bulletin.category}
                  </span>
                  <span className="text-xs" style={{ color: '#A09890' }}>{formatDateShort(bulletin.publishedAt)}</span>
                </div>
                <h3 className="text-base font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  {bulletin.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>
                  {bulletin.content}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="px-3 py-1.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                  {PUBLICATION_STATUS_LABELS[bulletin.status]}
                </span>
              </div>
            </div>
            <div className="pt-4 flex gap-2" style={{ borderTop: '1px solid #E5E0D8' }}>
              <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Read More
              </button>
              <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Share
              </button>
              <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Archive
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MarketingBulletinSection() {
  return <Loaded resource={RESOURCES.bulletins}>{items => <MarketingBulletinView items={items} />}</Loaded>
}
