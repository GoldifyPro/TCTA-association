import type { ReactNode } from 'react'
import { FaBook, FaBoxes, FaBuilding, FaCamera, FaChartLine, FaClipboard, FaCog, FaEnvelope, FaFileAlt, FaGavel, FaNewspaper, FaUserTie, FaUsers } from 'react-icons/fa'
import type { AdminSection } from './types'

export const NAV_ITEMS: { key: AdminSection; label: string; icon: ReactNode }[] = [
  { key: 'overview', label: 'Dashboard', icon: <FaChartLine /> },
  { key: 'verification', label: 'Membership Applications', icon: <FaFileAlt /> },
  { key: 'traders', label: 'Members', icon: <FaUsers /> },
  { key: 'claims', label: 'Claims', icon: <FaFileAlt /> },
  { key: 'messages', label: 'Messages', icon: <FaEnvelope /> },
  { key: 'catalogue', label: 'Sales Catalogue', icon: <FaBook /> },
  { key: 'auctions', label: 'Auctions', icon: <FaGavel /> },
  { key: 'unions', label: 'Cooperative Unions', icon: <FaBuilding /> },
  { key: 'quantity-sold', label: 'Quantity Sold', icon: <FaBoxes /> },
  { key: 'statistics', label: 'Statistics', icon: <FaChartLine /> },
  { key: 'bulletins', label: 'Marketing Bulletins', icon: <FaNewspaper /> },
  { key: 'exhibitions', label: 'Exhibitions', icon: <FaCamera /> },
  { key: 'announcements', label: 'Announcements', icon: <FaNewspaper /> },
  { key: 'team', label: 'Team Page', icon: <FaUserTie /> },
  { key: 'reports', label: 'Reports', icon: <FaClipboard /> },
  { key: 'users', label: 'User Management', icon: <FaUsers /> },
  { key: 'settings', label: 'Settings', icon: <FaCog /> },
]
