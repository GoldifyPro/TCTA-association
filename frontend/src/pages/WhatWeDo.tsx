import Reveal from '../components/Reveal'
import { useNav } from '../navigation'

const activities = [
  {
    num: '01',
    title: 'Certificate of Clearance',
    desc: 'We register traders and issue the clearance certificate required for a CBT buying licence.',
  },
  {
    num: '02',
    title: 'Quality & Quantity Claims',
    desc: 'Lodge claims on grading and weight at our office, and we pursue them on behalf of members.',
  },
  {
    num: '03',
    title: 'Warehouse & Fraud Cases',
    desc: 'We help members resolve warehouse disputes, and we report and follow up fraud collectively, so no member faces it alone.',
  },
  {
    num: '04',
    title: 'Exporter Vetting',
    desc: 'We vet exporters so local and international buyers can be confident they are working with reliable sellers.',
  },
  {
    num: '05',
    title: 'Market Information',
    desc: 'We share market research and season updates that help members plan their buying.',
  },
  {
    num: '06',
    title: 'A Collective Voice',
    desc: 'We represent members to authorities and stakeholders on issues that affect the trade.',
  },
]

const processSteps = [
  { step: '01', title: 'Member Submits Issue', desc: 'The member describes their issue and provides supporting details through the portal or in person at the Mtwara office.' },
  { step: '02', title: 'TCTA Reviews', desc: 'The secretariat logs the issue, reviews the information provided and contacts the member if more detail is required.' },
  { step: '03', title: 'TCTA Follows Up', desc: 'TCTA engages with the relevant party — warehouse, authority or counterparty — on behalf of the member.' },
  { step: '04', title: 'Resolution', desc: 'The member is kept informed and the issue is followed through to a conclusion. TCTA does not simply receive complaints; we follow through.' },
]

const importantNotes = [
  'TCTA receives and reviews member issues — we do not guarantee or promise specific outcomes.',
  'Our role is to support, represent and advocate on behalf of members through proper channels.',
  'TCTA does not have judicial or regulatory authority — we work within the existing framework to support members.',
  'The strength of TCTA\'s representation depends on the quality and completeness of information provided by members.',
]

export default function WhatWeDo() {
  const navigate = useNav()

  return (
    <div className="pt-16">
      {/* Header */}
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            Our Activities
          </p>
          <h1 className="text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            What We Do
          </h1>
          <p className="text-base" style={{ color: '#7FA891', fontWeight: 300 }}>
            TCTA's work is practical, direct and focused on supporting members throughout
            the cashew trading seasons.
          </p>
        </div>
      </div>

      {/* Intro with image */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <Reveal direction="left">
              <div className="text-center lg:text-left">
                <p className="text-center text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                  Our Commitment
                </p>
                <h2 className="text-4xl font-bold mb-6 leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                  Standing beside every member, every season.
                </h2>
                <div className="space-y-4" style={{ color: '#4D4540' }}>
                  <p className="text-base leading-relaxed">
                    TCTA's work is practical, direct and focused on supporting members throughout the cashew trading seasons. From quality disputes to warehouse issues, we are the organised voice the ecosystem needs.
                  </p>
                  <p className="text-base leading-relaxed">
                    Whether a member faces a fraud case, a quantity shortage or a regulatory challenge, TCTA steps in — systematically, collectively and with authority.
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal direction="right" delay={100}>
              <div className="relative">
                <img
                  src="/cashenuts_image4.webp"
                  alt="TCTA members receiving support"
                  className="rounded-xl w-full object-cover"
                  style={{ height: 460 }}
                />
                <div
                  className="absolute -bottom-5 -left-5 bg-white rounded-xl px-6 py-5 hidden lg:block"
                  style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.10)', border: '1px solid #E5E0D8' }}
                >
                  <div className="text-2xl font-bold mb-0.5" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>7 Services</div>
                  <div className="text-xs" style={{ color: '#746C64' }}>For every member, every season</div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Activities — cards */}
      <section className="pb-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="mb-10 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>Services</p>
              <h2 className="text-4xl font-bold leading-tight text-center" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                How TCTA supports its members
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activities.map((item, i) => (
              <Reveal key={i} delay={i * 60}>
                <div
                  className="rounded-xl p-7 flex flex-col h-full transition-shadow duration-200 hover:shadow-lg"
                  style={{ border: '1px solid #E5E0D8', backgroundColor: '#FAFAF8' }}
                >
                  <div className="text-2xl font-bold mb-4" style={{ color: '#D4C9B8', fontFamily: 'Lora, Georgia, serif' }}>
                    {item.num}
                  </div>
                  <h3 className="text-lg font-semibold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* One-Stop Centre Explainer */}
      <section className="py-24" style={{ backgroundColor: '#F4F4F4' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
            <Reveal direction="left">
              <div className="text-center lg:text-left">
                <p className="text-xs font-semibold uppercase tracking-widest mb-5" style={{ color: '#C49228' }}>
                  Member Services
                </p>
                <h2 className="text-3xl font-bold mb-8 leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                  How the One-Stop Centre Works
                </h2>
                <p className="text-base leading-relaxed mb-10" style={{ color: '#4D4540' }}>
                  When a member has an issue, they can submit it through the TCTA One-Stop Centre
                  — either in person at the Mtwara office or through the member portal.
                </p>
                <div className="space-y-0">
                  {processSteps.map((s, i) => (
                    <div key={i} className="flex items-start gap-5 py-6" style={{ borderTop: '1px solid #E5E0D8' }}>
                      <span className="text-base font-bold shrink-0 w-8" style={{ color: '#D4C9B8', fontFamily: 'Lora, Georgia, serif' }}>
                        {s.step}
                      </span>
                      <div>
                        <h4 className="font-semibold text-sm mb-1" style={{ color: '#0F2118' }}>{s.title}</h4>
                        <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>{s.desc}</p>
                      </div>
                    </div>
                  ))}
                  <div style={{ borderTop: '1px solid #E5E0D8' }} />
                </div>
              </div>
            </Reveal>

            <Reveal direction="right" delay={120}>
              <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#0F2118' }}>
                <div className="px-8 py-6 text-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 className="font-semibold text-white" style={{ fontFamily: 'Lora, Georgia, serif' }}>
                    Important Notes
                  </h3>
                </div>
                <div className="px-8 py-6 space-y-0">
                  {importantNotes.map((note, i) => (
                    <div key={i} className="flex items-start gap-4 py-5" style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                      <div className="w-1 h-1 rounded-full mt-2 shrink-0" style={{ backgroundColor: '#C49228' }} />
                      <p className="text-sm leading-relaxed" style={{ color: '#7FA891' }}>{note}</p>
                    </div>
                  ))}
                </div>
                <div className="px-8 py-6 flex justify-center" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <button
                    onClick={() => navigate('register')}
                    className="px-5 py-2.5 rounded-lg text-white font-semibold text-xs transition-all duration-200"
                    style={{ backgroundColor: '#C49228' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#A37820')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#C49228')}
                  >
                    Become a Member to Access Support
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
