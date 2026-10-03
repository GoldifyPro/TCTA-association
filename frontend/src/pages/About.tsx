import Reveal from '../components/Reveal'
import { useNav } from '../navigation'

export default function About() {
  const navigate = useNav()

  return (
    <div className="pt-16">
      {/* Header */}
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-base font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            The Association
          </p>
          <h1 className="text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            About TCTA
          </h1>
          <p className="text-base" style={{ color: '#7FA891', fontWeight: 300 }}>
            Tanzania Cashew Exporters Association
          </p>
        </div>
      </div>

      {/* Background */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <Reveal direction="left">
              <div className="text-center lg:text-left">
                <p className="text-base font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                  Our Background
                </p>
                <h2 className="text-4xl font-bold mb-6 leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                  Formed by traders, for everyone.
                </h2>
                <div className="space-y-4" style={{ color: '#4D4540' }}>
                  <p className="text-base leading-relaxed">
                    TCTA Limited was founded in 2018 by a group of cashew traders based in Mtwara, the heart of Tanzania's cashew belt. They saw that buyers faced the same problems every season—disputed weights, quality claims, warehouse issues and fraud—and that each trader was left to fight these battles alone.
                  </p>
                  <p className="text-base leading-relaxed">
                    <em>Problems that are hard to solve alone are easier to solve together.</em> Our aim reaches beyond traders. A healthy cashew sector depends on farmers being paid fairly and on time, on traders and buyers working with confidence, and on regulators having a reliable partner in the trade. TCTA protects the interests of this whole ecosystem so that the sector grows for everyone in it.
                  </p>
                  <p className="text-base leading-relaxed">
                    The association was registered in Dar es Salaam as a company limited by guarantee, with no share capital, so it exists to serve its members, not to make a profit from them. In 2026 the founders are renewing TCTA with a stronger presence on the ground: a seasonal office in Mtwara where members can bring issues and get support in one place.
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal direction="right" delay={100}>
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1741635914985-256817ecba26?w=700&h=520&fit=crop&auto=format"
                  alt="Cashew production in Tanzania"
                  className="rounded-xl w-full object-cover"
                  style={{ height: 460 }}
                />
                <div
                  className="absolute -bottom-5 -left-5 bg-white rounded-xl px-6 py-5 hidden lg:block"
                  style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.10)', border: '1px solid #E5E0D8' }}
                >
                  <div className="text-2xl font-bold mb-0.5" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Since 2018</div>
                  <div className="text-xs" style={{ color: '#746C64' }}>Incorporated in Tanzania</div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16" style={{ backgroundColor: '#F7F5F0' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Reveal direction="left">
              <div
                className="rounded-xl p-8 h-full transition-all duration-300 hover:shadow-lg"
                style={{
                  backgroundColor: '#1B3D2B',
                  border: '1px solid rgba(196, 146, 40, 0.2)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                }}
              >
                <div className="mb-6">
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <circle cx="16" cy="16" r="14" stroke="#C49228" strokeWidth="1.5" />
                    <path d="M16 10v12M10 16h12" stroke="#C49228" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                  Our Mission
                </p>
                <h2 className="text-2xl font-bold mb-4 leading-tight text-white" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.01em' }}>
                  Protect the cashew ecosystem
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: '#A2CCB5' }}>
                  We protect the interests of farmers, traders, buyers and exporters by resolving problems collectively, promoting fair trade and helping the sector grow.
                </p>
              </div>
            </Reveal>

            <Reveal direction="right" delay={100}>
              <div
                className="rounded-xl p-8 h-full transition-all duration-300 hover:shadow-lg"
                style={{
                  backgroundColor: '#1B3D2B',
                  border: '1px solid rgba(196, 146, 40, 0.2)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                }}
              >
                <div className="mb-6">
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M16 4L20.5 13h9l-7.2 5.4L21 27l-5-3.9L11 27l2.7-8.6L6.5 13h9L16 4Z" stroke="#C49228" strokeWidth="1.5" fill="none" />
                  </svg>
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                  Our Vision
                </p>
                <h2 className="text-2xl font-bold mb-4 leading-tight text-white" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.01em' }}>
                  A thriving cashew sector
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: '#A2CCB5' }}>
                  A growing, fair and trusted sector where farmers prosper, traders operate with confidence and regulators have a strong partner.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Who We Protect */}
      <section className="py-20" style={{ backgroundColor: '#F4F4F4' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-base font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                Our Commitment
              </p>
              <h2 className="text-4xl font-bold leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                Who We Protect
              </h2>
              <p className="text-base leading-relaxed max-w-2xl mx-auto mt-5" style={{ color: '#4D4540' }}>
                The sector grows only when every link in the chain is strong.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Farmers',
                desc: 'Fair prices, prompt payment and honest grading and weighing, so farmers keep investing in their trees.',
              },
              {
                title: 'Traders & Exporters',
                desc: 'A single place to lodge claims, resolve disputes and get support through the season.',
              },
              {
                title: 'Importers',
                desc: 'Vetting of exporters so buyers know they are dealing with reliable sellers, and we resolve issues or disputes among members.',
              },
              {
                title: 'Regulatory Authorities',
                desc: 'An organised, accountable partner that helps put regulations into practice, including clearance before CBT licensing.',
              },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 70}>
                <div
                  className="bg-white rounded-2xl p-8 h-full card-lift"
                  style={{ border: '1px solid #E5E0D8', boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}
                >
                  <h3
                    className="text-lg font-semibold mb-4"
                    style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Unity CTA — medium green, distinct from footer */}
      <section className="py-24" style={{ backgroundColor: '#1B3D2B' }}>
        <div className="max-w-3xl mx-auto px-6 lg:px-12 text-center">
          <Reveal>
            <p className="text-base font-semibold uppercase tracking-widest mb-4" style={{ color: '#C49228' }}>
              Our Belief
            </p>
            <h2 className="text-4xl font-bold text-white mb-6 leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.02em' }}>
              Strength in Unity
            </h2>
            <p className="text-lg leading-relaxed mb-10" style={{ color: '#A2CCB5', fontWeight: 300 }}>
              A single trader facing an issue with a warehouse operator, a quality dispute or a
              regulatory problem is often alone. A community of organised traders, speaking with
              one voice, is heard. TCTA exists to ensure that Tanzania's cashew traders are never
              alone when it matters most.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button
                onClick={() => navigate('register')}
                className="px-8 py-3.5 rounded-lg text-white font-semibold text-sm transition-all duration-200"
                style={{ backgroundColor: '#C49228' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#A37820')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#C49228')}
              >
                Apply for Membership
              </button>
              <button
                onClick={() => navigate('what-we-do')}
                className="px-8 py-3.5 rounded-lg font-semibold text-sm transition-all duration-200"
                style={{ color: 'rgba(255,255,255,0.75)', border: '1px solid rgba(255,255,255,0.2)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.45)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)')}
              >
                What We Do
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Governance */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-base font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                Governance & Accountability
              </p>
              <h2 className="text-3xl font-bold mb-6 leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                Managed on Behalf of Members
              </h2>
              <p className="text-base leading-relaxed mb-5" style={{ color: '#4D4540' }}>
                TCTA is governed by a Leadership Council drawn from its membership. The association
                is managed on behalf of its members and is accountable to them. Membership
                contributions support the association's operational costs and the activities it
                carries out for the benefit of members.
              </p>
              <p className="text-base leading-relaxed" style={{ color: '#4D4540' }}>
                TCTA is committed to transparency in how it operates and how member contributions
                are used. The association's accounts and activities are reported to members and
                managed in accordance with its constitution and applicable laws.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
