import { ApiError } from '../api/client'
import type { MemberDetail, MemberDocument, MemberProfile, MemberChanges, Trader, TraderVerification } from '../api/types'

export const CURRENT_MEMBER_ID = 'TCTA-MEM-2026-00025'

export const MOCK_MEMBER_PROFILE: MemberProfile = {
  memberId: CURRENT_MEMBER_ID,
  businessName: 'Coastal Cashew Traders Ltd',
  status: 'ACTIVE',
  season: 2026,
  validUntil: '2026-12-31',
  location: 'Mtwara',
  country: 'Tanzania',
  joinDate: '2026-01-15',
}

export const MOCK_TRADERS: Trader[] = [
  { memberId: 'TCTA-MEM-2026-00025', businessName: 'Coastal Cashew Traders Ltd', contactPerson: 'Ahmed Hassan', phone: '+255 654 321 098', location: 'Mtwara', status: 'ACTIVE', joinDate: '2026-01-15', validUntil: '2026-12-31' },
  { memberId: 'TCTA-MEM-2026-00024', businessName: 'Premium Foods Inc', contactPerson: 'Fatima Mohamed', phone: '+255 765 432 109', location: 'Dar es Salaam', status: 'ACTIVE', joinDate: '2026-01-12', validUntil: '2026-12-31' },
  { memberId: 'TCTA-MEM-2026-00023', businessName: 'Global Traders Ltd', contactPerson: 'John Mwale', phone: '+255 876 543 210', location: 'Lindi', status: 'ACTIVE', joinDate: '2025-12-08', validUntil: '2026-12-31' },
  { memberId: 'TCTA-MEM-2026-00022', businessName: 'Southern Region Producers', contactPerson: 'Sophia Kipchoge', phone: '+255 654 789 012', location: 'Mtwara', status: 'ACTIVE', joinDate: '2025-12-05', validUntil: '2025-12-31' },
  { memberId: 'TCTA-MEM-2026-00021', businessName: 'Tanzanian Cashew Cooperative', contactPerson: 'David Khambi', phone: '+255 765 890 123', location: 'Lindi', status: 'PENDING', joinDate: '2025-11-28', validUntil: '2026-12-31' },
  { memberId: 'TCTA-MEM-2026-00020', businessName: 'Lindi District Traders Group', contactPerson: 'Grace Mwangi', phone: '+255 876 901 234', location: 'Lindi', status: 'ACTIVE', joinDate: '2025-11-22', validUntil: '2026-12-31' },
  { memberId: 'TCTA-MEM-2026-00019', businessName: 'Mtwara Exporters Union', contactPerson: 'Hassan Ali', phone: '+255 654 012 345', location: 'Mtwara', status: 'ACTIVE', joinDate: '2025-11-18', validUntil: '2026-12-31' },
  { memberId: 'TCTA-MEM-2026-00018', businessName: 'East Coast Commodities', contactPerson: 'Elizabeth Nyerere', phone: '+255 765 123 456', location: 'Dar es Salaam', status: 'ACTIVE', joinDate: '2025-11-10', validUntil: '2026-12-31' },
]

export const MOCK_VERIFICATIONS: TraderVerification[] = [
  { memberId: 'TCTA-MEM-2026-00025', businessName: 'Coastal Cashew Traders', documentsSubmitted: 5, documentsRequired: 5, status: 'VERIFIED', verifiedAt: '2026-09-18' },
  { memberId: 'TCTA-MEM-2026-00024', businessName: 'Premium Foods Inc', documentsSubmitted: 4, documentsRequired: 5, status: 'PENDING', verifiedAt: null },
  { memberId: 'TCTA-MEM-2026-00023', businessName: 'Global Traders Ltd', documentsSubmitted: 5, documentsRequired: 5, status: 'VERIFIED', verifiedAt: '2026-09-15' },
]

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
  }
}

export function mockUpdateMember(memberId: string, changes: MemberChanges, author: string, at: string): MemberDetail {
  const member = mockMemberDetail(memberId)
  const { blockReason = '', ...fields } = changes
  if (member.status === 'BLOCKED' && fields.status !== 'BLOCKED') {
    throw new ApiError('A blocked member cannot be reinstated from the dashboard. If this was a mistake, ask IT to change it in Django admin.', 400)
  }
  if (fields.status === 'BLOCKED' && member.status !== 'BLOCKED' && !blockReason.trim()) {
    throw new ApiError('Give a reason for blocking this member.', 400)
  }
  const history = [...member.history]
  if (fields.status !== member.status) {
    const reason = fields.status === 'BLOCKED' ? blockReason.trim() : ''
    history.push({ at, author, field: 'STATUS', oldValue: member.status, newValue: fields.status, reason })
  }
  if (fields.validUntil !== member.validUntil) {
    history.push({ at, author, field: 'VALID_UNTIL', oldValue: member.validUntil, newValue: fields.validUntil, reason: '' })
  }
  const updated = { ...member, ...fields, history }
  demoMembers.set(memberId, updated)
  return updated
}

export function mockResetPassword(memberId: string, author: string, at: string): string {
  const member = mockMemberDetail(memberId)
  demoMembers.set(memberId, { ...member, history: [...member.history, { at, author, field: 'PASSWORD', oldValue: '', newValue: '', reason: '' }] })
  return 'Demo-Pass-2026'
}

export function mockMembersCsv(): Blob {
  const rows = [['Member ID', 'Business name', 'Contact person', 'Phone', 'Location', 'Status', 'Join date']]
  for (const t of MOCK_TRADERS) rows.push([t.memberId, t.businessName, t.contactPerson, t.phone, t.location, t.status, t.joinDate])
  return new Blob([rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')], { type: 'text/csv' })
}
