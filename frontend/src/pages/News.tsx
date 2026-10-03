import Reveal from '../components/Reveal'
import { useState } from 'react'

const categories = ['All', 'TCTA News', 'Cashew Industry', 'Market Updates', 'Regulatory', 'Announcements']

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
    title: 'Tanzania Remains East Africa\'s Largest Cashew Producer',
    desc: 'Tanzania continues to rank as the largest cashew producer in East Africa, with the southern regions of Mtwara and Lindi accounting for the majority of national production.',
    img: '1741635914985-256817ecba26',
  },
]

export default function News() {
  const [active, setActive] = useState('All')
  const filtered = active === 'All' ? articles : articles.filter(a => a.category === active)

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
            TCTA announcements, cashew industry news, market updates and regulatory information.
          </p>
        </div>
      </div>

      <section className="py-20 bg-white max-w-7xl mx-auto px-6 lg:px-12">
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-12 justify-center">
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
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article, i) => (
            <Reveal key={i} delay={i * 60}>
              <article
                className="bg-white rounded-xl overflow-hidden cursor-pointer card-lift"
                style={{ border: '1px solid #E5E0D8' }}
              >
                <div
                  className="bg-cover bg-center"
                  style={{
                    height: 200,
                    backgroundColor: '#D9EDE2',
                    backgroundImage: `url(https://images.unsplash.com/photo-${article.img}?w=600&h=300&fit=crop&auto=format)`,
                  }}
                />
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span
                      className="text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: '#F4F4F4', color: '#746C64' }}
                    >
                      {article.category}
                    </span>
                    <span className="text-xs" style={{ color: '#A09890' }}>{article.date}</span>
                  </div>
                  <h3
                    className="font-semibold mb-3 leading-snug"
                    style={{ color: '#0F2118', fontFamily: 'Lora, Georgia, serif', fontSize: '0.95rem' }}
                  >
                    {article.title}
                  </h3>
                  <p className="text-xs leading-relaxed mb-5" style={{ color: '#746C64' }}>
                    {article.desc}
                  </p>
                  <span className="text-xs font-semibold" style={{ color: '#1B3D2B' }}>
                    Read More →
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

      </section>
    </div>
  )
}
