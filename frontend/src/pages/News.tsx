import { useState } from 'react'
import { useNavigate } from 'react-router'
import { newsImage } from '../api/news'
import { RESOURCES } from '../api/resources'
import type { NewsCategory, NewsPost } from '../api/types'
import { useResource } from '../api/useResource'
import { ResourceStatus } from '../components/Loaded'
import Reveal from '../components/Reveal'
import { formatMonthYear, NEWS_CATEGORY_LABELS } from '../lib/format'

const categories: ('All' | NewsCategory)[] = ['All', 'TCTA_NEWS', 'CASHEW_INDUSTRY', 'MARKET_UPDATE', 'REGULATORY']
const label = (category: 'All' | NewsCategory) => (category === 'All' ? 'All' : NEWS_CATEGORY_LABELS[category])

export default function News() {
  const [active, setActive] = useState<'All' | NewsCategory>('All')
  const news = useResource(RESOURCES.news)
  const navigate = useNavigate()
  const open = (post: NewsPost) => {
    navigate(`/news/${post.id}`)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="pt-16">
      {/* Header */}
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: '#C49228' }}>
            Updates
          </p>
          <h1 className="text-5xl font-bold text-white mb-4" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            News & Updates
          </h1>
          <p className="text-base mx-auto" style={{ color: '#7FA891', fontWeight: 300 }}>
            News from TCTA and the cashew industry, market updates and regulatory information.
          </p>
        </div>
      </div>

      <section className="py-10 md:py-20 bg-white max-w-7xl mx-auto px-6 lg:px-12">
        {/* Category Filter */}
        <div className="chip-row flex flex-wrap gap-2 mb-8 md:mb-12 justify-center -mx-6 px-6 md:mx-0 md:px-0">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
              style={{
                backgroundColor: active === cat ? '#0F2118' : 'transparent',
                color: active === cat ? 'white' : '#4D4540',
                border: `1px solid ${active === cat ? '#0F2118' : '#E5E0D8'}`,
              }}
              onMouseEnter={e => { if (active !== cat) e.currentTarget.style.borderColor = '#4D4540' }}
              onMouseLeave={e => { if (active !== cat) e.currentTarget.style.borderColor = '#E5E0D8' }}
            >
              {label(cat)}
            </button>
          ))}
        </div>

        <ResourceStatus state={news} onRetry={news.reload}>
          {posts => {
            const filtered = active === 'All' ? posts : posts.filter(p => p.category === active)
            if (filtered.length === 0) {
              return <p className="text-center text-sm py-10" style={{ color: '#746C64' }}>No news here yet.</p>
            }
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((post, i) => (
                  <Reveal key={post.id} delay={i * 60}>
                    <article
                      onClick={() => open(post)}
                      className="bg-white rounded-xl overflow-hidden cursor-pointer card-lift"
                      style={{ border: '1px solid #E5E0D8' }}
                    >
                      <div
                        className="bg-cover bg-center"
                        style={{
                          height: 200,
                          backgroundColor: '#D9EDE2',
                          backgroundImage: `url(${newsImage(post)})`,
                        }}
                      />
                      <div className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <span
                            className="text-xs font-semibold px-2.5 py-1 rounded-full"
                            style={{ backgroundColor: '#F4F4F4', color: '#746C64' }}
                          >
                            {NEWS_CATEGORY_LABELS[post.category]}
                          </span>
                          <span className="text-xs" style={{ color: '#A09890' }}>{formatMonthYear(post.publishedOn)}</span>
                        </div>
                        <h3
                          className="font-semibold mb-3 leading-snug"
                          style={{ color: '#0F2118', fontFamily: 'Lora, Georgia, serif', fontSize: '0.95rem' }}
                        >
                          {post.title}
                        </h3>
                        <p className="text-xs leading-relaxed mb-5" style={{ color: '#746C64' }}>
                          {post.summary}
                        </p>
                        <button
                          onClick={e => {
                            e.stopPropagation()
                            open(post)
                          }}
                          className="text-xs font-semibold"
                          style={{ color: '#1B3D2B' }}
                        >
                          Read More →
                        </button>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )
          }}
        </ResourceStatus>

      </section>
    </div>
  )
}
