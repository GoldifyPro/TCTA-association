import Reveal from '../components/Reveal'
import { useNav } from '../navigation'

const benefits = [
  {
    title: 'Single Point of Contact',
    desc: 'One place to raise all issues — quality, quantity, disputes, fraud and fair pricing across the supply chain.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    title: 'Collective Representation',
    desc: 'TCTA speaks on behalf of all members—farmers, traders, buyers and exporters—with greater authority than any individual actor.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
  },
  {
    title: 'Dispute Support',
    desc: 'Practical support for all ecosystem members when dealing with quality, quantity, payment and warehouse issues.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
      </svg>
    ),
  },
  {
    title: 'Authority Engagement',
    desc: 'Representation with government ministries, TCB, regulatory bodies and other authorities on behalf of the sector.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
      </svg>
    ),
  },
  {
    title: 'Market Intelligence',
    desc: 'Access to market research, price information and season updates shared across the TCTA network.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
  },
  {
    title: 'Ecosystem Network',
    desc: 'Connect with farmers, traders, buyers and exporters across Tanzania—share experience and build trusted relationships.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/>
      </svg>
    ),
  },
  {
    title: 'Greater Credibility',
    desc: 'TCTA membership signals that you are part of an organised, accountable and transparent ecosystem partner.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
  },
  {
    title: 'Protection Through Unity',
    desc: 'Individual ecosystem actors are vulnerable. When farmers, traders and buyers work together with a collective voice, everyone is protected.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
      </svg>
    ),
  },
]

const appSteps = [
  { num: '01', label: 'Company Information', desc: 'Provide your company registration details, TIN, location and contact information.' },
  { num: '02', label: 'Directors', desc: 'Provide details of company directors including names and contact information.' },
  { num: '03', label: 'Documents', desc: 'Upload required documents including certificates, licenses and identification.' },
  { num: '04', label: 'Review & Submit', desc: 'Review all information before submitting your application to TCTA.' },
]

export default function Membership() {
  const navigate = useNav()

  return (
    <div className="pt-16">
      {/* Header */}
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            Join TCTA
          </p>
          <h1 className="text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            Membership
          </h1>
          <p className="text-base mb-10" style={{ color: '#7FA891', fontWeight: 300 }}>
            TCTA membership is open to qualified participants in the cashew ecosystem—farmers, traders,
            buyers, and exporters. We work together to build a fair, organized and growing sector.
            Membership is subject to application and approval by TCTA.
          </p>
          <button
            onClick={() => navigate('register')}
            className="px-8 py-3.5 rounded-lg text-white font-semibold text-sm transition-all duration-200"
            style={{ backgroundColor: '#C49228' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#A37820')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#C49228')}
          >
            Start Registration
          </button>
        </div>
      </div>

      {/* Benefits — icon cards */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="mb-12 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                Membership Benefits
              </p>
              <h2 className="text-4xl font-bold leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                Why join TCTA?
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {benefits.map((b, i) => (
              <Reveal key={i} delay={i * 50}>
                <div
                  className="rounded-xl p-6 flex flex-col gap-4 h-full transition-shadow duration-200 hover:shadow-md"
                  style={{ border: '1px solid #E5E0D8', backgroundColor: '#FAFAF8' }}
                >
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: '#EBF4EE', color: '#1B3D2B' }}>
                    {b.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1.5" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{b.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>{b.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Fees */}
      <section className="py-24" style={{ backgroundColor: '#0F2118' }}>
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="mb-12 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                Fees
              </p>
              <h2 className="text-4xl font-bold mb-3 leading-tight text-white" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.02em' }}>
                Membership Fees
              </h2>
              <p className="text-sm" style={{ color: '#7FA891' }}>
                All fees are payable in Tanzanian Shillings (TZS).
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <Reveal delay={60}>
              <div className="rounded-xl p-7 flex flex-col gap-3" style={{ backgroundColor: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)' }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-1" style={{ backgroundColor: 'rgba(196,146,40,0.2)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C49228" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
                  </svg>
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#C49228' }}>Registration Fee</p>
                <p className="text-3xl font-bold text-white" style={{ fontFamily: 'Lora, Georgia, serif' }}>2,000,000 <span className="text-base font-normal" style={{ color: '#7FA891' }}>TZS</span></p>
                <p className="text-xs" style={{ color: '#7FA891' }}>Paid once, upon joining</p>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="rounded-xl p-7 flex flex-col gap-3" style={{ backgroundColor: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)' }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-1" style={{ backgroundColor: 'rgba(196,146,40,0.2)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C49228" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
                  </svg>
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#C49228' }}>Annual Membership</p>
                <p className="text-3xl font-bold text-white" style={{ fontFamily: 'Lora, Georgia, serif' }}>1,000,000 <span className="text-base font-normal" style={{ color: '#7FA891' }}>TZS</span></p>
                <p className="text-xs" style={{ color: '#7FA891' }}>Payable each season</p>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className="rounded-xl p-7 flex flex-col gap-3" style={{ backgroundColor: '#C49228' }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-1" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                  </svg>
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest text-white opacity-80">Total — Year 1</p>
                <p className="text-3xl font-bold text-white" style={{ fontFamily: 'Lora, Georgia, serif' }}>3,000,000 <span className="text-base font-normal opacity-75">TZS</span></p>
                <p className="text-xs text-white opacity-70">Registration + Annual Fee</p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={220}>
            <div className="rounded-xl p-6 flex items-start gap-4" style={{ backgroundColor: 'rgba(27,61,43,0.6)', border: '1px solid rgba(101,165,126,0.25)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#65A57E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <div>
                <p className="text-sm font-semibold mb-1 text-white">
                  Fee Payment is Due After Application Approval
                </p>
                <p className="text-sm leading-relaxed" style={{ color: '#7FA891' }}>
                  Fees are not payable at the time of application. TCTA will review your application first.
                  You will be required to pay the required fees only after your application has been approved.
                  Payment of all required fees activates your membership.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Application steps */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="mb-16 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                The Process
              </p>
              <h2 className="text-4xl font-bold leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                Membership Application Journey
              </h2>
            </div>
          </Reveal>

          <div className="relative max-w-2xl mx-auto mb-14">
            {/* Vertical line pinned to the left */}
            <div className="absolute left-6 top-0 bottom-0 w-px" style={{ backgroundColor: '#E5E0D8' }} />

            {appSteps.map((step, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="relative flex items-start gap-0 mb-10">
                  {/* Node */}
                  <div className="relative z-10 flex items-center justify-center w-12 h-12 rounded-full font-bold text-sm text-white shrink-0" style={{ backgroundColor: '#1B3D2B', fontFamily: 'Lora, Georgia, serif', boxShadow: '0 0 0 4px #EBF4EE' }}>
                    {step.num}
                  </div>

                  {/* Dashed connector — stops before the card */}
                  <div className="self-center h-px w-8 shrink-0" style={{ borderTop: '2px dashed #D4C9B8' }} />

                  {/* Card */}
                  <div
                    className="flex-1 rounded-xl px-6 py-5"
                    style={{ border: '1px solid #E5E0D8', backgroundColor: '#FAFAF8' }}
                  >
                    <h4 className="font-semibold text-base mb-1.5" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{step.label}</h4>
                    <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>{step.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={280}>
            <div className="flex justify-center">
              <button
                onClick={() => navigate('register')}
                className="px-8 py-4 rounded-lg text-white font-semibold transition-all duration-200"
                style={{ backgroundColor: '#C49228' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#A37820')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#C49228')}
              >
                Start Your Application
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
