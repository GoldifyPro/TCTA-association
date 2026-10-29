import { ApiError } from '../api/client'
import type { Certificate, MemberDetail, MemberDocument, MemberProfile, MemberChanges, OfficePayment, Trader } from '../api/types'
import { formatDateLong, todayISO } from '../lib/format'
import { addDays, demoRenewalReceipt, membershipStateOf, officeReceipt, renewedUntil } from './renewals'

export const CURRENT_MEMBER_ID = 'TCTA-MEM-2026-00025'

export const MOCK_MEMBER_PROFILE: MemberProfile = {
  memberId: CURRENT_MEMBER_ID,
  businessName: 'Coastal Cashew Traders Ltd',
  status: 'ACTIVE',
  season: 2026,
  validUntil: '2027-01-14',
  membershipState: membershipStateOf('2027-01-14'),
  renewalOpensOn: addDays('2027-01-14', -60),
  accessUntil: addDays('2027-01-14', 30),
  location: 'Mtwara',
  country: 'Tanzania',
  joinDate: '2026-01-15',
  whatsappGroupLink: 'https://chat.whatsapp.com/TCTADemoMembersGroup',
}

// Southern Region Producers' membership ended a while ago and their renewal receipt waits for an admin.
const RENEWAL_WAITING = 'TCTA-MEM-2026-00022'

const TRADER_ROWS: Omit<Trader, 'membershipState' | 'renewalPending'>[] = [
  { memberId: 'TCTA-MEM-2026-00025', businessName: 'Coastal Cashew Traders Ltd', contactPerson: 'Ahmed Hassan', phone: '+255 654 321 098', location: 'Mtwara', status: 'ACTIVE', joinDate: '2026-01-15', validUntil: '2027-01-14' },
  { memberId: 'TCTA-MEM-2026-00024', businessName: 'Premium Foods Inc', contactPerson: 'Fatima Mohamed', phone: '+255 765 432 109', location: 'Dar es Salaam', status: 'ACTIVE', joinDate: '2026-01-12', validUntil: '2027-01-11' },
  { memberId: 'TCTA-MEM-2026-00023', businessName: 'Global Traders Ltd', contactPerson: 'John Mwale', phone: '+255 876 543 210', location: 'Lindi', status: 'ACTIVE', joinDate: '2025-12-08', validUntil: '2026-12-07' },
  { memberId: 'TCTA-MEM-2026-00022', businessName: 'Southern Region Producers', contactPerson: 'Sophia Kipchoge', phone: '+255 654 789 012', location: 'Mtwara', status: 'ACTIVE', joinDate: '2025-12-05', validUntil: '2025-12-31' },
  { memberId: 'TCTA-MEM-2026-00021', businessName: 'Tanzanian Cashew Cooperative', contactPerson: 'David Khambi', phone: '+255 765 890 123', location: 'Lindi', status: 'PENDING', joinDate: '2025-11-28', validUntil: '2026-11-27' },
  { memberId: 'TCTA-MEM-2026-00020', businessName: 'Lindi District Traders Group', contactPerson: 'Grace Mwangi', phone: '+255 876 901 234', location: 'Lindi', status: 'ACTIVE', joinDate: '2025-11-22', validUntil: '2026-12-31' },
  { memberId: 'TCTA-MEM-2026-00019', businessName: 'Mtwara Exporters Union', contactPerson: 'Hassan Ali', phone: '+255 654 012 345', location: 'Mtwara', status: 'ACTIVE', joinDate: '2025-11-18', validUntil: '2026-12-31' },
  { memberId: 'TCTA-MEM-2026-00018', businessName: 'East Coast Commodities', contactPerson: 'Elizabeth Nyerere', phone: '+255 765 123 456', location: 'Dar es Salaam', status: 'ACTIVE', joinDate: '2025-11-10', validUntil: '2026-12-31' },
]

export const MOCK_TRADERS: Trader[] = TRADER_ROWS.map(t => ({
  ...t,
  membershipState: membershipStateOf(t.validUntil),
  renewalPending: t.memberId === RENEWAL_WAITING,
}))

export const MOCK_MEMBER_DOCUMENTS: MemberDocument[] = [
  { name: 'Certificate of Registration', fileName: 'cert-of-registration.pdf', status: 'UPLOADED' },
  { name: 'TIN Certificate', fileName: 'tin-certificate.pdf', status: 'UPLOADED' },
  { name: 'Business License', fileName: 'business-license.pdf', status: 'UPLOADED' },
  { name: 'Tax Clearance Certificate', fileName: 'tax-clearance.pdf', status: 'UPLOADED' },
  { name: 'Director Identification', fileName: 'director-id.pdf', status: 'UPLOADED' },
  { name: 'Director Photo', fileName: 'director-photo.jpg', status: 'UPLOADED' },
]

// Member details for the admin's member modal in demo mode; edits are kept for the session.
const demoMembers = new Map<string, MemberDetail>()

export function mockMemberDetail(memberId: string): MemberDetail {
  const saved = demoMembers.get(memberId)
  if (saved) return saved
  const trader = MOCK_TRADERS.find(t => t.memberId === memberId)!
  return {
    memberId,
    businessName: trader.businessName,
    contactPerson: trader.contactPerson,
    phone: trader.phone,
    email: `info@${trader.businessName.split(' ')[0].toLowerCase()}.co.tz`,
    address: '',
    location: trader.location,
    region: trader.location,
    country: 'Tanzania',
    status: trader.status,
    validUntil: trader.validUntil,
    joinDate: trader.joinDate,
    approvalDate: trader.status === 'ACTIVE' ? trader.joinDate : null,
    lastLogin: trader.status === 'ACTIVE' ? '2026-10-01T09:30:00+03:00' : null,
    claims: { total: memberId === CURRENT_MEMBER_ID ? 1 : 0, open: memberId === CURRENT_MEMBER_ID ? 1 : 0 },
    history: [],
    membershipState: trader.membershipState,
    renewalReceipts: memberId === RENEWAL_WAITING ? [demoRenewalReceipt(1, '2026-10-02', '2026-10-03T11:20:00+03:00')] : [],
    certificates: trader.status === 'ACTIVE' ? demoCertificates(trader) : [],
  }
}

/** The two certificates an active sample member has (numbers follow the member number). */
function demoCertificates(trader: Trader): Certificate[] {
  const serial = Number(trader.memberId.slice(-5))
  const common = { businessName: trader.businessName, memberId: trader.memberId, memberSince: trader.joinDate, issuedOn: trader.joinDate, validUntil: trader.validUntil }
  const valid = trader.membershipState !== 'LAPSED' && trader.validUntil >= todayISO()
  const invalidReason = valid ? '' : `This clearance expired on ${formatDateLong(trader.validUntil)}.`
  return [
    { ...common, number: `TCTA-CERT-2026-${String(serial * 2).padStart(5, '0')}`, kind: 'CLEARANCE', valid, invalidReason },
    { ...common, number: `TCTA-CERT-2026-${String(serial * 2 - 1).padStart(5, '0')}`, kind: 'MEMBERSHIP', valid: true, invalidReason: '' },
  ]
}

/** Confirming adds a year (see `renewedUntil`) and records it in the history; rejecting needs a reason. */
export function mockReviewRenewal(
  memberId: string,
  receiptId: number,
  decision: 'CONFIRMED' | 'REJECTED',
  reason: string,
  author: string,
  at: string,
): MemberDetail {
  const member = mockMemberDetail(memberId)
  const receipt = member.renewalReceipts.find(r => r.id === receiptId)
  if (!receipt || receipt.status !== 'SUBMITTED') throw new ApiError('This receipt has already been dealt with.', 400)
  if (decision === 'REJECTED' && !reason.trim()) throw new ApiError('Give a reason; the member will see it.', 400)
  const reviewed = { ...receipt, status: decision, rejectionReason: decision === 'REJECTED' ? reason.trim() : '', reviewedAt: at, reviewedBy: author }
  let updated: MemberDetail = { ...member, renewalReceipts: member.renewalReceipts.map(r => (r.id === receiptId ? reviewed : r)) }
  if (decision === 'CONFIRMED') updated = extend(updated, reviewed, author, at)
  demoMembers.set(memberId, updated)
  return updated
}

export function mockRecordRenewal(memberId: string, payment: OfficePayment, author: string, at: string): MemberDetail {
  const member = mockMemberDetail(memberId)
  const receipt = { ...officeReceipt(payment, author, at), status: 'CONFIRMED' as const }
  const updated = extend({ ...member, renewalReceipts: [receipt, ...member.renewalReceipts] }, receipt, author, at)
  demoMembers.set(memberId, updated)
  return updated
}

function extend(member: MemberDetail, receipt: MemberDetail['renewalReceipts'][number], author: string, at: string): MemberDetail {
  const validUntil = renewedUntil(member.validUntil, receipt.paidOn)
  return {
    ...member,
    validUntil,
    membershipState: membershipStateOf(validUntil),
    renewalReceipts: member.renewalReceipts.map(r => (r.id === receipt.id ? { ...r, validUntil } : r)),
    history: [
      ...member.history,
      { at, author, field: 'VALID_UNTIL', oldValue: member.validUntil, newValue: validUntil, reason: `Annual fee, TZS ${receipt.amount.toLocaleString('en-US')}`, note: '' },
    ],
  }
}

export function mockUpdateMember(memberId: string, changes: MemberChanges, author: string, at: string): MemberDetail {
  const member = mockMemberDetail(memberId)
  const { statusReason = '', statusNote = '', ...fields } = changes
  const needsReason = (fields.status === 'BLOCKED' || fields.status === 'SUSPENDED') && fields.status !== member.status
  if (member.status === 'BLOCKED' && fields.status !== 'BLOCKED') {
    throw new ApiError('A blocked member cannot be reinstated from the dashboard. If this was a mistake, ask IT to change it in Django admin.', 400)
  }
  if (needsReason && !statusReason.trim()) {
    throw new ApiError(`Give the reason for ${fields.status === 'BLOCKED' ? 'blocking' : 'suspending'} this member; it is emailed to them.`, 400)
  }
  const history = [...member.history]
  if (fields.status !== member.status) {
    const reason = needsReason ? statusReason.trim() : ''
    history.push({ at, author, field: 'STATUS', oldValue: member.status, newValue: fields.status, reason, note: statusNote.trim() })
  }
  if (fields.validUntil !== member.validUntil) {
    history.push({ at, author, field: 'VALID_UNTIL', oldValue: member.validUntil, newValue: fields.validUntil, reason: '', note: '' })
  }
  const updated = { ...member, ...fields, history }
  demoMembers.set(memberId, updated)
  return updated
}

export function mockResetPassword(memberId: string, author: string, at: string): string {
  const member = mockMemberDetail(memberId)
  demoMembers.set(memberId, { ...member, history: [...member.history, { at, author, field: 'PASSWORD', oldValue: '', newValue: '', reason: '', note: '' }] })
  return 'Demo-Pass-2026'
}

export function mockMembersCsv(): Blob {
  const rows = [['Member ID', 'Business name', 'Contact person', 'Phone', 'Location', 'Status', 'Join date']]
  for (const t of MOCK_TRADERS) rows.push([t.memberId, t.businessName, t.contactPerson, t.phone, t.location, t.status, t.joinDate])
  return new Blob([rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')], { type: 'text/csv' })
}
