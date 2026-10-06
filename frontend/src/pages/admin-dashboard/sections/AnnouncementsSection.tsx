import { useState } from 'react'
import { RESOURCES } from '../../../api/resources'
import type { NewsPost } from '../../../api/types'
import { useResource } from '../../../api/useResource'
import { ResourceStatus } from '../../../components/Loaded'
import { formatDateShort, NEWS_CATEGORY_LABELS } from '../../../lib/format'
import NewsModal from '../NewsModal'

/** Admin › Announcements: News & Updates posts, drafts included. */
export default function AnnouncementsSection() {
  const state = useResource(RESOURCES.adminNews)
  // undefined: closed; null: writing a new post.
  const [editing, setEditing] = useState<NewsPost | null | undefined>(undefined)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Manage News & Updates
        </h2>
        <button
          onClick={() => setEditing(null)}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + New Post
        </button>
      </div>
      <ResourceStatus state={state} onRetry={state.reload}>
        {posts =>
          posts.length === 0 ? (
            <p className="text-sm py-6" style={{ color: '#746C64' }}>No posts yet. Write the first one with + New Post.</p>
          ) : (
            <div className="space-y-4">
              {posts.map(post => (
                <div key={post.id} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold mb-1" style={{ color: '#1B3D2B' }}>{post.title}</h3>
                      <p className="text-xs" style={{ color: '#746C64' }}>
                        {NEWS_CATEGORY_LABELS[post.category]} · {formatDateShort(post.publishedOn)}
                      </p>
                    </div>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: post.status === 'PUBLISHED' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}
                    >
                      {post.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                    </span>
                    <button
                      onClick={() => setEditing(post)}
                      aria-label={`Edit ${post.title}`}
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
        <NewsModal
          key={editing?.id ?? 'new'}
          post={editing}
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
