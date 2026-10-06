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
