import { useState } from 'react'
import { RESOURCES } from '../../../api/resources'
import { teamPhoto } from '../../../api/team'
import type { SignsAs, TeamGroup, TeamMember } from '../../../api/types'
import { useResource } from '../../../api/useResource'
import { ResourceStatus } from '../../../components/Loaded'
import { initials } from '../../../lib/format'
import TeamMemberModal from '../TeamMemberModal'

const GROUPS: { key: TeamGroup; title: string }[] = [
  { key: 'LEADERSHIP', title: 'Leadership Council' },
  { key: 'SECRETARIAT', title: 'Secretariat' },
]
const SIGNS_LABELS: Record<Exclude<SignsAs, ''>, string> = { CHAIRPERSON: 'Signs certificates as Chairperson', SECRETARY: 'Signs certificates as Secretary' }

/** Admin › Team Page: the people on the public Team page, and who signs the certificates. */
export default function TeamSection() {
  const state = useResource(RESOURCES.adminTeam)
  // undefined: closed; { member: null }: adding to that group.
  const [editing, setEditing] = useState<{ member: TeamMember | null; group: TeamGroup } | undefined>(undefined)
  const team = state.status === 'success' ? state.data : []
  const signers = Object.fromEntries(team.filter(m => m.signsAs).map(m => [m.signsAs, m.name || m.role]))

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Team Page</h2>
        <p className="text-sm mt-1" style={{ color: '#746C64' }}>
          The people on the website's Team page. The names marked as signing certificates print under the signature lines.
        </p>
      </div>
      <ResourceStatus state={state} onRetry={state.reload}>
        {() => (
          <div className="space-y-8">
            {GROUPS.map(({ key, title }) => {
              const members = team.filter(member => member.group === key)
              return (
                <section key={key}>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <h3 className="text-lg font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{title}</h3>
                    <button
                      onClick={() => setEditing({ member: null, group: key })}
                      className="text-xs px-3 py-1.5 rounded font-semibold"
                      style={{ border: '1px solid #1B3D2B', color: '#1B3D2B' }}
                    >
                      + Add Person
                    </button>
                  </div>
                  {members.length === 0 ? (
                    <p className="text-sm" style={{ color: '#746C64' }}>Nobody in this section yet.</p>
                  ) : (
                    <ul aria-label={title} className="space-y-2">
                      {members.map(member => {
                        const photo = teamPhoto(member)
                        return (
                          <li key={member.id} className="flex items-center gap-4 rounded-lg p-3 bg-white" style={{ border: '1px solid #E0D8CE', opacity: member.isVisible ? 1 : 0.6 }}>
                            <span className="w-11 h-11 rounded-full overflow-hidden shrink-0 flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: '#1B3D2B' }}>
                              {photo ? <img src={photo} alt="" className="w-full h-full object-cover" /> : initials(member.name || member.role)}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate" style={{ color: '#1A1714' }}>
                                {member.name || <span style={{ color: '#991B1B' }}>Name not set</span>}
                              </p>
                              <p className="text-xs truncate" style={{ color: '#746C64' }}>
                                {member.role}
                                {member.signsAs && <> · {SIGNS_LABELS[member.signsAs]}</>}
                                {!member.isVisible && <> · Hidden</>}
                              </p>
                            </div>
                            <button
                              onClick={() => setEditing({ member, group: key })}
                              aria-label={`Edit ${member.name || member.role}`}
                              className="text-xs px-3 py-1.5 rounded font-semibold"
                              style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
                            >
                              Edit
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>
        )}
      </ResourceStatus>
      {editing && (
        <TeamMemberModal
          member={editing.member}
          group={editing.group}
          nextOrder={Math.max(0, ...team.filter(m => m.group === editing.group).map(m => m.order)) + 1}
          signers={signers}
          onSaved={() => {
            setEditing(undefined)
            state.reload()
          }}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  )
}
