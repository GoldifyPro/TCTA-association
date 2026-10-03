import { useState } from 'react'
import { useNav } from '../../App'
import { AdminSection } from '../../types/admin'

// Import layout components
import { AdminHeader } from './AdminHeader'
import { AdminSidebar } from './AdminSidebar'

// Import section components
import { AdminOverview } from './sections/AdminOverview'
import { AdminTraders } from './sections/AdminTraders'
import { AdminVerification } from './sections/AdminVerification'
import { AdminCatalogue } from './sections/AdminCatalogue'
import { AdminUnions } from './sections/AdminUnions'
import { AdminQuantitySold } from './sections/AdminQuantitySold'
import { AdminStatistics } from './sections/AdminStatistics'
import { OngoingAuctions, UpcomingAuctions, AuctionHistory } from './sections/auctions'

/**
 * SIMPLIFIED AdminDashboard (~150 lines)
 *
 * Before: 1100 lines (all logic inline)
 * After: 150 lines (routing + components)
 *
 * All UI logic moved to modular components.
 * All styling uses shared constants.
 * All data uses centralized sample data.
 */
export default function AdminDashboard({ onLogout }: { onLogout?: () => void }) {
  const navigate = useNav()
  const [section, setSection] = useState<AdminSection>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [auctionExpanded, setAuctionExpanded] = useState(false)
  const adminEmail = localStorage.getItem('adminEmail') || 'Admin'

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <AdminHeader
        section={section}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onLogout={() => {
          onLogout?.()
          navigate('home')
        }}
        adminEmail={adminEmail}
      />

      <div className="flex flex-1">
        {/* Sidebar */}
        <AdminSidebar
          section={section}
          setSection={setSection}
          auctionExpanded={auctionExpanded}
          setAuctionExpanded={setAuctionExpanded}
          mobileMenuOpen={mobileMenuOpen}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto w-full">
          <div className="p-6 lg:ml-64" style={{ maxWidth: '100%' }}>
            <div className="max-w-7xl mx-auto">
              {/* Section Routing */}
              {section === 'overview' && <AdminOverview />}
              {section === 'verification' && <AdminVerification />}
              {section === 'traders' && <AdminTraders />}
              {section === 'claims' && <div>Claims Section</div>}
              {section === 'catalogue' && <AdminCatalogue />}
              {section === 'ongoing-auctions' && <OngoingAuctions />}
              {section === 'upcoming-auctions' && <UpcomingAuctions />}
              {section === 'auction-history' && <AuctionHistory />}
              {section === 'unions' && <AdminUnions />}
              {section === 'quantity-sold' && <AdminQuantitySold />}
              {section === 'statistics' && <AdminStatistics />}
              {section === 'bulletins' && <div>Marketing Bulletins Section</div>}
              {section === 'exhibitions' && <div>Exhibitions Section</div>}
              {section === 'announcements' && <div>Announcements Section</div>}
              {section === 'reports' && <div>Reports Section</div>}
              {section === 'users' && <div>User Management Section</div>}
              {section === 'settings' && <div>Settings Section</div>}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
