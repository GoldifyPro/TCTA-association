import { useEffect, useState } from 'react'
import AdminHeader from './admin-dashboard/AdminHeader'
import AdminSidebar from './admin-dashboard/AdminSidebar'
import AdminMobileMenu from './admin-dashboard/AdminMobileMenu'
import { ADMIN_SECTIONS, type AdminSection } from './admin-dashboard/types'
import { PAGE_PATHS, useSectionInPath } from '../navigation'
import { useAuth } from '../auth/useAuth'
import { useIdleSignOut } from '../auth/useIdleSignOut'
import IdleWarning from '../auth/IdleWarning'
import { needsReply } from './admin-dashboard/claimFilters'
import type { AdminClaim, ApplicationSummary, Trader } from '../api/types'
import { RESOURCES } from '../api/resources'
import { useResource } from '../api/useResource'
import { ResourceStatus } from '../components/Loaded'
import { mergeById, mergeByKey, upsertById, upsertByKey } from '../lib/collections'
import OverviewSection from './admin-dashboard/sections/OverviewSection'
import TradersSection from './admin-dashboard/sections/TradersSection'
import OngoingAuctionsSection from './admin-dashboard/sections/OngoingAuctionsSection'
import UpcomingAuctionsSection from './admin-dashboard/sections/UpcomingAuctionsSection'
import AuctionHistorySection from './admin-dashboard/sections/AuctionHistorySection'
import BulletinsSection from './admin-dashboard/sections/BulletinsSection'
import ExhibitionsSection from './admin-dashboard/sections/ExhibitionsSection'
import TeamSection from './admin-dashboard/sections/TeamSection'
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
import MessagesSection from './admin-dashboard/sections/MessagesSection'

const applicationKey = (application: ApplicationSummary) => application.applicationId
const traderKey = (trader: Trader) => trader.memberId

export default function AdminDashboard({ onLogout }: { onLogout?: () => void }) {
  // Shared office computers: staff are signed out after 30 minutes without using the page, warned a minute before.
  const idle = useIdleSignOut(useAuth().logout)
  const [section, showSection] = useSectionInPath(PAGE_PATHS['admin-dashboard'], ADMIN_SECTIONS, 'overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  // Loaded here rather than in the section so the menu can show how many claims need a reply.
  const claimsState = useResource(RESOURCES.claims)
  const [claimChanges, setClaimChanges] = useState<AdminClaim[]>([])
  const claims = claimsState.status === 'success' ? mergeById(claimsState.data, claimChanges) : []
  // Applications too, for the Membership Applications count.
  const applicationsState = useResource(RESOURCES.applications)
  const [applicationChanges, setApplicationChanges] = useState<ApplicationSummary[]>([])
  const applications =
    applicationsState.status === 'success' ? mergeByKey(applicationsState.data, applicationChanges, applicationKey) : []
  // Members too, for the count of renewal receipts waiting.
  const tradersState = useResource(RESOURCES.traders)
  const [traderChanges, setTraderChanges] = useState<Trader[]>([])
  const traders = tradersState.status === 'success' ? mergeByKey(tradersState.data, traderChanges, traderKey) : []
  // Contact page messages, for the Messages count.
  const messagesState = useResource(RESOURCES.adminMessages)
  const messages = messagesState.status === 'success' ? messagesState.data.filter(m => !m.deletedAt) : []
  // New messages show up without a page reload: every minute while the tab is visible, and on return to it.
  const refreshMessages = messagesState.refresh
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === 'visible') refreshMessages()
    }
    const timer = window.setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [refreshMessages])
  const badges = {
    claims: claims.filter(needsReply).length,
    messages: messages.filter(m => !m.handled).length,
    traders: traders.filter(t => t.renewalPending).length,
    // New applications to review plus receipts to confirm.
    verification: applications.filter(a => a.status === 'SUBMITTED' || a.receiptsPending > 0).length,
  }
  // "View claims" on a member opens Claims already searched for that member.
  const [claimSearch, setClaimSearch] = useState('')

  const selectSection = (next: AdminSection) => {
    setClaimSearch('')
    setMobileMenuOpen(false)
    if (next !== 'auctions') showSection(next) // `auctions` only opens the sidebar group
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
        <AdminSidebar section={section} onSelect={selectSection} badges={badges} />
        <AdminMobileMenu
          open={mobileMenuOpen}
          section={section}
          onSelect={selectSection}
          onClose={() => setMobileMenuOpen(false)}
          badges={badges}
        />

        <main className="flex-1 overflow-y-auto" style={{ marginLeft: 'auto', width: '100%' }}>
          <div className="p-6 lg:ml-64" style={{ backgroundColor: '#ffffff' }}>
            <div className="max-w-7xl mx-auto">
              {section === 'overview' && <OverviewSection />}
              {section === 'traders' && (
                <ResourceStatus state={tradersState} onRetry={tradersState.reload}>
                  {() => (
                    <TradersSection
                      members={traders}
                      onUpdate={member => setTraderChanges(prev => upsertByKey(prev, member, traderKey))}
                      onViewClaims={memberId => {
                        showSection('claims')
                        setClaimSearch(memberId)
                      }}
                    />
                  )}
                </ResourceStatus>
              )}
              {section === 'ongoing-auctions' && <OngoingAuctionsSection />}
              {section === 'upcoming-auctions' && <UpcomingAuctionsSection />}
              {section === 'auction-history' && <AuctionHistorySection />}
              {section === 'bulletins' && <BulletinsSection />}
              {section === 'exhibitions' && <ExhibitionsSection />}
              {section === 'team' && <TeamSection />}
              {section === 'messages' && (
                <ResourceStatus state={messagesState} onRetry={messagesState.reload}>
                  {items => <MessagesSection messages={items} onChanged={messagesState.refresh} />}
                </ResourceStatus>
              )}
              {section === 'claims' && (
                <ResourceStatus state={claimsState} onRetry={claimsState.reload}>
                  {() => <ClaimsSection claims={claims} initialSearch={claimSearch} onUpdate={claim => setClaimChanges(prev => upsertById(prev, claim))} />}
                </ResourceStatus>
              )}
              {section === 'verification' && (
                <ResourceStatus state={applicationsState} onRetry={applicationsState.reload}>
                  {() => (
                    <VerificationSection
                      applications={applications}
                      onUpdate={application => setApplicationChanges(prev => upsertByKey(prev, application, applicationKey))}
                    />
                  )}
                </ResourceStatus>
              )}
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
      <IdleWarning secondsLeft={idle.secondsLeft} onStay={idle.stay} />
    </div>
  )
}
