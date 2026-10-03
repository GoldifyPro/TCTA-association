import Reveal from '../components/Reveal'

const events = [
  {
    type: 'Member Meeting',
    title: 'TCTA Member Assembly — 2026 Season Opening',
    month: 'Oct',
    year: '2026',
    location: 'Mtwara, Tanzania',
    dateDetail: 'Date to be confirmed',
    desc: 'The annual member assembly to discuss TCTA operations, plans for the 2026 cashew season and key issues affecting traders.',
    img: '1573555657105-47a0bb37c3ea',
  },
  {
    type: 'Training',
    title: 'Member Orientation: One-Stop Centre & Member Services',
    month: 'Oct',
    year: '2026',
    location: 'Mtwara, Tanzania',
    dateDetail: 'Date to be confirmed',
    desc: 'An orientation session for new TCTA members covering how to use the One-Stop Centre, how to lodge a claim and other member services.',
    img: '1741635914985-256817ecba26',
  },
  {
    type: 'Industry Event',
    title: 'Tanzania Cashew Industry Convention 2026',
    month: 'Nov',
    year: '2026',
    location: 'Dar es Salaam, Tanzania',
    dateDetail: 'Date to be confirmed',
    desc: 'The annual cashew industry convention bringing together traders, buyers, government officials and industry stakeholders.',
    img: '1778079247396-9c0e01c83c8b',
  },
  {
    type: 'TCTA Meeting',
    title: 'TCTA Leadership Council Quarterly Meeting',
    month: 'Dec',
    year: '2026',
    location: 'Mtwara, Tanzania',
    dateDetail: 'Date to be confirmed',
    desc: 'Quarterly meeting of the TCTA Leadership Council to review operations, finances and member feedback.',
    img: '1744973055006-a1c7dd30da62',
  },
]

export default function Events() {
  return (
    <div className="pt-16">
      {/* Header */}
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: '#C49228' }}>
            What's On
          </p>
          <h1 className="text-5xl font-bold text-white mb-4" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            Events
          </h1>
          <p className="text-base mx-auto" style={{ color: '#7FA891', fontWeight: 300 }}>
            Member meetings, training sessions, industry events and TCTA gatherings.
          </p>
        </div>
      </div>

      <section className="py-20 bg-white max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 auto-rows-fr">
          {events.map((event, i) => (
            <Reveal key={i} delay={i * 70}>
              <div
                className="bg-white rounded-xl overflow-hidden cursor-pointer transition-shadow h-full flex flex-col"
                style={{ border: '1px solid #E5E0D8' }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
              >
                {/* Image */}
                <div
                  className="w-full h-48 bg-cover bg-center shrink-0"
                  style={{
                    backgroundColor: '#D9EDE2',
                    backgroundImage: `url(https://images.unsplash.com/photo-${event.img}?w=600&h=300&fit=crop&auto=format)`,
                  }}
                />

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                  {/* Date and Type */}
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="text-sm font-bold"
                      style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118' }}
                    >
                      {event.month} {event.year}
                    </span>
                    <span
                      className="text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: '#F4F4F4', color: '#4D4540' }}
                    >
                      {event.type}
                    </span>
                  </div>

                  {/* Title */}
                  <h3
                    className="font-bold mb-3 text-sm leading-snug"
                    style={{ color: '#0F2118', fontFamily: 'Lora, Georgia, serif' }}
                  >
                    {event.title}
                  </h3>

                  {/* Location and Date Detail */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="text-xs" style={{ color: '#A09890' }}>
                      📍 {event.location}
                    </span>
                    <span className="text-xs" style={{ color: '#A09890' }}>
                      {event.dateDetail}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-xs leading-relaxed" style={{ color: '#4D4540' }}>
                    {event.desc}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}
