import type { AdminClaim, Claim, ClaimAction, ClaimAttachment, ClaimEvent, ClaimReply, NewClaim } from '../api/types'
import { CURRENT_MEMBER_ID, MOCK_TRADERS } from './traders'

const lodged = (id: number, author: string, at: string, attachments: ClaimAttachment[] = []): ClaimEvent => ({
  id, at, author, byMember: true, statusFrom: null, statusTo: 'SUBMITTED', message: '', note: '', attachments,
})

const REGRADE_REPLY = 'We have asked the warehouse operator in Mtwara to re-grade the lot and will share the results with you.'
const GRADING_REPORT: ClaimAttachment = { id: 1, name: 'grading-report.pdf', size: 248_000 }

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
    attachments: [],
    messages: [],
    history: [
      lodged(4, 'Premium Foods', '2026-09-15T08:30:00+03:00'),
      {
        id: 5,
        at: '2026-09-16T11:00:00+03:00',
        author: 'TCTA Admin',
        byMember: false,
        statusFrom: 'SUBMITTED',
        statusTo: 'IN_PROGRESS',
        message: '',
        note: 'Certificate number not in the TCB register. Reported to the board.',
        attachments: [],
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
    attachments: [],
    messages: [],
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
    attachments: [GRADING_REPORT],
    messages: [{ message: REGRADE_REPLY, sentAt: '2026-09-22T10:15:00+03:00', fromMember: false, attachments: [] }],
    history: [
      lodged(1, 'Coastal Traders', '2026-09-20T09:02:00+03:00', [GRADING_REPORT]),
      {
        id: 2,
        at: '2026-09-22T10:15:00+03:00',
        author: 'TCTA Admin',
        byMember: false,
        statusFrom: 'SUBMITTED',
        statusTo: 'UNDER_REVIEW',
        message: REGRADE_REPLY,
        note: 'Warehouse manager promised the weighbridge records by Friday.',
        attachments: [],
      },
    ],
    submittedAt: '2026-09-20',
  },
]

/** The signed-in member's claims as `GET /claims/mine/` returns them; TCTA's sample reply is unread. */
export function mockMyClaims(): Claim[] {
  return MOCK_CLAIMS.filter(claim => claim.memberId === CURRENT_MEMBER_ID).map(({ history: _, ...claim }) => ({
    ...claim,
    hasNewResponse: claim.messages.some(m => !m.fromMember),
  }))
}

// Files picked in demo mode, so they can be opened again like real uploads.
const demoFiles = new Map<number, Blob>()
let nextAttachmentId = 100

function keepFiles(files: File[]): ClaimAttachment[] {
  return files.map(file => {
    const id = nextAttachmentId++
    demoFiles.set(id, file)
    return { id, name: file.name, size: file.size }
  })
}

export function mockAttachmentFile(id: number): Blob {
  return demoFiles.get(id) ?? new Blob(['Sample attachment (demo mode).'], { type: 'text/plain' })
}

export function mockCreateClaim({ files, ...input }: NewClaim, existingCount: number, submittedAt: string): Claim {
  const member = MOCK_TRADERS.find(t => t.memberId === CURRENT_MEMBER_ID)!
  return {
    id: `TCTA-CLM-2026-${String(existingCount + 1).padStart(5, '0')}`,
    memberId: member.memberId,
    memberName: member.businessName,
    status: 'SUBMITTED',
    attachments: keepFiles(files),
    messages: [],
    hasNewResponse: false,
    submittedAt,
    ...input,
  }
}

export function mockReplyToClaim(claim: Claim, reply: ClaimReply, sentAt: string): Claim {
  const message = { message: reply.message.trim(), sentAt, fromMember: true, attachments: keepFiles(reply.files) }
  return { ...claim, messages: [...claim.messages, message] }
}

/** Mirrors the backend: one history entry per save, nothing recorded when nothing changed. */
export function mockAddClaimEvent(claim: AdminClaim, action: ClaimAction, author: string, at: string): AdminClaim {
  const message = action.message.trim()
  const note = action.note.trim()
  const statusChanged = action.status !== claim.status
  if (!statusChanged && !message && !note) return claim
  const event: ClaimEvent = {
    id: Math.max(0, ...claim.history.map(e => e.id)) + 1,
    at,
    author,
    byMember: false,
    statusFrom: statusChanged ? claim.status : null,
    statusTo: statusChanged ? action.status : null,
    message,
    note,
    attachments: [],
  }
  return {
    ...claim,
    status: action.status,
    history: [...claim.history, event],
    messages: message ? [...claim.messages, { message, sentAt: at, fromMember: false, attachments: [] }] : claim.messages,
  }
}
