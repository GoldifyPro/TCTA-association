import type { ClaimType } from '../../api/types'

/** Every member section; each has its own address, `/dashboard/<section>`. */
export const SECTIONS = [
  'ongoing-auctions', 'upcoming-auctions', 'auction-history', 'sales-catalogue', 'cooperative-unions', 'quantity-sold',
  'statistics', 'marketing-bulletin', 'exhibitions', 'claims', 'new-claim',
  'account', 'certificates', 'documents', 'payments', 'updates',
] as const

/** `profile` is only the sidebar group that holds Account … Updates. */
export type Section = (typeof SECTIONS)[number] | 'profile'

export type CertificateType = 'membership' | 'clearance' | null

export interface ClaimForm {
  type: ClaimType | ''
  description: string
  details: string
  files: File[]
}
