import { COLORS, FONTS } from '../../constants/theme'
import { Button } from '../shared/Button'
import { FaBars, FaTimes } from 'react-icons/fa'
import { AdminSection } from '../../types/admin'

interface AdminHeaderProps {
  section: AdminSection
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  onLogout?: () => void
  adminEmail?: string
}

const SECTION_LABELS: Record<AdminSection | string, string> = {
  overview: 'Dashboard',
  verification: 'Document Verification',
  traders: 'Registered Traders',
  claims: 'Claims',
  catalogue: 'Sales Catalogue',
  'upcoming-auctions': 'Auctions',
  unions: 'Cooperative Unions',
  'quantity-sold': 'Quantity Sold',
  statistics: 'Statistics',
  bulletins: 'Marketing Bulletins',
  exhibitions: 'Exhibitions',
  announcements: 'Announcements',
  reports: 'Reports',
  users: 'User Management',
  settings: 'Settings',
}

export function AdminHeader({
  section,
  mobileMenuOpen,
  setMobileMenuOpen,
  onLogout,
  adminEmail = 'Admin',
}: AdminHeaderProps) {
  return (
    <header
      className="bg-white h-16 flex items-center px-6 justify-between shrink-0 sticky top-0 z-40"
      style={{ borderBottom: `1px solid ${COLORS.border}` }}
    >
      {/* Left Side */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => window.location.href = '/admin'}
          className="flex items-center gap-2 hover:opacity-80 transition"
        >
          <div
            className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold"
            style={{ backgroundColor: COLORS.primary, fontFamily: FONTS.serif }}
          >
            TC
          </div>
          <span className="text-sm font-semibold hidden sm:block" style={{ color: COLORS.primary, fontFamily: FONTS.serif }}>
            Admin
          </span>
        </button>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden text-2xl"
          style={{ color: COLORS.primary }}
        >
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>

        {/* Section Title */}
        <h1 className="text-xl font-bold" style={{ color: COLORS.primary, fontFamily: FONTS.serif }}>
          {SECTION_LABELS[section] || 'Dashboard'}
        </h1>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        <div className="text-sm" style={{ color: COLORS.text.light }}>
          {adminEmail}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onLogout}
        >
          Sign Out
        </Button>
      </div>
    </header>
  )
}
