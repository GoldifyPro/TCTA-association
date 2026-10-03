import { useState } from 'react'
import AdminHeader from './admin-dashboard/AdminHeader'
import AdminSidebar from './admin-dashboard/AdminSidebar'
import AdminMobileMenu from './admin-dashboard/AdminMobileMenu'
import type { AdminSection } from './admin-dashboard/types'
import OverviewSection from './admin-dashboard/sections/OverviewSection'
import TradersSection from './admin-dashboard/sections/TradersSection'
import OngoingAuctionsSection from './admin-dashboard/sections/OngoingAuctionsSection'
import UpcomingAuctionsSection from './admin-dashboard/sections/UpcomingAuctionsSection'
import AuctionHistorySection from './admin-dashboard/sections/AuctionHistorySection'
import BulletinsSection from './admin-dashboard/sections/BulletinsSection'
import ExhibitionsSection from './admin-dashboard/sections/ExhibitionsSection'
import ClaimsSection from './admin-dashboard/sections/ClaimsSection'
import VerificationSection from './admin-dashboard/sections/VerificationSection'
import CatalogueSection from './admin-dashboard/sections/CatalogueSection'
import UnionsSection from './admin-dashboard/sections/UnionsSection'
import QuantitySoldSection from './admin-dashboard/sections/QuantitySoldSection'
import StatisticsSection from './admin-dashboard/sections/StatisticsSection'
import AnnouncementsSection from './admin-dashboard/sections/AnnouncementsSection'
import ReportsSection from './admin-dashboard/sections/ReportsSection'
import UsersSection from './admin-dashboard/sections/UsersSection'
import SettingsSection from './admin-dashboard/sections/SettingsSection'

export default function AdminDashboard({ onLogout }: { onLogout?: () => void }) {
  const [section, setSection] = useState<AdminSection>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const selectSection = (next: AdminSection) => {
    setSection(next)
    setMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#ffffff' }}>
      <AdminHeader
        section={section}
        menuOpen={mobileMenuOpen}
        onToggleMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        onLogout={onLogout}
      />

      <div className="flex flex-1">
        <AdminSidebar section={section} onSelect={selectSection} />
        <AdminMobileMenu
          open={mobileMenuOpen}
          section={section}
          onSelect={selectSection}
          onClose={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 overflow-y-auto" style={{ marginLeft: 'auto', width: '100%' }}>
          <div className="p-6 lg:ml-64" style={{ backgroundColor: '#ffffff' }}>
            <div className="max-w-7xl mx-auto">
              {section === 'overview' && <OverviewSection />}
              {section === 'traders' && <TradersSection />}
              {section === 'ongoing-auctions' && <OngoingAuctionsSection />}
              {section === 'upcoming-auctions' && <UpcomingAuctionsSection />}
              {section === 'auction-history' && <AuctionHistorySection />}
              {section === 'bulletins' && <BulletinsSection />}
              {section === 'exhibitions' && <ExhibitionsSection />}
              {section === 'claims' && <ClaimsSection />}
              {section === 'verification' && <VerificationSection />}
              {section === 'catalogue' && <CatalogueSection />}
              {section === 'unions' && <UnionsSection />}
              {section === 'quantity-sold' && <QuantitySoldSection />}
              {section === 'statistics' && <StatisticsSection />}
              {section === 'announcements' && <AnnouncementsSection />}
              {section === 'reports' && <ReportsSection />}
              {section === 'users' && <UsersSection />}
              {section === 'settings' && <SettingsSection />}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
