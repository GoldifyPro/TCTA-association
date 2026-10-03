import { useState } from 'react'
import DashboardHeader from './member-dashboard/DashboardHeader'
import DashboardSidebar from './member-dashboard/DashboardSidebar'
import MobileSectionSelector from './member-dashboard/MobileSectionSelector'
import DocumentPreviewModal from './member-dashboard/DocumentPreviewModal'
import CertificateModal from './member-dashboard/CertificateModal'
import { todayISO } from './member-dashboard/constants'
import type { CertificateType, ClaimForm, Section } from './member-dashboard/types'
import type { Claim } from '../api/types'
import { MOCK_CLAIMS } from '../mocks/claims'
import { CURRENT_MEMBER_ID, MOCK_TRADERS } from '../mocks/traders'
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

const currentMember = MOCK_TRADERS.find(t => t.memberId === CURRENT_MEMBER_ID)!
const INITIAL_CLAIMS = MOCK_CLAIMS.filter(c => c.memberId === CURRENT_MEMBER_ID)

export default function Dashboard({ onLogout }: { onLogout?: () => void }) {
  const [section, setSection] = useState<Section>('ongoing-auctions')
  const [showCert, setShowCert] = useState<CertificateType>(null)
  const [previewDoc, setPreviewDoc] = useState<string | null>(null)
  const [claims, setClaims] = useState<Claim[]>(INITIAL_CLAIMS)
  const [claimForm, setClaimForm] = useState<ClaimForm>(EMPTY_CLAIM_FORM)
  const [claimSubmitted, setClaimSubmitted] = useState(false)
  const [latestClaimId, setLatestClaimId] = useState('')

  const selectSection = (next: Section) => {
    setSection(next)
    setClaimSubmitted(false)
  }

  const submitClaim = () => {
    const id = `TCTA-CLM-2026-${String(claims.length + 1).padStart(5, '0')}`
    setClaims([
      ...claims,
      {
        id,
        memberId: currentMember.memberId,
        memberName: currentMember.businessName,
        product: '',
        type: claimForm.type || 'OTHER',
        status: 'SUBMITTED',
        description: claimForm.description,
        details: claimForm.details,
        submittedAt: todayISO,
      },
    ])
    setLatestClaimId(id)
    setClaimSubmitted(true)
    setClaimForm(EMPTY_CLAIM_FORM)
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#ffffff' }}>
      <DashboardHeader onLogout={onLogout} />

      <div className="flex flex-1">
        <DashboardSidebar section={section} onSelect={selectSection} />

        <main className="flex-1 overflow-y-auto hidden lg:block ml-64">
          <div className="max-w-4xl mx-auto px-6 py-8">
            <MobileSectionSelector section={section} onSelect={setSection} />

            {section === 'account' && <AccountSection />}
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
            {section === 'claims' && <ClaimsSection claims={claims} onLodgeClaim={() => selectSection('new-claim')} />}
            {section === 'new-claim' && (
              <NewClaimSection
                form={claimForm}
                onChange={setClaimForm}
                submitted={claimSubmitted}
                claimId={latestClaimId}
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
      {showCert && <CertificateModal type={showCert} onClose={() => setShowCert(null)} />}
    </div>
  )
}
