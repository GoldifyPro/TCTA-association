import { useState } from 'react'
import { RESOURCES } from '../../../api/resources'
import type { MarketBulletin } from '../../../api/types'
import { useResource } from '../../../api/useResource'
import { ResourceStatus } from '../../../components/Loaded'
import { formatDateShort } from '../../../lib/format'
import BulletinModal from '../BulletinModal'

/** Admin › Marketing Bulletins: every bulletin, drafts too. */
export default function BulletinsSection() {
  const state = useResource(RESOURCES.adminBulletins)
  // undefined: closed; null: writing a new bulletin.
  const [editing, setEditing] = useState<MarketBulletin | null | undefined>(undefined)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Marketing Bulletins
        </h2>
        <button
          onClick={() => setEditing(null)}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + New Bulletin
        </button>
      </div>
      <ResourceStatus state={state} onRetry={state.reload}>
        {bulletins =>
          bulletins.length === 0 ? (
            <p className="text-sm py-6" style={{ color: '#746C64' }}>No bulletins yet. Write the first one with + New Bulletin.</p>
          ) : (
            <div className="space-y-4">
              {bulletins.map(bulletin => (
                <div key={bulletin.id} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold mb-1" style={{ color: '#1B3D2B' }}>
                        {bulletin.issueNumber && <span style={{ color: '#C49228' }}>Issue {bulletin.issueNumber} · </span>}
                        {bulletin.title}
                      </h3>
                      <p className="text-xs" style={{ color: '#746C64' }}>
                        {bulletin.period} · Published: {formatDateShort(bulletin.publishedOn)}
                        {!bulletin.pdfUrl && ' · no PDF'}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: bulletin.status === 'PUBLISHED' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                      {bulletin.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                    </span>
                    <button
                      onClick={() => setEditing(bulletin)}
                      aria-label={`Edit ${bulletin.title}`}
                      className="text-xs px-3 py-1.5 rounded font-semibold"
                      style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </ResourceStatus>
      {editing !== undefined && (
        <BulletinModal
          key={editing?.id ?? 'new'}
          bulletin={editing}
          onSaved={() => {
            setEditing(undefined)
            state.reload()
          }}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  )
}
