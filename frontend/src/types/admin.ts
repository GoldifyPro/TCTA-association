export type AdminSection =
  | 'overview'
  | 'verification'
  | 'traders'
  | 'catalogue'
  | 'ongoing-auctions'
  | 'upcoming-auctions'
  | 'auction-history'
  | 'unions'
  | 'quantity-sold'
  | 'statistics'
  | 'bulletins'
  | 'exhibitions'
  | 'claims'
  | 'announcements'
  | 'reports'
  | 'users'
  | 'settings'

export interface Trader {
  name: string
  id: string
  contact: string
  phone: string
  location: string
  status: 'ACTIVE' | 'PENDING'
  date: string
}

export interface Auction {
  id: string
  product?: string
  association?: string
  qty: string
  current?: string
  bids?: string
  time?: string
  day?: string
  finalPrice?: string
  result?: string
  img?: string
}

export interface CooperativeUnion {
  name: string
  location: string
  members: string
}

export interface QuantitySoldRow {
  association: string
  volume: string
  price: string
  sold: string
  totalValue: string
  remaining: string
  day: string
}

export interface StatisticMetric {
  label: string
  value: string
  trend: string
  color: string
}

export interface NavItem {
  key: AdminSection | string
  label: string
  icon: React.ReactNode
}
