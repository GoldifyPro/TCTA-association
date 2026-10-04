import type { AdminClaim, Claim, ClaimAction, ClaimEvent, NewClaim } from '../api/types'
import { CURRENT_MEMBER_ID, MOCK_TRADERS } from './traders'

const lodged = (id: number, author: string, at: string): ClaimEvent => ({
  id, at, author, byMember: true, statusFrom: null, statusTo: 'SUBMITTED', response: '', note: '',
})

const REGRADE_REPLY = 'We have asked the warehouse operator in Mtwara to re-grade the lot and will share the results with you.'

// Newest first, as the API returns them.
export const MOCK_CLAIMS: AdminClaim[] = [
  {
    id: 'TCTA-CLM-2026-00003',
    memberId: 'TCTA-MEM-2026-00024',
    memberName: 'Premium Foods',
    type: 'FRAUD',
    status: 'IN_PROGRESS',
    description: 'Grading certificate supplied with the lot appears to be forged.',
    details: '',
    responses: [],
    history: [
      lodged(4, 'Premium Foods', '2026-09-15T08:30:00+03:00'),
      {
        id: 5,
        at: '2026-09-16T11:00:00+03:00',
        author: 'TCTA Admin',
        byMember: false,
        statusFrom: 'SUBMITTED',
        statusTo: 'IN_PROGRESS',
        response: '',
        note: 'Certificate number not in the TCB register. Reported to the board.',
      },
    ],
    submittedAt: '2026-09-15',
  },
  {
    id: 'TCTA-CLM-2026-00002',
    memberId: 'TCTA-MEM-2026-00023',
    memberName: 'Global Traders',
    type: 'QUANTITY_SHORTAGE',
    status: 'SUBMITTED',
    description: 'Delivered quantity was below the contracted weight.',
    details: '',
    responses: [],
    history: [lodged(3, 'Global Traders', '2026-09-18T14:40:00+03:00')],
    submittedAt: '2026-09-18',
  },
  {
    id: 'TCTA-CLM-2026-00001',
    memberId: 'TCTA-MEM-2026-00025',
    memberName: 'Coastal Traders',
    type: 'QUALITY_ISSUE',
    status: 'UNDER_REVIEW',
    description: 'Quality of cashew received did not match expected grading standards.',
    details: '',
    responses: [{ message: REGRADE_REPLY, sentAt: '2026-09-22T10:15:00+03:00' }],
    history: [
      lodged(1, 'Coastal Traders', '2026-09-20T09:02:00+03:00'),
      {
        id: 2,
        at: '2026-09-22T10:15:00+03:00',
        author: 'TCTA Admin',
        byMember: false,
        statusFrom: 'SUBMITTED',
        statusTo: 'UNDER_REVIEW',
        response: REGRADE_REPLY,
        note: 'Warehouse manager promised the weighbridge records by Friday.',
      },
    ],
    submittedAt: '2026-09-20',
  },
]

export function mockCreateClaim(input: NewClaim, existingCount: number, submittedAt: string): Claim {
  const member = MOCK_TRADERS.find(t => t.memberId === CURRENT_MEMBER_ID)!
  return {
    id: `TCTA-CLM-2026-${String(existingCount + 1).padStart(5, '0')}`,
    memberId: member.memberId,
    memberName: member.businessName,
    status: 'SUBMITTED',
    responses: [],
    submittedAt,
    ...input,
  }
}

/** Mirrors the backend: one history entry per save, nothing recorded when nothing changed. */
export function mockAddClaimEvent(claim: AdminClaim, action: ClaimAction, author: string, at: string): AdminClaim {
  const response = action.response.trim()
  const note = action.note.trim()
  const statusChanged = action.status !== claim.status
  if (!statusChanged && !response && !note) return claim
  const event: ClaimEvent = {
    id: Math.max(0, ...claim.history.map(e => e.id)) + 1,
    at,
    author,
    byMember: false,
    statusFrom: statusChanged ? claim.status : null,
    statusTo: statusChanged ? action.status : null,
    response,
    note,
  }
  return {
    ...claim,
    status: action.status,
    history: [...claim.history, event],
    responses: response ? [...claim.responses, { message: response, sentAt: at }] : claim.responses,
  }
}
