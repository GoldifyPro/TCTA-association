import { useNav } from '../navigation'
import { RESOURCES } from '../api/resources'
import type { PublicStats } from '../api/types'
import { useResource } from '../api/useResource'
import type { ResourceState } from '../api/useResource'
import { formatNumber } from '../lib/format'
import Reveal from '../components/Reveal'
import { useState, useEffect } from 'react'

const heroImages = [
  'https://images.unsplash.com/photo-1573555657105-47a0bb37c3ea?w=1920&h=1080&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1741635914985-256817ecba26?w=1920&h=1080&fit=crop&auto=format',
  '/cahsnuts_image1.webp',
]

const services = [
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
  { step: '01', label: 'Raise Issue', desc: 'Submit your issue at the One-Stop Centre or through the member portal.' },
  { step: '02', label: 'TCTA Reviews', desc: 'The secretariat logs and assesses your issue, collecting relevant detail.' },
  { step: '03', label: 'We Engage', desc: 'TCTA acts directly with the relevant warehouse, authority, or counterparty.' },
  { step: '04', label: 'Resolution', desc: 'The issue is followed through to conclusion. Members stay informed throughout.' },
]

/** A Home page figure, or a dash while it loads or if the server can't be reached. */
function figure(stats: ResourceState<PublicStats>, key: keyof PublicStats): string {
  return stats.status === 'success' ? formatNumber(stats.data[key]) : '—'
}

export default function Home() {
  const navigate = useNav()
  const stats = useResource(RESOURCES.publicStats)
  const [heroIdx, setHeroIdx] = useState(0)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setFading(true)
      setTimeout(() => {
        setHeroIdx(prev => (prev + 1) % heroImages.length)
        setFading(false)
      }, 700)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="pt-16 overflow-x-hidden">

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0F2118' }}>
        {/* Sliding background images */}
        {heroImages.map((img, i) => (
          <div
            key={i}
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${img})`,
              opacity: i === heroIdx ? (fading ? 0 : 1) : 0,
              transition: 'opacity 0.7s ease-in-out',
            }}
          />
        ))}
        {/* Overlay */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(10,22,16,0.55) 0%, rgba(10,22,16,0.45) 50%, rgba(10,22,16,0.70) 100%)' }} />

        {/* Slide indicators */}
        <div className="absolute bottom-8 left-1/2 flex gap-2 z-20" style={{ transform: 'translateX(-50%)' }}>
          {heroImages.map((_, i) => (
            <button
              key={i}
              onClick={() => { setFading(true); setTimeout(() => { setHeroIdx(i); setFading(false) }, 300) }}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === heroIdx ? 24 : 8,
                height: 8,
                backgroundColor: i === heroIdx ? '#C49228' : 'rgba(255,255,255,0.35)',
              }}
            />
          ))}
        </div>

        {/* Content — centered */}
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 lg:px-12 py-32 text-center">
          <div
            className="inline-flex items-center gap-2.5 mb-8"
            style={{ animation: 'fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) both' }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: '#4ADE80' }} />
            <span className="text-xs font-medium tracking-widest uppercase" style={{ color: '#65A57E' }}>
              One-Stop Centre Open — Mtwara, 2026 Seasons
            </span>
          </div>

          <h1
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.06] mb-8"
            style={{
              fontFamily: 'Lora, Georgia, serif',
              letterSpacing: '-0.025em',
              animation: 'fadeUp 0.7s cubic-bezier(0.22,1,0.36,1) 80ms both',
              textShadow: '0 2px 24px rgba(0,0,0,0.4)',
            }}
          >
            Protecting Tanzania's
            <br />
            Cashew Sector, So It Can <span className="gold-text">Grow.</span>
          </h1>

          <p
            className="text-lg md:text-xl leading-relaxed mb-12 mx-auto max-w-xl"
            style={{
              color: '#A2CCB5',
              fontWeight: 300,
              animation: 'fadeUp 0.7s cubic-bezier(0.22,1,0.36,1) 160ms both',
              textShadow: '0 1px 8px rgba(0,0,0,0.3)',
            }}
          >
            TCTA works for the whole cashew ecosystem: farmers, traders, buyers and exporters.
            Together we can build a fair, orderly and growing trade, from the farm gate to shipment.
          </p>

          <div
            className="flex flex-wrap gap-4 justify-center"
            style={{ animation: 'fadeUp 0.7s cubic-bezier(0.22,1,0.36,1) 240ms both' }}
          >
            <button
              onClick={() => navigate('register')}
              className="px-10 py-4 text-sm font-semibold rounded-lg transition-all duration-200"
              style={{ backgroundColor: '#C49228', color: 'white' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#A37820')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#C49228')}
            >
              Apply for Membership
            </button>
          </div>
        </div>
      </section>

      {/* ── ABOUT STRIP ──────────────────────────────────── */}
      <section className="py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <Reveal direction="left">
              <div className="relative">
                <img
                  src="/cahsnuts_image1.webp"
                  alt="Cashew trading in Tanzania"
                  className="w-full object-cover rounded-xl"
                  style={{ height: 480 }}
                />
                <div
                  className="absolute -bottom-5 -right-5 bg-white rounded-xl px-6 py-5 hidden lg:block"
                  style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.10)', border: '1px solid #E5E0D8' }}
                >
                  <div className="text-2xl font-bold mb-0.5" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Founded 2018</div>
                  <div className="text-xs" style={{ color: '#746C64' }}>By Tanzanian traders, for Tanzanian traders</div>
                </div>
              </div>
            </Reveal>

            <Reveal direction="right" delay={100}>
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest mb-5" style={{ color: '#C49228' }}>Who We Are</p>
                <h2
                  className="text-4xl font-bold mb-6 leading-tight"
                  style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}
                >
                  Formed by cashew traders,
                  <br />for the whole ecosystem.
                </h2>
                <p className="text-base leading-relaxed mb-5" style={{ color: '#4D4540' }}>
                  TCTA Limited was founded in 2018 by a group of cashew traders based in Mtwara, the heart of Tanzania's cashew belt. They saw that buyers faced the same problems every season—disputed weights, quality claims, warehouse issues and fraud—and that each trader was left to fight these battles alone.
                </p>
                <p className="text-base leading-relaxed mb-5" style={{ color: '#4D4540' }}>
                  <em>Problems that are hard to solve alone are easier to solve together.</em>
                </p>
                <p className="text-base leading-relaxed mb-8" style={{ color: '#4D4540' }}>
                  Our aim reaches beyond traders. A healthy cashew sector depends on farmers being paid fairly and on time, on traders and buyers working with confidence, and on regulators having a reliable partner in the trade. TCTA protects the interests of this whole ecosystem so that the sector grows for everyone in it.
                </p>
                <button
                  onClick={() => navigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold transition-all duration-200"
                  style={{ color: '#1B3D2B' }}
                  onMouseEnter={e => { (e.currentTarget.querySelector('span') as HTMLElement).style.transform = 'translateX(4px)' }}
                  onMouseLeave={e => { (e.currentTarget.querySelector('span') as HTMLElement).style.transform = 'none' }}
                >
                  About TCTA <span style={{ transition: 'transform 0.2s' }}>→</span>
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── WHAT WE DO — White Cards ──────────────────────── */}
      <section className="py-28" style={{ backgroundColor: '#F4F4F4' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-base font-semibold uppercase tracking-widest mb-5" style={{ color: '#C49228' }}>What We Do</p>
              <h2
                className="text-4xl font-bold leading-tight mb-4"
                style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}
              >
                Support Where the Season
                <br />Actually Happens
              </h2>
              <p className="text-base leading-relaxed max-w-2xl mx-auto" style={{ color: '#4D4540' }}>
                During the cashew season, TCTA's Mtwara office is a one-stop centre for members.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => (
              <Reveal key={i} delay={i * 100}>
                <div
                  className="bg-white rounded-2xl p-8 h-full card-lift"
                  style={{ border: '1px solid #E5E0D8', boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                    style={{ backgroundColor: '#EBF4EE' }}
                  >
                    <span className="text-sm font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{s.num}</span>
                  </div>
                  <h3
                    className="text-xl font-semibold mb-4"
                    style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}
                  >
                    {s.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>
                    {s.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={380}>
            <div className="mt-12 text-center">
              <button
                onClick={() => navigate('what-we-do')}
                className="text-sm font-semibold transition-colors"
                style={{ color: '#1B3D2B' }}
              >
                Read more →
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── ONE-STOP CENTRE (keep green) ─────────────────── */}
      <section className="py-28" style={{ backgroundColor: '#1B3D2B' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-base font-semibold uppercase tracking-widest mb-5" style={{ color: '#C49228' }}>Member Services</p>
              <h2
                className="text-4xl font-bold text-white leading-tight mb-5"
                style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.02em' }}
              >
                One-Stop Centre, Mtwara
              </h2>
              <p className="text-base max-w-xl mx-auto" style={{ color: '#6DA882' }}>
                A single point of contact where TCTA members can raise issues, lodge claims, and receive practical support throughout the cashew season.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {processSteps.map((step, i) => (
              <Reveal key={i} delay={i * 70}>
                <div
                  className="bg-white rounded-2xl p-7 h-full card-lift"
                  style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.10)', border: '1px solid rgba(255,255,255,0.9)' }}
                >
                  <div
                    className="text-3xl font-bold mb-5"
                    style={{ color: '#C49228', fontFamily: 'Lora, Georgia, serif' }}
                  >
                    {step.step}
                  </div>
                  <h4 className="font-semibold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{step.label}</h4>
                  <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={360}>
            <div className="mt-12 text-center">
              <button
                onClick={() => navigate('what-we-do')}
                className="text-sm font-semibold px-8 py-3 rounded-lg transition-all duration-200"
                style={{ color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.45)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)')}
              >
                How it works →
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── ECOSYSTEM STATS ──────────────────────────────────── */}
      <section style={{ backgroundColor: '#FFFFFF' }} className="py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-4">
            {/* Card 1 */}
            <Reveal delay={0}>
              <div
                className="rounded-2xl p-8 text-center flex-1 md:flex-none md:min-w-fit transition-all hover:shadow-xl"
                style={{
                  border: '2px solid rgba(196, 146, 40, 0.6)',
                  backgroundColor: '#1B3D2B',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                }}
              >
                <div className="text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Lora, Georgia, serif' }}>
                  {figure(stats, 'activeMembers')}
                </div>
                <p className="text-sm font-semibold" style={{ color: '#A2CCB5' }}>Active Members</p>
                <p className="text-xs mt-2" style={{ color: '#65A57E' }}>Across the ecosystem</p>
              </div>
            </Reveal>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center">
              <div style={{ color: '#C49228', fontSize: '24px', fontWeight: 'bold' }}>→</div>
            </div>

            {/* Card 2 */}
            <Reveal delay={100}>
              <div
                className="rounded-2xl p-8 text-center flex-1 md:flex-none md:min-w-fit transition-all hover:shadow-xl"
                style={{
                  border: '2px solid rgba(196, 146, 40, 0.6)',
                  backgroundColor: '#1B3D2B',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                }}
              >
                <div className="text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Lora, Georgia, serif', color: '#C49228' }}>
                  {figure(stats, 'countriesReached')}
                </div>
                <p className="text-sm font-semibold" style={{ color: '#A2CCB5' }}>Countries Reached</p>
              </div>
            </Reveal>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center">
              <div style={{ color: '#C49228', fontSize: '24px', fontWeight: 'bold' }}>→</div>
            </div>

            {/* Card 3 */}
            <Reveal delay={200}>
              <div
                className="rounded-2xl p-8 text-center flex-1 md:flex-none md:min-w-fit transition-all hover:shadow-xl"
                style={{
                  border: '2px solid rgba(196, 146, 40, 0.6)',
                  backgroundColor: '#1B3D2B',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                }}
              >
                <div className="text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Lora, Georgia, serif' }}>
                  {figure(stats, 'issuesResolved')}
                </div>
                <p className="text-sm font-semibold" style={{ color: '#A2CCB5' }}>Issues Resolved</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── MEMBERSHIP FEES ──────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start" style={{ alignItems: 'start' }}>
            <Reveal direction="left">
              <div>
                <p className="text-base font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>Join TCTA</p>
                <h2
                  className="text-4xl font-bold mb-6 leading-tight"
                  style={{ fontFamily: 'Lora, Georgia, serif', color: '#C49228', letterSpacing: '-0.02em' }}
                >
                  Stronger together.
                </h2>
                <p className="text-base leading-relaxed mb-10" style={{ color: '#4D4540' }}>
                  TCTA's work is practical, direct and focused on supporting members throughout the cashew trading seasons. From quality disputes to warehouse issues, we are the organised voice the ecosystem needs. Whether a member faces a fraud case, a quantity shortage or a regulatory challenge, TCTA steps in — systematically, collectively and with authority.
                </p>

                <div className="space-y-3 mb-10">
                  {[
                    'Single point of contact for all trading issues',
                    'Collective representation with authorities and regulators',
                    'Practical dispute support — quality, quantity, fraud',
                    'Shared market intelligence across the TCTA network',
                    'Greater credibility as a registered TCTA member',
                  ].map((b, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: '#EBF4EE' }}>
                        <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                          <path d="M1.5 4.5l2.5 2.5 3.5-4" stroke="#1B3D2B" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>{b}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => navigate('register')}
                  className="px-8 py-3.5 rounded-lg text-white text-sm font-semibold transition-all duration-200"
                  style={{ backgroundColor: '#1B3D2B' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                >
                  Start Your Application
                </button>
              </div>
            </Reveal>

            <Reveal direction="right" delay={100}>
              <div>
                <p className="text-base font-semibold uppercase tracking-widest mb-4" style={{ color: '#C49228' }}>Membership Fees — 2026 Season</p>

                {/* Fee cards — separated */}
                <div className="space-y-3 mb-4">
                  {[
                    { label: 'Registration Fee', sub: 'Paid once, upon joining', amount: 'TZS 2,000,000', dark: false },
                    { label: 'Annual Membership Fee', sub: 'Payable each season', amount: 'TZS 1,000,000', dark: false },
                    { label: 'Total — Year 1', sub: 'Registration + Annual Fee', amount: 'TZS 3,000,000', dark: true },
                  ].map((row, i) => (
                    <div
                      key={i}
                      className="rounded-xl px-5 py-4"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr auto',
                        alignItems: 'center',
                        backgroundColor: row.dark ? '#1B3D2B' : '#F4F4F4',
                        border: row.dark ? 'none' : '1px solid #E5E0D8',
                      }}
                    >
                      <div>
                        <p className="text-xs font-semibold mb-0.5" style={{ color: row.dark ? '#A2CCB5' : '#0F2118' }}>{row.label}</p>
                        <p className="text-xs" style={{ color: row.dark ? '#6DA882' : '#A09890' }}>{row.sub}</p>
                      </div>
                      <div className="text-xl font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: row.dark ? '#ffffff' : '#1B3D2B', textAlign: 'right' }}>
                        {row.amount}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-3 px-1">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 mt-0.5">
                    <circle cx="7" cy="7" r="6" stroke="#C49228" strokeWidth="1.2" />
                    <path d="M7 6v4M7 4.5v.5" stroke="#C49228" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                  <p className="text-xs leading-relaxed" style={{ color: '#746C64' }}>
                    Fees are due only after your application has been reviewed and approved by TCTA.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── FOOTER CTA ───────────────────────────────────── */}
      <section className="py-24" style={{ backgroundColor: '#1B3D2B' }}>
        <Reveal>
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2
              className="text-4xl font-bold text-white mb-6"
              style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.02em' }}
            >
              Ready to join TCTA?
            </h2>
            <p className="text-base mb-10" style={{ color: '#A2CCB5' }}>
              Applications are open for the 2026 season. Join Tanzania's cashew traders and
              benefit from collective strength, representation, and support.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={() => navigate('register')}
                className="px-8 py-3.5 rounded-lg text-sm font-semibold transition-all duration-200"
                style={{ backgroundColor: '#C49228', color: 'white' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#A37820')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#C49228')}
              >
                Apply for Membership
              </button>
              <button
                onClick={() => navigate('contact')}
                className="px-8 py-3.5 rounded-lg text-sm font-semibold transition-all duration-200"
                style={{ color: 'rgba(255,255,255,0.75)', border: '1px solid rgba(255,255,255,0.2)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.45)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)')}
              >
                Get in Touch
              </button>
            </div>
          </div>
        </Reveal>
      </section>

    </div>
  )
}
