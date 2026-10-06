import { useState } from 'react'
import DashboardHeader from './member-dashboard/DashboardHeader'
import DashboardSidebar from './member-dashboard/DashboardSidebar'
import MemberMobileMenu from './member-dashboard/MemberMobileMenu'
import DocumentPreviewModal from './member-dashboard/DocumentPreviewModal'
import CertificateModal from './member-dashboard/CertificateModal'
import { MembershipBanner, RenewToOpen } from './member-dashboard/MembershipBanner'
import { todayISO } from './member-dashboard/constants'
import { SECTIONS, type CertificateType, type ClaimForm, type Section } from './member-dashboard/types'
import { PAGE_PATHS, useSectionInPath } from '../navigation'
import type { Claim, ClaimReply } from '../api/types'
import { ApiError } from '../api/client'
import { createClaim, markClaimsSeen, replyToClaim } from '../api/claims'
import { mergeById, upsertById } from '../lib/collections'
import { RESOURCES } from '../api/resources'
import { useResource } from '../api/useResource'
import { ResourceStatus } from '../components/Loaded'
import { useAuth } from '../auth/useAuth'
import ChoosePassword from '../auth/ChoosePassword'
import AccountSection from './member-dashboard/sections/AccountSection'
import CertificatesSection from './member-dashboard/sections/CertificatesSection'
import SalesCatalogueSection from './member-dashboard/sections/SalesCatalogueSection'
import UpcomingAuctionsSection from './member-dashboard/sections/UpcomingAuctionsSection'
import OngoingAuctionsSection from './member-dashboard/sections/OngoingAuctionsSection'
import CooperativeUnionsSection from './member-dashboard/sections/CooperativeUnionsSection'
import AuctionHistorySection from './member-dashboard/sections/AuctionHistorySection'
import QuantitySoldSection from './member-dashboard/sections/QuantitySoldSection'
import StatisticsSection from './member-dashboard/sections/StatisticsSection'
import MarketingBulletinSection from './member-dashboard/sections/MarketingBulletinSection'
import ExhibitionsSection from './member-dashboard/sections/ExhibitionsSection'
import DocumentsSection from './member-dashboard/sections/DocumentsSection'
import PaymentsSection from './member-dashboard/sections/PaymentsSection'
import ClaimsSection from './member-dashboard/sections/ClaimsSection'
import NewClaimSection from './member-dashboard/sections/NewClaimSection'
import UpdatesSection from './member-dashboard/sections/UpdatesSection'

const EMPTY_CLAIM_FORM: ClaimForm = { type: '', description: '', details: '', files: [] }
// What a member whose membership has lapsed (30 days after it ended) can still open.
const OPEN_WHEN_LAPSED: Section[] = ['payments', 'account']

export default function Dashboard({ onLogout }: { onLogout?: () => void }) {
  const [section, showSection] = useSectionInPath(PAGE_PATHS.dashboard, SECTIONS, 'ongoing-auctions')
  const [showCert, setShowCert] = useState<CertificateType>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [previewDoc, setPreviewDoc] = useState<string | null>(null)
  const profile = useResource(RESOURCES.myProfile)
  const businessName = profile.status === 'success' ? profile.data.businessName : ''
  const lapsed = profile.status === 'success' && profile.data.membershipState === 'LAPSED'
  // The section on screen, or the renewal notice in its place.
  const shown: Section | 'renew' = lapsed && !OPEN_WHEN_LAPSED.includes(section) ? 'renew' : section
  const myClaims = useResource(RESOURCES.myClaims)
  // Claims lodged or replied to since loading, applied over the loaded list.
  const [claimChanges, setClaimChanges] = useState<Claim[]>([])
  const claims = myClaims.status === 'success' ? mergeById(myClaims.data, claimChanges) : []
  const newResponses = claims.filter(claim => claim.hasNewResponse).length
  const [claimForm, setClaimForm] = useState<ClaimForm>(EMPTY_CLAIM_FORM)
  const [claimSubmitted, setClaimSubmitted] = useState(false)
  const [submittingClaim, setSubmittingClaim] = useState(false)
  const [claimError, setClaimError] = useState('')
  const [latestClaimId, setLatestClaimId] = useState('')

  const selectSection = (next: Section) => {
    setMenuOpen(false)
    if (next === 'profile') return // a sidebar group, not a page
    if (next === 'claims' && section !== 'claims') markClaimsSeen()
    // Responses stay marked "new" while the member is looking at them, and are read once they leave.
    if (section === 'claims' && next !== 'claims') {
      setClaimChanges(prev =>
        claims.filter(claim => claim.hasNewResponse).reduce((changes, claim) => upsertById(changes, { ...claim, hasNewResponse: false }), prev),
      )
    }
    showSection(next)
    setClaimSubmitted(false)
  }

  const { user } = useAuth()

  const replyToMyClaim = async (claim: Claim, reply: ClaimReply) => {
    const updated = await replyToClaim(claim, reply)
    setClaimChanges(prev => upsertById(prev, updated))
  }

  const submitClaim = async () => {
    if (!claimForm.type || submittingClaim) return
    setSubmittingClaim(true)
    setClaimError('')
    try {
      const claim = await createClaim(
        { type: claimForm.type, description: claimForm.description, details: claimForm.details, files: claimForm.files },
        { existingCount: claims.length, today: todayISO },
      )
      setClaimChanges(prev => upsertById(prev, claim))
      setLatestClaimId(claim.id)
      setClaimSubmitted(true)
      setClaimForm(EMPTY_CLAIM_FORM)
    } catch (err) {
      setClaimError(err instanceof ApiError ? err.message : 'Could not submit your claim. Please try again.')
    } finally {
      setSubmittingClaim(false)
    }
  }

  if (user?.mustChangePassword) return <ChoosePassword />

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#ffffff' }}>
      <DashboardHeader
        memberName={businessName}
        onLogout={onLogout}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen(!menuOpen)}
        menuBadge={section === 'claims' ? 0 : newResponses}
      />

      <div className="flex flex-1">
        <DashboardSidebar section={section} onSelect={selectSection} badges={{ claims: section === 'claims' ? 0 : newResponses }} />
        <MemberMobileMenu
          open={menuOpen}
          section={section}
          onSelect={selectSection}
          onClose={() => setMenuOpen(false)}
          badges={{ claims: section === 'claims' ? 0 : newResponses }}
        />

        <main className="flex-1 overflow-y-auto lg:ml-64">
          <div className="max-w-4xl mx-auto px-6 py-8">

            {profile.status === 'success' && <MembershipBanner profile={profile.data} onRenew={() => selectSection('payments')} />}
            {shown === 'renew' && <RenewToOpen onRenew={() => selectSection('payments')} />}

            {shown === 'account' && (
              <ResourceStatus state={profile} onRetry={profile.reload}>
                {data => <AccountSection profile={data} />}
              </ResourceStatus>
            )}
            {shown === 'certificates' && <CertificatesSection onView={setShowCert} />}
            {shown === 'sales-catalogue' && <SalesCatalogueSection />}
            {shown === 'upcoming-auctions' && <UpcomingAuctionsSection />}
            {shown === 'ongoing-auctions' && <OngoingAuctionsSection />}
            {shown === 'cooperative-unions' && <CooperativeUnionsSection />}
            {shown === 'auction-history' && <AuctionHistorySection />}
            {shown === 'quantity-sold' && <QuantitySoldSection />}
            {shown === 'statistics' && <StatisticsSection />}
            {shown === 'marketing-bulletin' && <MarketingBulletinSection />}
            {shown === 'exhibitions' && <ExhibitionsSection />}
            {shown === 'documents' && <DocumentsSection onPreview={setPreviewDoc} />}
            {shown === 'payments' && <PaymentsSection />}
            {shown === 'claims' && (
              <ResourceStatus state={myClaims} onRetry={myClaims.reload}>
                {() => <ClaimsSection claims={claims} onLodgeClaim={() => selectSection('new-claim')} onReply={replyToMyClaim} />}
              </ResourceStatus>
            )}
            {shown === 'new-claim' && (
              <NewClaimSection
                form={claimForm}
                onChange={setClaimForm}
                submitted={claimSubmitted}
                claimId={latestClaimId}
                error={claimError}
                submitting={submittingClaim}
                onSubmit={submitClaim}
                onViewAll={() => selectSection('claims')}
                onLodgeAnother={() => {
                  setClaimSubmitted(false)
                  setClaimForm(EMPTY_CLAIM_FORM)
                }}
              />
            )}
            {shown === 'updates' && <UpdatesSection />}
          </div>
        </main>
      </div>

      {previewDoc && <DocumentPreviewModal file={previewDoc} onClose={() => setPreviewDoc(null)} />}
      {showCert && <CertificateModal type={showCert} companyName={businessName} onClose={() => setShowCert(null)} />}
    </div>
  )
}
