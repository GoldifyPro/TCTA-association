import Reveal from '../components/Reveal'

const leadership = [
  {
    role: 'Chairperson',
    name: '[Chairperson Name]',
    img: 'https://images.unsplash.com/photo-1637684666772-1f215bfd0f5d?w=200&h=200&fit=crop&auto=format',
    bio: 'The Chairperson leads the TCTA Leadership Council and provides strategic direction for the association. The Chairperson is elected by members and serves as the primary representative of TCTA in dealings with external stakeholders, government authorities and industry bodies.',
  },
  {
    role: 'General Secretary',
    name: '[Secretary Name]',
    img: 'https://images.unsplash.com/photo-1611432579402-7037e3e2c1e4?w=200&h=200&fit=crop&auto=format',
    bio: 'The General Secretary is responsible for the administrative and operational affairs of TCTA. They maintain records, coordinate communications, support the Leadership Council and ensure that the association operates in accordance with its constitution.',
  },
  {
    role: 'Treasurer',
    name: '[Treasurer Name]',
    img: 'https://images.unsplash.com/photo-1617244147299-5ef406921c35?w=200&h=200&fit=crop&auto=format',
    bio: "The Treasurer is responsible for TCTA's financial management, including member fee collection, expenditure oversight and financial reporting. The Treasurer ensures that association funds are managed transparently and in the interests of members.",
  },
]

const secretariat = [
  { role: 'Executive Coordinator', img: 'https://images.unsplash.com/photo-1614023342667-6f060e9d1e04?w=200&h=200&fit=crop&auto=format', desc: "Coordinates TCTA's day-to-day operations, member communications and programme delivery." },
  { role: 'Membership & Administration', img: 'https://images.unsplash.com/photo-1508002366005-75a695ee2d17?w=200&h=200&fit=crop&auto=format', desc: 'Manages membership registration, records, renewals and member database.' },
  { role: 'One-Stop Centre', img: 'https://images.unsplash.com/photo-1616805765352-beedbad46b2a?w=200&h=200&fit=crop&auto=format', desc: 'Receives and processes member claims and issues through the One-Stop Centre.' },
  { role: 'Finance & Accounts', img: 'https://images.unsplash.com/photo-1573497491306-c8a68afac6f2?w=200&h=200&fit=crop&auto=format', desc: 'Manages financial records, payment processing and financial reporting.' },
  { role: 'Communications', img: 'https://images.unsplash.com/photo-1758876202618-7197443c717f?w=200&h=200&fit=crop&auto=format', desc: 'Handles TCTA communications, announcements and member information.' },
]

export default function Team() {
  return (
    <div className="pt-16">
      {/* Header */}
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            The People
          </p>
          <h1 className="text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            Our Team
          </h1>
          <p className="text-base" style={{ color: '#7FA891', fontWeight: 300 }}>
            TCTA is led by its elected Leadership Council and supported by a professional
            secretariat dedicated to serving members.
          </p>
        </div>
      </div>

      {/* Leadership */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="mb-16 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                Leadership Council
              </p>
              <h2 className="text-4xl font-bold leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                Association Leadership
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {leadership.map((person, i) => (
              <Reveal key={i} delay={i * 80} className="h-full">
                <div className="flex flex-col items-center h-full">
                  {/* Image floating above card */}
                  <div
                    className="w-24 h-24 rounded-full overflow-hidden z-10 relative shrink-0"
                    style={{ boxShadow: '0 0 0 4px white, 0 0 0 6px #1B3D2B' }}
                  >
                    <img src={person.img} alt={person.role} className="w-full h-full object-cover" />
                  </div>
                  {/* Card shifted up to sit under the image */}
                  <div
                    className="bg-white rounded-xl w-full flex flex-col flex-1 -mt-12 pt-16 px-7 pb-7"
                    style={{ border: '1px solid #E5E0D8', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}
                  >
                    <div className="text-center mb-4">
                      <div
                        className="inline-block text-xs font-semibold px-3 py-1 rounded-full mb-2"
                        style={{ backgroundColor: '#EBF4EE', color: '#1B3D2B' }}
                      >
                        {person.role}
                      </div>
                      <h3 className="font-bold text-base" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118' }}>
                        {person.name}
                      </h3>
                    </div>
                    <div className="flex-1" style={{ borderTop: '1px solid #E5E0D8', paddingTop: '1rem' }}>
                      <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>
                        {person.bio}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="text-xs mt-6" style={{ color: '#746C64' }}>
            Leadership profiles will be updated with actual TCTA council members.
          </p>
        </div>
      </section>

      {/* Secretariat */}
      <section className="py-24" style={{ backgroundColor: '#F4F4F4' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <Reveal>
            <div className="mb-16 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
                Operations
              </p>
              <h2 className="text-4xl font-bold mb-4 leading-tight" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                TCTA Secretariat
              </h2>
              <p className="text-base" style={{ color: '#4D4540' }}>
                The TCTA Secretariat manages the association's day-to-day operations and member services.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 items-stretch">
            {secretariat.map((person, i) => (
              <Reveal key={i} delay={i * 60}>
                <div className="flex flex-col items-center h-full">
                  <div
                    className="w-20 h-20 rounded-full overflow-hidden z-10 relative shrink-0"
                    style={{ boxShadow: '0 0 0 4px white, 0 0 0 6px #1B3D2B' }}
                  >
                    <img src={person.img} alt={person.role} className="w-full h-full object-cover" />
                  </div>
                  <div
                    className="bg-white rounded-xl w-full -mt-10 pt-14 px-5 pb-6 text-center flex flex-col flex-1"
                    style={{ border: '1px solid #E5E0D8', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}
                  >
                    <h4 className="font-semibold text-xs mb-2 leading-snug" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                      {person.role}
                    </h4>
                    <div style={{ borderTop: '1px solid #E5E0D8', paddingTop: '0.75rem' }}>
                      <p className="text-xs leading-relaxed" style={{ color: '#746C64' }}>{person.desc}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="text-xs mt-6" style={{ color: '#746C64' }}>
            Secretariat profiles will be updated with the actual TCTA team details.
          </p>
        </div>
      </section>
    </div>
  )
}
