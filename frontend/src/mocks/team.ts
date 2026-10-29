import type { TeamMember, TeamMemberChanges } from '../api/types'

// The Team page as it starts (the backend seeds the same posts): names to be filled in by admins.
let demoTeam: TeamMember[] = [
  { id: 1, name: '', role: 'Chairperson', group: 'LEADERSHIP', order: 1, isVisible: true, signsAs: 'CHAIRPERSON', photoUrl: null, bio: 'The Chairperson leads the TCTA Leadership Council and provides strategic direction for the association. The Chairperson is elected by members and serves as the primary representative of TCTA in dealings with external stakeholders, government authorities and industry bodies.' },
  { id: 2, name: '', role: 'General Secretary', group: 'LEADERSHIP', order: 2, isVisible: true, signsAs: 'SECRETARY', photoUrl: null, bio: 'The General Secretary is responsible for the administrative and operational affairs of TCTA. They maintain records, coordinate communications, support the Leadership Council and ensure that the association operates in accordance with its constitution.' },
  { id: 3, name: '', role: 'Treasurer', group: 'LEADERSHIP', order: 3, isVisible: true, signsAs: '', photoUrl: null, bio: "The Treasurer is responsible for TCTA's financial management, including member fee collection, expenditure oversight and financial reporting. The Treasurer ensures that association funds are managed transparently and in the interests of members." },
  { id: 4, name: '', role: 'Executive Coordinator', group: 'SECRETARIAT', order: 1, isVisible: true, signsAs: '', photoUrl: null, bio: "Coordinates TCTA's day-to-day operations, member communications and programme delivery." },
  { id: 5, name: '', role: 'Membership & Administration', group: 'SECRETARIAT', order: 2, isVisible: true, signsAs: '', photoUrl: null, bio: 'Manages membership registration, records, renewals and member database.' },
  { id: 6, name: '', role: 'One-Stop Centre', group: 'SECRETARIAT', order: 3, isVisible: true, signsAs: '', photoUrl: null, bio: 'Receives and processes member claims and issues through the One-Stop Centre.' },
  { id: 7, name: '', role: 'Finance & Accounts', group: 'SECRETARIAT', order: 4, isVisible: true, signsAs: '', photoUrl: null, bio: 'Manages financial records, payment processing and financial reporting.' },
  { id: 8, name: '', role: 'Communications', group: 'SECRETARIAT', order: 5, isVisible: true, signsAs: '', photoUrl: null, bio: 'Handles TCTA communications, announcements and member information.' },
]

const sorted = (team: TeamMember[]) =>
  [...team].sort((a, b) => a.group.localeCompare(b.group) || a.order - b.order || a.id - b.id)

export function mockTeam(): TeamMember[] {
  return sorted(demoTeam)
}

export function mockSaveTeamMember(id: number | null, changes: TeamMemberChanges, photo: { image?: File | null; remove?: boolean }): TeamMember {
  const existing = demoTeam.find(member => member.id === id)
  const photoUrl = photo.image ? URL.createObjectURL(photo.image) : photo.remove ? null : existing?.photoUrl ?? null
  const saved: TeamMember = { ...changes, name: changes.name.trim(), role: changes.role.trim(), id: id ?? Math.max(0, ...demoTeam.map(m => m.id)) + 1, photoUrl }
  // One person signs as each title: choosing someone moves it from whoever had it.
  demoTeam = demoTeam.map(member => (saved.signsAs && member.signsAs === saved.signsAs ? { ...member, signsAs: '' } : member))
  demoTeam = existing ? demoTeam.map(member => (member.id === id ? saved : member)) : [...demoTeam, saved]
  return saved
}

export function mockDeleteTeamMember(id: number): void {
  demoTeam = demoTeam.filter(member => member.id !== id)
}

/** Who signs certificates as Chairperson / Secretary in the demo. */
export function mockSigner(title: 'CHAIRPERSON' | 'SECRETARY'): string {
  return demoTeam.find(member => member.signsAs === title)?.name ?? ''
}
