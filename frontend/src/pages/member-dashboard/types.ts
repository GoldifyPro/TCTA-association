import type { ClaimType } from '../../api/types'

export type Section = 'account' | 'certificates' | 'profile' | 'sales-catalogue' | 'upcoming-auctions' | 'ongoing-auctions' | 'auction-history' | 'cooperative-unions' | 'quantity-sold' | 'statistics' | 'marketing-bulletin' | 'exhibitions' | 'documents' | 'payments' | 'claims' | 'updates' | 'new-claim'

export type CertificateType = 'membership' | 'clearance' | null

export interface ClaimForm {
  type: ClaimType | ''
  description: string
  details: string
  files: File[]
}
