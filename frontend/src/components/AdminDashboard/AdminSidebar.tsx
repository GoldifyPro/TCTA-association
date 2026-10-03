import { COLORS } from '../../constants/theme'
import { NAVIGATION } from '../../constants/strings'
import { AdminSection } from '../../types/admin'
import { FaChartLine, FaFileAlt, FaUsers, FaFileAlt as FaClaims, FaBook, FaGavel, FaBuilding, FaBoxes, FaNewspaper, FaCamera, FaClipboard, FaCog } from 'react-icons/fa'

interface AdminSidebarProps {
  section: AdminSection
  setSection: (section: AdminSection) => void
  auctionExpanded: boolean
  setAuctionExpanded: (expanded: boolean) => void
  mobileMenuOpen: boolean
}

const NAV_ITEMS = [
  { key: 'overview', label: NAVIGATION.admin.dashboard, icon: <FaChartLine /> },
  { key: 'verification', label: NAVIGATION.admin.verification, icon: <FaFileAlt /> },
  { key: 'traders', label: NAVIGATION.admin.traders, icon: <FaUsers /> },
  { key: 'claims', label: NAVIGATION.admin.claims, icon: <FaClaims /> },
  { key: 'catalogue', label: NAVIGATION.admin.catalogue, icon: <FaBook /> },
  { key: 'auctions', label: NAVIGATION.admin.auctions, icon: <FaGavel />, hasSubmenu: true },
  { key: 'unions', label: NAVIGATION.admin.unions, icon: <FaBuilding /> },
  { key: 'quantity-sold', label: NAVIGATION.admin.quantitySold, icon: <FaBoxes /> },
  { key: 'statistics', label: NAVIGATION.admin.statistics, icon: <FaChartLine /> },
  { key: 'bulletins', label: NAVIGATION.admin.bulletins, icon: <FaNewspaper /> },
  { key: 'exhibitions', label: NAVIGATION.admin.exhibitions, icon: <FaCamera /> },
  { key: 'announcements', label: NAVIGATION.admin.announcements, icon: <FaNewspaper /> },
  { key: 'reports', label: NAVIGATION.admin.reports, icon: <FaClipboard /> },
  { key: 'users', label: NAVIGATION.admin.users, icon: <FaUsers /> },
  { key: 'settings', label: NAVIGATION.admin.settings, icon: <FaCog /> },
]

export function AdminSidebar({
  section,
  setSection,
  auctionExpanded,
  setAuctionExpanded,
  mobileMenuOpen,
}: AdminSidebarProps) {
  const isDesktop = true // In real app, use media query or window resize listener

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="w-64 bg-white shrink-0 hidden lg:block fixed left-0"
        style={{
          borderRight: `1px solid ${COLORS.border}`,
          top: '64px',
          height: 'calc(100vh - 64px)',
          overflowY: 'auto',
        }}
      >
        <div className="p-6">
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <div key={item.key}>
                <button
                  onClick={() => {
                    if (item.hasSubmenu) {
                      setAuctionExpanded(!auctionExpanded)
                    } else {
                      setSection(item.key as AdminSection)
                    }
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm transition-colors text-left"
                  style={{
                    backgroundColor:
                      section === item.key || (item.hasSubmenu && auctionExpanded) ? '#EBF4EE' : 'transparent',
                    color: section === item.key || (item.hasSubmenu && auctionExpanded) ? COLORS.primary : '#3D3830',
                    fontWeight: section === item.key || (item.hasSubmenu && auctionExpanded) ? 600 : 400,
                  }}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                  {item.hasSubmenu && (
                    <span className="ml-auto text-xs">
                      {auctionExpanded ? '▼' : '▶'}
                    </span>
                  )}
                </button>

                {/* Auction Submenu */}
                {item.hasSubmenu && auctionExpanded && (
                  <div className="pl-6 space-y-1 mt-1">
                    <button
                      onClick={() => setSection('ongoing-auctions')}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                      style={{
                        backgroundColor: section === 'ongoing-auctions' ? '#EBF4EE' : 'transparent',
                        color: section === 'ongoing-auctions' ? COLORS.primary : '#3D3830',
                        fontWeight: section === 'ongoing-auctions' ? 600 : 400,
                      }}
                    >
                      Ongoing Auctions
                    </button>
                    <button
                      onClick={() => setSection('upcoming-auctions')}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                      style={{
                        backgroundColor: section === 'upcoming-auctions' ? '#EBF4EE' : 'transparent',
                        color: section === 'upcoming-auctions' ? COLORS.primary : '#3D3830',
                        fontWeight: section === 'upcoming-auctions' ? 600 : 400,
                      }}
                    >
                      Upcoming Auctions
                    </button>
                    <button
                      onClick={() => setSection('auction-history')}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                      style={{
                        backgroundColor: section === 'auction-history' ? '#EBF4EE' : 'transparent',
                        color: section === 'auction-history' ? COLORS.primary : '#3D3830',
                        fontWeight: section === 'auction-history' ? 600 : 400,
                      }}
                    >
                      Auction History
                    </button>
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </aside>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          style={{ top: '64px' }}
        />
      )}
      <aside
        className={`w-64 bg-white fixed left-0 top-16 z-30 h-screen lg:hidden transition-transform ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ borderRight: `1px solid ${COLORS.border}` }}
      >
        <div className="p-6">
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  if (!item.hasSubmenu) {
                    setSection(item.key as AdminSection)
                  }
                }}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm transition-colors text-left"
                style={{
                  backgroundColor: section === item.key ? '#EBF4EE' : 'transparent',
                  color: section === item.key ? COLORS.primary : '#3D3830',
                  fontWeight: section === item.key ? 600 : 400,
                }}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </aside>
    </>
  )
}
