import type { ReactNode } from 'react'
import { FaUser, FaBook, FaGavel, FaBuilding, FaBox, FaChartLine, FaNewspaper, FaCamera, FaFileAlt } from 'react-icons/fa'
import type { Section } from './types'

export const NAV_ITEMS: { key: Section; label: string; icon: ReactNode }[] = [
  { key: 'sales-catalogue', label: 'Sales Catalogue', icon: <FaBook /> },
  { key: 'upcoming-auctions', label: 'Auctions', icon: <FaGavel /> },
  { key: 'cooperative-unions', label: 'Cooperative Unions', icon: <FaBuilding /> },
  { key: 'quantity-sold', label: 'Quantity Sold', icon: <FaBox /> },
  { key: 'statistics', label: 'Statistics', icon: <FaChartLine /> },
  { key: 'marketing-bulletin', label: 'Marketing Bulletin', icon: <FaNewspaper /> },
  { key: 'exhibitions', label: 'Exhibitions', icon: <FaCamera /> },
  { key: 'claims', label: 'My Claims', icon: <FaFileAlt /> },
  { key: 'profile', label: 'Profile', icon: <FaUser /> },
]

const AUCTION_SUBSECTIONS: { key: Section; label: string }[] = [
  { key: 'ongoing-auctions', label: 'Ongoing Auctions' },
  { key: 'upcoming-auctions', label: 'Upcoming Auctions' },
  { key: 'auction-history', label: 'Auction History' },
]

const PROFILE_SUBSECTIONS: { key: Section; label: string }[] = [
  { key: 'account', label: 'Account' },
  { key: 'certificates', label: 'Certificates' },
  { key: 'documents', label: 'Documents' },
  { key: 'payments', label: 'Payments' },
  { key: 'updates', label: 'Updates' },
]

/** Flat list for the mobile selector: the Auctions and Profile groups are expanded into their sub-sections. */
export const MOBILE_NAV_ITEMS: { key: Section; label: string; icon: ReactNode }[] = NAV_ITEMS.flatMap(item => {
  if (item.key === 'upcoming-auctions') return AUCTION_SUBSECTIONS.map(sub => ({ ...sub, icon: item.icon }))
  if (item.key === 'profile') return PROFILE_SUBSECTIONS.map(sub => ({ ...sub, icon: item.icon }))
  return [item]
})
