import type { MemberDocument, MemberProfile, Trader, TraderVerification } from '../api/types'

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
  { memberId: 'TCTA-MEM-2026-00025', businessName: 'Coastal Cashew Traders Ltd', contactPerson: 'Ahmed Hassan', phone: '+255 654 321 098', location: 'Mtwara', status: 'ACTIVE', joinDate: '2026-01-15' },
  { memberId: 'TCTA-MEM-2026-00024', businessName: 'Premium Foods Inc', contactPerson: 'Fatima Mohamed', phone: '+255 765 432 109', location: 'Dar es Salaam', status: 'ACTIVE', joinDate: '2026-01-12' },
  { memberId: 'TCTA-MEM-2026-00023', businessName: 'Global Traders Ltd', contactPerson: 'John Mwale', phone: '+255 876 543 210', location: 'Lindi', status: 'ACTIVE', joinDate: '2025-12-08' },
  { memberId: 'TCTA-MEM-2026-00022', businessName: 'Southern Region Producers', contactPerson: 'Sophia Kipchoge', phone: '+255 654 789 012', location: 'Mtwara', status: 'ACTIVE', joinDate: '2025-12-05' },
  { memberId: 'TCTA-MEM-2026-00021', businessName: 'Tanzanian Cashew Cooperative', contactPerson: 'David Khambi', phone: '+255 765 890 123', location: 'Lindi', status: 'PENDING', joinDate: '2025-11-28' },
  { memberId: 'TCTA-MEM-2026-00020', businessName: 'Lindi District Traders Group', contactPerson: 'Grace Mwangi', phone: '+255 876 901 234', location: 'Lindi', status: 'ACTIVE', joinDate: '2025-11-22' },
  { memberId: 'TCTA-MEM-2026-00019', businessName: 'Mtwara Exporters Union', contactPerson: 'Hassan Ali', phone: '+255 654 012 345', location: 'Mtwara', status: 'ACTIVE', joinDate: '2025-11-18' },
  { memberId: 'TCTA-MEM-2026-00018', businessName: 'East Coast Commodities', contactPerson: 'Elizabeth Nyerere', phone: '+255 765 123 456', location: 'Dar es Salaam', status: 'ACTIVE', joinDate: '2025-11-10' },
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
