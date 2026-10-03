export type Section = 'account' | 'certificates' | 'profile' | 'sales-catalogue' | 'upcoming-auctions' | 'ongoing-auctions' | 'auction-history' | 'cooperative-unions' | 'quantity-sold' | 'statistics' | 'marketing-bulletin' | 'exhibitions' | 'documents' | 'payments' | 'claims' | 'updates' | 'new-claim'

export type CertificateType = 'membership' | 'clearance' | null

export interface Claim {
  id: string
  type: string
  submitted: string
  status: 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved'
  description: string
}

export interface ClaimForm {
  type: string
  description: string
  details: string
}
