import type { AdminClaim, ClaimStatus, ISODate } from '../../api/types'

/** The member spoke last (lodged it, or replied), so TCTA owes them a reply or an action. */
export function needsReply(claim: AdminClaim): boolean {
  return claim.history.at(-1)?.byMember ?? false
}

export type ClaimFilter = 'ALL' | 'NEEDS_REPLY' | ClaimStatus

export function matchesFilter(claim: AdminClaim, filter: ClaimFilter): boolean {
  if (filter === 'ALL') return true
  if (filter === 'NEEDS_REPLY') return needsReply(claim)
  return claim.status === filter
}

/** Case-insensitive match on claim ID, member name, member ID or description. */
export function matchesSearch(claim: AdminClaim, search: string): boolean {
  const query = search.trim().toLowerCase()
  if (!query) return true
  return [claim.id, claim.memberName, claim.memberId, claim.description].some(text => text.toLowerCase().includes(query))
}

/** Lodged on or between the given days (`YYYY-MM-DD`, either may be empty). */
export function matchesDates(claim: AdminClaim, from: ISODate | '', to: ISODate | ''): boolean {
  return (!from || claim.submittedAt >= from) && (!to || claim.submittedAt <= to)
}
