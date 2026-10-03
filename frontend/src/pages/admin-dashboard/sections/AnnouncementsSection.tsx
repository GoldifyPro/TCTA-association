import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { Announcement } from '../../../api/types'
import { ANNOUNCEMENT_TYPE_LABELS, formatDateShort } from '../../../lib/format'

function AnnouncementsView({ items }: { items: Announcement[] }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Manage Announcements
        </h2>
        <button className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
          + New Announcement
        </button>
      </div>
      <div className="space-y-4">
        {items.map((announcement, i) => (
          <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-bold mb-1" style={{ color: '#1B3D2B' }}>{announcement.title}</h3>
                <p className="text-xs" style={{ color: '#746C64' }}>{formatDateShort(announcement.publishedAt)}</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: announcement.type === 'ALERT' ? '#FEE2E2' : announcement.type === 'UPDATE' ? '#fef9c3' : '#dbeafe', color: '#1B3D2B' }}>
                {ANNOUNCEMENT_TYPE_LABELS[announcement.type]}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AnnouncementsSection() {
  return <Loaded resource={RESOURCES.announcements}>{items => <AnnouncementsView items={items} />}</Loaded>
}
