export type MemberSection =
  | 'account'
  | 'certificates'
  | 'profile'
  | 'sales-catalogue'
  | 'ongoing-auctions'
  | 'upcoming-auctions'
  | 'auction-history'
  | 'cooperative-unions'
  | 'quantity-sold'
  | 'statistics'
  | 'marketing-bulletin'
  | 'exhibitions'
  | 'documents'
  | 'payments'
  | 'claims'
  | 'updates'
  | 'new-claim'

export interface MemberProfile {
  id: string
  businessName: string
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
  membershipStatus: 'active' | 'pending' | 'expired'
  joinDate: string
  validUntil: string
  location: string
  contactPerson: string
  businessPhone: string
  businessEmail: string
}

export interface Certificate {
  id: string
  type: 'membership' | 'clearance'
  issueDate: string
  expiryDate: string
  status: 'active' | 'expired' | 'pending'
  documentUrl?: string
}

export interface SalesItem {
  name: string
  category: string
  grade: string
  price: string
  qty: string
  status: string
}

export interface Auction {
  id: string
  type: 'ongoing' | 'upcoming' | 'history'
  product?: string
  association?: string
  quantity: string
  currentBid?: string
  finalPrice?: string
  bids?: string
  timeLeft?: string
  day?: string
  date: string
  status?: string
  image?: string
}

export interface CooperativeUnion {
  name: string
  location: string
  members: string
}

export interface QuantitySoldItem {
  association: string
  volume: string
  price: string
  sold: string
  totalValue: string
  remaining: string
  day: string
}

export interface Claim {
  id: string
  type: string
  submitted: string
  status: 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved'
  description: string
}

export interface Payment {
  id: string
  type: 'registration' | 'annual' | 'other'
  amount: string
  date: string
  status: 'paid' | 'pending' | 'failed'
  receipt?: string
}

export interface StatisticMetric {
  label: string
  value: string
  trend: string
  color: string
}
