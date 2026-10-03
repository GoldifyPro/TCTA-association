import { useState } from 'react'
import DashboardHeader from './member-dashboard/DashboardHeader'
import DashboardSidebar from './member-dashboard/DashboardSidebar'
import MobileSectionSelector from './member-dashboard/MobileSectionSelector'
import DocumentPreviewModal from './member-dashboard/DocumentPreviewModal'
import CertificateModal from './member-dashboard/CertificateModal'
import { todayISO } from './member-dashboard/constants'
import type { CertificateType, ClaimForm, Section } from './member-dashboard/types'
import type { Claim } from '../api/types'
import { ApiError } from '../api/client'
import { createClaim } from '../api/claims'
import { RESOURCES } from '../api/resources'
import { useResource } from '../api/useResource'
import { ResourceStatus } from '../components/Loaded'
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

const EMPTY_CLAIM_FORM: ClaimForm = { type: '', description: '', details: '' }

export default function Dashboard({ onLogout }: { onLogout?: () => void }) {
  const [section, setSection] = useState<Section>('ongoing-auctions')
  const [showCert, setShowCert] = useState<CertificateType>(null)
  const [previewDoc, setPreviewDoc] = useState<string | null>(null)
  const profile = useResource(RESOURCES.myProfile)
  const businessName = profile.status === 'success' ? profile.data.businessName : ''
  const myClaims = useResource(RESOURCES.myClaims)
  const [newClaims, setNewClaims] = useState<Claim[]>([])
  const [claimForm, setClaimForm] = useState<ClaimForm>(EMPTY_CLAIM_FORM)
  const [claimSubmitted, setClaimSubmitted] = useState(false)
  const [submittingClaim, setSubmittingClaim] = useState(false)
  const [claimError, setClaimError] = useState('')
  const [latestClaimId, setLatestClaimId] = useState('')

  const selectSection = (next: Section) => {
    setSection(next)
    setClaimSubmitted(false)
  }

  const submitClaim = async () => {
    if (!claimForm.type || submittingClaim) return
    const loadedCount = myClaims.status === 'success' ? myClaims.data.length : 0
    setSubmittingClaim(true)
    setClaimError('')
    try {
      const claim = await createClaim(
        { type: claimForm.type, description: claimForm.description, details: claimForm.details },
        { existingCount: loadedCount + newClaims.length, today: todayISO },
      )
      setNewClaims(prev => [...prev, claim])
      setLatestClaimId(claim.id)
      setClaimSubmitted(true)
      setClaimForm(EMPTY_CLAIM_FORM)
    } catch (err) {
      setClaimError(err instanceof ApiError ? err.message : 'Could not submit your claim. Please try again.')
    } finally {
      setSubmittingClaim(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#ffffff' }}>
      <DashboardHeader memberName={businessName} onLogout={onLogout} />

      <div className="flex flex-1">
        <DashboardSidebar section={section} onSelect={selectSection} />

        <main className="flex-1 overflow-y-auto lg:ml-64">
          <div className="max-w-4xl mx-auto px-6 py-8">
            <MobileSectionSelector section={section} onSelect={selectSection} />

            {section === 'account' && (
              <ResourceStatus state={profile} onRetry={profile.reload}>
                {data => <AccountSection profile={data} />}
              </ResourceStatus>
            )}
            {section === 'certificates' && <CertificatesSection onView={setShowCert} />}
            {section === 'sales-catalogue' && <SalesCatalogueSection />}
            {section === 'upcoming-auctions' && <UpcomingAuctionsSection />}
            {section === 'ongoing-auctions' && <OngoingAuctionsSection />}
            {section === 'cooperative-unions' && <CooperativeUnionsSection />}
            {section === 'auction-history' && <AuctionHistorySection />}
            {section === 'quantity-sold' && <QuantitySoldSection />}
            {section === 'statistics' && <StatisticsSection />}
            {section === 'marketing-bulletin' && <MarketingBulletinSection />}
            {section === 'exhibitions' && <ExhibitionsSection />}
            {section === 'documents' && <DocumentsSection onPreview={setPreviewDoc} />}
            {section === 'payments' && <PaymentsSection />}
            {section === 'claims' && (
              <ResourceStatus state={myClaims} onRetry={myClaims.reload}>
                {loaded => <ClaimsSection claims={[...loaded, ...newClaims]} onLodgeClaim={() => selectSection('new-claim')} />}
              </ResourceStatus>
            )}
            {section === 'new-claim' && (
              <NewClaimSection
                form={claimForm}
                onChange={setClaimForm}
                submitted={claimSubmitted}
                claimId={latestClaimId}
                error={claimError}
                onSubmit={submitClaim}
                onViewAll={() => setSection('claims')}
                onLodgeAnother={() => {
                  setClaimSubmitted(false)
                  setClaimForm(EMPTY_CLAIM_FORM)
                }}
              />
            )}
            {section === 'updates' && <UpdatesSection />}
          </div>
        </main>
      </div>

      {previewDoc && <DocumentPreviewModal file={previewDoc} onClose={() => setPreviewDoc(null)} />}
      {showCert && <CertificateModal type={showCert} companyName={businessName} onClose={() => setShowCert(null)} />}
    </div>
  )
}
