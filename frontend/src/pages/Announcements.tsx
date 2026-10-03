import { useState, useEffect } from 'react'
import { useAppCtx } from '../AppContext'

type Tab = 'news' | 'events'

const newsCategories = ['All', 'TCTA News', 'Cashew Industry', 'Market Updates', 'Regulatory']

const articles = [
  {
    category: 'TCTA News',
    date: 'September 2026',
    title: 'TCTA One-Stop Centre Opens for the 2026 Cashew Season',
    desc: 'The TCTA One-Stop Centre in Mtwara is now operational for the 2026 cashew buying season. Members can submit issues and claims through the member portal or by visiting the centre directly.',
    img: '1573555657105-47a0bb37c3ea',
  },
  {
    category: 'Announcements',
    date: 'September 2026',
    title: 'Membership Registration Now Open for the 2026 Season',
    desc: 'TCTA is now accepting membership applications for the 2026 cashew season. Cashew traders who wish to benefit from collective representation and support are encouraged to apply.',
    img: '1741635914985-256817ecba26',
  },
  {
    category: 'Regulatory',
    date: 'August 2026',
    title: 'Tanzania Cashew Board: Quality Standards Update for 2026',
    desc: 'The Tanzania Cashew Board has issued updated quality standards and grading specifications for the 2026 buying season. Members are advised to familiarise themselves with these updates.',
    img: '1710141530542-f792450e736e',
  },
  {
    category: 'Market Updates',
    date: 'August 2026',
    title: 'Cashew Market Overview: 2026 Season Outlook',
    desc: 'A summary of current market conditions, indicative prices and factors expected to influence the 2026 cashew buying season in Tanzania.',
    img: '1778079247396-9c0e01c83c8b',
  },
  {
    category: 'TCTA News',
    date: 'July 2026',
    title: 'TCTA Leadership Council Meeting — July 2026',
    desc: 'TCTA held its quarterly Leadership Council meeting in Mtwara. Key items discussed included preparation for the 2026 season, membership targets and operational planning.',
    img: '1744973055006-a1c7dd30da62',
  },
  {
    category: 'Cashew Industry',
    date: 'June 2026',
    title: "Tanzania Remains East Africa's Largest Cashew Producer",
    desc: 'Tanzania continues to rank as the largest cashew producer in East Africa, with the southern regions of Mtwara and Lindi accounting for the majority of national production.',
    img: '1741635914985-256817ecba26',
  },
]

const events = [
  {
    type: 'Member Meeting',
    title: 'TCTA Member Assembly — 2026 Season Opening',
    date: 'October 2026',
    dateDetail: 'Date to be confirmed',
    location: 'Mtwara, Tanzania',
    desc: 'The annual member assembly to discuss TCTA operations, plans for the 2026 cashew season and key issues affecting traders.',
    color: '#1B3D2B',
    bgColor: '#C9E5D4',
  },
  {
    type: 'Training',
    title: 'Member Orientation: One-Stop Centre & Member Services',
    date: 'October 2026',
    dateDetail: 'Date to be confirmed',
    location: 'Mtwara, Tanzania',
    desc: 'An orientation session for new TCTA members covering how to use the One-Stop Centre, how to lodge a claim and other member services.',
    color: '#1d4ed8',
    bgColor: '#dbeafe',
  },
  {
    type: 'Industry Event',
    title: 'Tanzania Cashew Industry Convention 2026',
    date: 'November 2026',
    dateDetail: 'Date to be confirmed',
    location: 'Dar es Salaam, Tanzania',
    desc: 'The annual cashew industry convention bringing together traders, buyers, government officials and industry stakeholders.',
    color: '#7A5C10',
    bgColor: '#FAF0D4',
  },
  {
    type: 'TCTA Meeting',
    title: 'TCTA Leadership Council Quarterly Meeting',
    date: 'December 2026',
    dateDetail: 'Date to be confirmed',
    location: 'Mtwara, Tanzania',
    desc: 'Quarterly meeting of the TCTA Leadership Council to review operations, finances and member feedback.',
    color: '#1B3D2B',
    bgColor: '#C9E5D4',
  },
]

export default function Announcements() {
  const { announcementsTab } = useAppCtx()
  const [tab, setTab] = useState<Tab>(announcementsTab)
  const [activeCategory, setActiveCategory] = useState('All')

  // Sync when the context tab changes (e.g. clicking dropdown again)
  useEffect(() => {
    setTab(announcementsTab)
  }, [announcementsTab])

  const filtered = activeCategory === 'All' ? articles : articles.filter(a => a.category === activeCategory)

  return (
    <div className="pt-16">
      <div style={{ backgroundColor: '#1B3D2B' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            Stay Informed
          </p>
          <h1
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: 'Lora, Georgia, serif' }}
          >
            Announcements
          </h1>
          <p className="text-base mx-auto" style={{ color: '#A2CCB5' }}>
            TCTA news, industry updates, market information and upcoming events.
          </p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="bg-white" style={{ borderBottom: '1px solid #E0D8CE' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex gap-0">
            {([
              { key: 'news', label: 'News & Updates' },
              { key: 'events', label: 'Events' },
            ] as { key: Tab; label: string }[]).map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className="px-6 py-4 text-sm font-semibold transition-colors"
                style={{
                  color: tab === t.key ? '#1B3D2B' : '#746C64',
                  borderBottom: tab === t.key ? '2px solid #1B3D2B' : '2px solid transparent',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="py-16 max-w-7xl mx-auto px-6 lg:px-8">

        {/* ── NEWS TAB ── */}
        {tab === 'news' && (
          <>
            {/* Category filter */}
            <div className="flex flex-wrap gap-2 mb-10 justify-center">
              {newsCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: activeCategory === cat ? '#1B3D2B' : 'white',
                    color: activeCategory === cat ? 'white' : '#3D3830',
                    border: `1px solid ${activeCategory === cat ? '#1B3D2B' : '#E0D8CE'}`,
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((article, i) => (
                <article
                  key={i}
                  className="bg-white rounded-lg overflow-hidden cursor-pointer transition-shadow"
                  style={{ border: '1px solid #E0D8CE' }}
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
                >
                  <div
                    className="h-48 bg-cover bg-center"
                    style={{
                      backgroundColor: '#C9E5D4',
                      backgroundImage: `url(https://images.unsplash.com/photo-${article.img}?w=600&h=300&fit=crop&auto=format)`,
                    }}
                  />
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <span
                        className="text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}
                      >
                        {article.category}
                      </span>
                      <span className="text-xs" style={{ color: '#746C64' }}>{article.date}</span>
                    </div>
                    <h3
                      className="font-bold mb-3 text-sm leading-snug"
                      style={{ color: '#1A1714', fontFamily: 'Lora, Georgia, serif' }}
                    >
                      {article.title}
                    </h3>
                    <p className="text-xs leading-relaxed mb-4" style={{ color: '#3D3830' }}>
                      {article.desc}
                    </p>
                    <span className="text-xs font-semibold" style={{ color: '#1B3D2B' }}>
                      Read More →
                    </span>
                  </div>
                </article>
              ))}
            </div>

          </>
        )}

        {/* ── EVENTS TAB ── */}
        {tab === 'events' && (
          <>
            <div className="space-y-6">
              {events.map((event, i) => (
                <div
                  key={i}
                  className="bg-white rounded-lg p-8 flex flex-col md:flex-row gap-8 transition-shadow cursor-pointer"
                  style={{ border: '1px solid #E0D8CE' }}
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)')}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
                >
                  {/* Date block */}
                  <div
                    className="flex flex-col items-center justify-center rounded-lg p-6 shrink-0 w-full md:w-36 text-center"
                    style={{ backgroundColor: '#F4F4F4', border: '1px solid #E0D8CE' }}
                  >
                    <div className="text-2xl font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                      {event.date.split(' ')[0]}
                    </div>
                    <div className="text-sm font-medium" style={{ color: '#746C64' }}>
                      {event.date.split(' ')[1]}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full"
                        style={{ backgroundColor: event.bgColor, color: event.color }}
                      >
                        {event.type}
                      </span>
                      <span className="text-xs" style={{ color: '#746C64' }}>📍 {event.location}</span>
                      <span className="text-xs" style={{ color: '#746C64' }}>{event.dateDetail}</span>
                    </div>
                    <h3
                      className="font-bold text-lg mb-3"
                      style={{ fontFamily: 'Lora, Georgia, serif', color: '#1A1714' }}
                    >
                      {event.title}
                    </h3>
                    <p className="text-sm leading-relaxed mb-4" style={{ color: '#3D3830' }}>
                      {event.desc}
                    </p>
                    <span className="text-xs font-semibold" style={{ color: '#1B3D2B' }}>
                      View Details →
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </>
        )}
      </section>
    </div>
  )
}
