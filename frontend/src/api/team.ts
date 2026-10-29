import { isLive } from '../config'
import { mockDeleteTeamMember, mockSaveTeamMember } from '../mocks/team'
import { apiRequest } from './client'
import { fileUrl } from './news'
import type { TeamMember, TeamMemberChanges } from './types'

// The Team page. Reading follows `team` (public); writing follows `adminTeam`.

export const teamPhoto = (member: TeamMember) => (member.photoUrl ? fileUrl(member.photoUrl) : null)

/** Adds (`id` null) or edits someone on the Team page, with a new or removed photo. */
export function saveTeamMember(id: number | null, changes: TeamMemberChanges, photo: { image?: File | null; remove?: boolean } = {}): Promise<TeamMember> {
  if (!isLive('adminTeam')) return Promise.resolve().then(() => mockSaveTeamMember(id, changes, photo))
  const form = new FormData()
  form.append('name', changes.name)
  form.append('role', changes.role)
  form.append('group', changes.group)
  form.append('bio', changes.bio)
  form.append('order', String(changes.order))
  form.append('is_visible', String(changes.isVisible))
  form.append('signs_as', changes.signsAs)
  if (photo.image) form.append('photo', photo.image)
  if (photo.remove) form.append('remove_photo', 'true')
  return apiRequest<TeamMember>(id === null ? '/team/manage/' : `/team/manage/${id}/`, { method: id === null ? 'POST' : 'PATCH', body: form })
}

export async function deleteTeamMember(id: number): Promise<void> {
  if (!isLive('adminTeam')) return mockDeleteTeamMember(id)
  await apiRequest(`/team/manage/${id}/`, { method: 'DELETE' })
}
