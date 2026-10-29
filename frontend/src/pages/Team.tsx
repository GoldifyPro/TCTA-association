import Reveal from '../components/Reveal'
import { RESOURCES } from '../api/resources'
import { teamPhoto } from '../api/team'
import type { TeamMember } from '../api/types'
import { useResource } from '../api/useResource'
import { ResourceStatus } from '../components/Loaded'
import { initials } from '../lib/format'

/** The photo, or the initials (of the name, or of the post while it is vacant) on TCTA green. */
function Portrait({ member, size }: { member: TeamMember; size: string }) {
  const photo = teamPhoto(member)
  return (
    <div
      className={`${size} rounded-full overflow-hidden z-10 relative shrink-0 flex items-center justify-center`}
      style={{ boxShadow: '0 0 0 4px white, 0 0 0 6px #1B3D2B', backgroundColor: '#1B3D2B' }}
    >
      {photo ? (
        <img src={photo} alt={member.name || member.role} className="w-full h-full object-cover" />
      ) : (
        <span aria-hidden="true" className="text-white font-bold text-xl" style={{ fontFamily: 'Lora, Georgia, serif' }}>
          {initials(member.name || member.role)}
        </span>
      )}
    </div>
  )
}

export default function Team() {
  const team = useResource(RESOURCES.team)
  const people = team.status === 'success' ? team.data : []
  const leadership = people.filter(member => member.group === 'LEADERSHIP')
  const secretariat = people.filter(member => member.group === 'SECRETARIAT')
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
              <Reveal key={person.id} delay={i * 80} className="h-full">
                <div className="flex flex-col items-center h-full">
                  {/* Image floating above card */}
                  <Portrait member={person} size="w-24 h-24" />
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
                      {person.name && (
                        <h3 className="font-bold text-base" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118' }}>
                          {person.name}
                        </h3>
                      )}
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
          <ResourceStatus state={team} onRetry={team.reload}>{() => null}</ResourceStatus>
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
              <Reveal key={person.id} delay={i * 60}>
                <div className="flex flex-col items-center h-full">
                  <Portrait member={person} size="w-20 h-20" />
                  <div
                    className="bg-white rounded-xl w-full -mt-10 pt-14 px-5 pb-6 text-center flex flex-col flex-1"
                    style={{ border: '1px solid #E5E0D8', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}
                  >
                    <h4 className="font-semibold text-xs mb-2 leading-snug" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                      {person.role}
                    </h4>
                    {person.name && <p className="text-xs font-semibold mb-2" style={{ color: '#0F2118' }}>{person.name}</p>}
                    <div style={{ borderTop: '1px solid #E5E0D8', paddingTop: '0.75rem' }}>
                      <p className="text-xs leading-relaxed" style={{ color: '#746C64' }}>{person.bio}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
