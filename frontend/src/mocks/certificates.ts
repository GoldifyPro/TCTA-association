import type { Certificate } from '../api/types'
import { MOCK_MEMBER_PROFILE } from './traders'

// The demo member's two certificates; the Verify page also knows an expired clearance and a suspended member.
export function mockCertificates(): Certificate[] {
  const profile = MOCK_MEMBER_PROFILE
  const common = { businessName: profile.businessName, memberId: profile.memberId, memberSince: profile.joinDate, valid: true, invalidReason: '' }
  return [
    { ...common, number: 'TCTA-CERT-2026-00026', kind: 'CLEARANCE', issuedOn: profile.joinDate, validUntil: profile.validUntil },
    { ...common, number: 'TCTA-CERT-2026-00025', kind: 'MEMBERSHIP', issuedOn: profile.joinDate, validUntil: profile.validUntil },
  ]
}

const OTHER_CERTIFICATES: Certificate[] = [
  {
    number: 'TCTA-CERT-2025-00018',
    kind: 'CLEARANCE',
    businessName: 'Southern Trade & Exports Ltd',
    memberId: 'TCTA-MEM-2025-00018',
    memberSince: '2025-03-10',
    issuedOn: '2025-03-10',
    validUntil: '2026-03-09',
    valid: false,
    invalidReason: 'This clearance expired on 09 March 2026.',
  },
  {
    number: 'TCTA-CERT-2026-00031',
    kind: 'MEMBERSHIP',
    businessName: 'Lindi Kernel Processors Ltd',
    memberId: 'TCTA-MEM-2026-00031',
    memberSince: '2026-02-01',
    issuedOn: '2026-02-01',
    validUntil: '2027-01-31',
    valid: false,
    invalidReason: 'The membership is suspended.',
  },
]

export function mockVerifyCertificate(number: string): Certificate | null {
  return [...mockCertificates(), ...OTHER_CERTIFICATES].find(certificate => certificate.number === number) ?? null
}
