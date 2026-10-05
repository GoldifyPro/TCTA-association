import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { ApiError } from '../api/client'
import { fileUrl, getNewsPost, newsImage } from '../api/news'
import type { NewsPost } from '../api/types'
import { formatDateLong, NEWS_CATEGORY_LABELS } from '../lib/format'
import { useNav } from '../navigation'

/** One News & Updates post in full (`/news/<id>`), opened from Read More. */
export default function NewsArticle() {
  const { id } = useParams()
  const navigate = useNav()
  const [post, setPost] = useState<NewsPost | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getNewsPost(Number(id), controller.signal).then(setPost, (err: unknown) => {
      if (controller.signal.aborted) return
      setError(err instanceof ApiError && err.status === 404 ? 'This news item is not available.' : 'Could not load this news item. Please try again.')
    })
    return () => controller.abort()
  }, [id])

  const back = (
    <button onClick={() => navigate('news')} className="text-sm font-semibold" style={{ color: '#1B3D2B' }}>
      ← Back to News
    </button>
  )

  if (!post) {
    return (
      <div className="pt-16 min-h-[60vh] bg-white">
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <p role={error ? 'alert' : 'status'} className="text-sm mb-6" style={{ color: error ? '#991B1B' : '#746C64' }}>
            {error || 'Loading…'}
          </p>
          {error && back}
        </div>
      </div>
    )
  }

  const paragraphs = (post.body || post.summary).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
  return (
    <div className="pt-16">
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.12)', color: '#C9E5D4' }}>
              {NEWS_CATEGORY_LABELS[post.category]}
            </span>
            <span className="text-xs" style={{ color: '#7FA891' }}>{formatDateLong(post.publishedOn)}</span>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.02em' }}>
            {post.title}
          </h1>
        </div>
      </div>

      <article className="bg-white">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <img src={newsImage(post)} alt="" className="w-full rounded-xl mb-10 object-cover" style={{ maxHeight: 420, backgroundColor: '#D9EDE2' }} />
          <div className="space-y-5">
            {paragraphs.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed whitespace-pre-line" style={{ color: '#3D3830' }}>{paragraph}</p>
            ))}
          </div>
          {post.attachmentUrl && (
            <a
              href={fileUrl(post.attachmentUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-10 px-5 py-3 rounded-lg text-sm font-semibold"
              style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
            >
              📄 {post.attachmentName || 'Download attachment'}
            </a>
          )}
          <div className="mt-12 pt-6" style={{ borderTop: '1px solid #E0D8CE' }}>{back}</div>
        </div>
      </article>
    </div>
  )
}
