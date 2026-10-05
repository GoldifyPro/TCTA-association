import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { NewsPost } from '../../../api/types'
import { formatMonthYear, NEWS_CATEGORY_LABELS } from '../../../lib/format'

function UpdatesView({ items }: { items: NewsPost[] }) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
        TCTA Updates
      </h1>
      {items.length === 0 && <p className="text-sm" style={{ color: '#746C64' }}>No news yet.</p>}
      <div className="space-y-4">
        {items.map(update => (
          <div key={update.id} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E0D8CE' }}>
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}
              >
                {NEWS_CATEGORY_LABELS[update.category]}
              </span>
              <span className="text-xs" style={{ color: '#746C64' }}>{formatMonthYear(update.publishedOn)}</span>
            </div>
            <h3 className="font-semibold mb-2" style={{ color: '#1A1714', fontFamily: 'Lora, Georgia, serif' }}>
              {update.title}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#3D3830' }}>{update.summary}</p>
            <a
              href={`/news/${update.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-3 text-xs font-semibold"
              style={{ color: '#1B3D2B' }}
            >
              Read more →
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Member › Updates: the same published News & Updates as the website. */
export default function UpdatesSection() {
  return <Loaded resource={RESOURCES.news}>{items => <UpdatesView items={items} />}</Loaded>
}
