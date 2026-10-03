import { useState } from 'react'
import { useNav, useAppCtx } from '../App'
import { MembershipCertificate, ClearanceCertificate } from './MembershipActive'
import { FaUser, FaBook, FaGavel, FaBuilding, FaBox, FaChartLine, FaNewspaper, FaCamera, FaFileAlt } from 'react-icons/fa'

type Section = 'account' | 'certificates' | 'profile' | 'sales-catalogue' | 'upcoming-auctions' | 'ongoing-auctions' | 'auction-history' | 'cooperative-unions' | 'quantity-sold' | 'statistics' | 'marketing-bulletin' | 'exhibitions' | 'documents' | 'payments' | 'claims' | 'updates' | 'new-claim'

const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

const navItems: { key: Section; label: string; icon: React.ReactNode }[] = [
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

const claimTypes = [
  'Quality Issue', 'Quantity Shortage', 'Fraud', 'Warehouse Operator Issue', 'Post-Purchase Issue', 'Other',
]

interface Claim {
  id: string
  type: string
  submitted: string
  status: 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved'
  description: string
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    'Submitted': { bg: '#FAF0D4', color: '#7A5C10' },
    'Under Review': { bg: '#dbeafe', color: '#1d4ed8' },
    'In Progress': { bg: '#fef9c3', color: '#7A5C10' },
    'Resolved': { bg: '#C9E5D4', color: '#1B3D2B' },
    'ACTIVE': { bg: '#C9E5D4', color: '#1B3D2B' },
    'Uploaded': { bg: '#C9E5D4', color: '#1B3D2B' },
    'Paid': { bg: '#C9E5D4', color: '#1B3D2B' },
    'Pending': { bg: '#FAF0D4', color: '#7A5C10' },
  }
  const s = map[status] || { bg: '#F4F4F4', color: '#3D3830' }
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ backgroundColor: s.bg, color: s.color }}
    >
      {status}
    </span>
  )
}

export default function Dashboard({ onLogout }: { onLogout?: () => void }) {
  const navigate = useNav()
  const { certificateState } = useAppCtx()
  const [section, setSection] = useState<Section>('ongoing-auctions')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showCert, setShowCert] = useState<'membership' | 'clearance' | null>(null)
  const [previewCert, setPreviewCert] = useState<string | null>(null)
  const [previewDoc, setPreviewDoc] = useState<string | null>(null)
  const [profileExpanded, setProfileExpanded] = useState(false)
  const [auctionExpanded, setAuctionExpanded] = useState(false)
  const [claims, setClaims] = useState<Claim[]>([
    {
      id: 'TCTA-CLM-2026-00001',
      type: 'Quality Issue',
      submitted: '20 September 2026',
      status: 'Under Review',
      description: 'Quality of cashew received did not match expected grading standards.',
    },
  ])
  const [claimForm, setClaimForm] = useState({ type: '', description: '', details: '' })
  const [claimSubmitted, setClaimSubmitted] = useState(false)
  const [latestClaimId, setLatestClaimId] = useState('')

  const submitClaim = () => {
    const id = `TCTA-CLM-2026-${String(claims.length + 1).padStart(5, '0')}`
    const newClaim: Claim = {
      id,
      type: claimForm.type || 'General',
      submitted: today,
      status: 'Submitted',
      description: claimForm.description,
    }
    setClaims([...claims, newClaim])
    setLatestClaimId(id)
    setClaimSubmitted(true)
    setClaimForm({ type: '', description: '', details: '' })
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#ffffff' }}>
      {/* Dashboard Topbar */}
      <header
        className="bg-white h-16 flex items-center px-6 justify-between shrink-0"
        style={{ borderBottom: '1px solid #E0D8CE', position: 'sticky', top: 0, zIndex: 40 }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-2"
          >
            <div
              className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}
            >
              TC
            </div>
            <span className="text-sm font-semibold hidden sm:block" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              TCTA Limited
            </span>
          </button>
          <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
            Member Portal
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ backgroundColor: '#1B3D2B' }}
          >
            CC
          </div>
          <button
            onClick={onLogout}
            className="text-xs px-3 py-1.5 rounded"
            style={{ color: '#3D3830', border: '1px solid #E0D8CE' }}
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside
          className="w-64 bg-white shrink-0 hidden lg:block fixed left-0"
          style={{ borderRight: '1px solid #E0D8CE', top: 64, height: 'calc(100vh - 64px)', overflowY: 'auto', bottom: 0 }}
        >
          <div className="p-6">

            {/* Nav */}
            <nav className="space-y-1">
              {navItems.map(item => (
                <div key={item.key}>
                  <button
                    onClick={() => {
                      if (item.key === 'profile') {
                        setProfileExpanded(!profileExpanded)
                      } else if (item.label === 'Auctions') {
                        setAuctionExpanded(!auctionExpanded)
                      } else {
                        setSection(item.key)
                        setClaimSubmitted(false)
                      }
                    }}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm transition-colors text-left"
                    style={{
                      backgroundColor: (section === item.key || (item.key === 'profile' && profileExpanded) || (item.label === 'Auctions' && auctionExpanded)) ? '#EBF4EE' : 'transparent',
                      color: (section === item.key || (item.key === 'profile' && profileExpanded) || (item.label === 'Auctions' && auctionExpanded)) ? '#1B3D2B' : '#3D3830',
                      fontWeight: (section === item.key || (item.key === 'profile' && profileExpanded) || (item.label === 'Auctions' && auctionExpanded)) ? 600 : 400,
                    }}
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.label}
                    {(item.key === 'profile' || item.label === 'Auctions') && (
                      <span className="ml-auto text-xs">
                        {(item.key === 'profile' ? profileExpanded : auctionExpanded) ? '▼' : '▶'}
                      </span>
                    )}
                  </button>

                  {/* Auction Submenu */}
                  {item.label === 'Auctions' && auctionExpanded && (
                    <div className="pl-6 space-y-1 mt-1">
                      <button
                        onClick={() => { setSection('ongoing-auctions'); setClaimSubmitted(false) }}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                        style={{
                          backgroundColor: section === 'ongoing-auctions' ? '#EBF4EE' : 'transparent',
                          color: section === 'ongoing-auctions' ? '#1B3D2B' : '#3D3830',
                          fontWeight: section === 'ongoing-auctions' ? 600 : 400,
                        }}
                      >
                        Ongoing Auctions
                      </button>
                      <button
                        onClick={() => { setSection('upcoming-auctions'); setClaimSubmitted(false) }}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                        style={{
                          backgroundColor: section === 'upcoming-auctions' ? '#EBF4EE' : 'transparent',
                          color: section === 'upcoming-auctions' ? '#1B3D2B' : '#3D3830',
                          fontWeight: section === 'upcoming-auctions' ? 600 : 400,
                        }}
                      >
                        Upcoming Auctions
                      </button>
                      <button
                        onClick={() => { setSection('auction-history'); setClaimSubmitted(false) }}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                        style={{
                          backgroundColor: section === 'auction-history' ? '#EBF4EE' : 'transparent',
                          color: section === 'auction-history' ? '#1B3D2B' : '#3D3830',
                          fontWeight: section === 'auction-history' ? 600 : 400,
                        }}
                      >
                        Auction History
                      </button>
                    </div>
                  )}

                  {/* Profile Submenu */}
                  {item.key === 'profile' && profileExpanded && (
                    <div className="pl-6 space-y-1 mt-1">
                      <button
                        onClick={() => { setSection('account'); setClaimSubmitted(false) }}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                        style={{
                          backgroundColor: section === 'account' ? '#EBF4EE' : 'transparent',
                          color: section === 'account' ? '#1B3D2B' : '#3D3830',
                          fontWeight: section === 'account' ? 600 : 400,
                        }}
                      >
                        Account
                      </button>
                      <button
                        onClick={() => { setSection('certificates'); setClaimSubmitted(false) }}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                        style={{
                          backgroundColor: section === 'certificates' ? '#EBF4EE' : 'transparent',
                          color: section === 'certificates' ? '#1B3D2B' : '#3D3830',
                          fontWeight: section === 'certificates' ? 600 : 400,
                        }}
                      >
                        Certificates
                      </button>
                      <button
                        onClick={() => { setSection('documents'); setClaimSubmitted(false) }}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                        style={{
                          backgroundColor: section === 'documents' ? '#EBF4EE' : 'transparent',
                          color: section === 'documents' ? '#1B3D2B' : '#3D3830',
                          fontWeight: section === 'documents' ? 600 : 400,
                        }}
                      >
                        Documents
                      </button>
                      <button
                        onClick={() => { setSection('payments'); setClaimSubmitted(false) }}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                        style={{
                          backgroundColor: section === 'payments' ? '#EBF4EE' : 'transparent',
                          color: section === 'payments' ? '#1B3D2B' : '#3D3830',
                          fontWeight: section === 'payments' ? 600 : 400,
                        }}
                      >
                        Payments
                      </button>
                      <button
                        onClick={() => { setSection('updates'); setClaimSubmitted(false) }}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
                        style={{
                          backgroundColor: section === 'updates' ? '#EBF4EE' : 'transparent',
                          color: section === 'updates' ? '#1B3D2B' : '#3D3830',
                          fontWeight: section === 'updates' ? 600 : 400,
                        }}
                      >
                        Updates
                      </button>
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-4 mt-4" style={{ borderTop: '1px solid #E0D8CE' }}>
                <button
                  onClick={() => { setSection('new-claim'); setClaimSubmitted(false) }}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm font-semibold text-white"
                  style={{ backgroundColor: '#C49228' }}
                >
                  <span>+</span>
                  Lodge a Claim
                </button>
              </div>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto hidden lg:block ml-64">
          <div className="max-w-4xl mx-auto px-6 py-8">
            {/* Mobile: Section selector */}
            <div className="lg:hidden mb-6 flex flex-wrap gap-2">
              {navItems.map(item => (
                <button
                  key={item.key}
                  onClick={() => setSection(item.key)}
                  className="px-3 py-2 rounded text-xs font-medium"
                  style={{
                    backgroundColor: section === item.key ? '#1B3D2B' : 'white',
                    color: section === item.key ? 'white' : '#3D3830',
                    border: '1px solid #E0D8CE',
                  }}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => setSection('new-claim')}
                className="px-3 py-2 rounded text-xs font-medium text-white"
                style={{ backgroundColor: '#C49228' }}
              >
                + Lodge Claim
              </button>
            </div>

            {/* ── ACCOUNT ── */}
            {section === 'account' && (
              <div>
                <h1
                  className="text-2xl font-bold mb-6"
                  style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}
                >
                  Account
                </h1>

                {/* Profile Header */}
                <div
                  className="rounded-lg p-8 mb-6 text-white"
                  style={{ backgroundColor: '#1B3D2B' }}
                >
                  <div className="flex items-center gap-6 mb-8">
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-3xl"
                      style={{ backgroundColor: '#C49228' }}
                    >
                      CC
                    </div>
                    <div>
                      <h2 className="text-xl font-bold mb-1">Coastal Cashew Traders Ltd</h2>
                      <p style={{ color: '#80B295' }}>Active Member • 2026 Season</p>
                    </div>
                  </div>
                </div>

                {/* Profile Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Membership Info */}
                  <div className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
                    <h3 className="text-sm font-bold mb-4" style={{ color: '#1B3D2B' }}>Membership Information</h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Status</p>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                          ACTIVE
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Member ID</p>
                        <p className="text-sm" style={{ color: '#1A1714' }}>TCTA-MEM-2026-00025</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Season</p>
                        <p className="text-sm" style={{ color: '#1A1714' }}>2026 Season</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Valid Until</p>
                        <p className="text-sm" style={{ color: '#1A1714' }}>31 December 2026</p>
                      </div>
                    </div>
                  </div>

                  {/* Organization Info */}
                  <div className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
                    <h3 className="text-sm font-bold mb-4" style={{ color: '#1B3D2B' }}>Organization Details</h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Business Name</p>
                        <p className="text-sm" style={{ color: '#1A1714' }}>Coastal Cashew Traders Ltd</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Location</p>
                        <p className="text-sm" style={{ color: '#1A1714' }}>Mtwara, Tanzania</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>Join Date</p>
                        <p className="text-sm" style={{ color: '#1A1714' }}>January 2026</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── CERTIFICATES ── */}
            {section === 'certificates' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Certificates</h1>

                <div className="space-y-4">
                  {/* Membership Certificate */}
                  {certificateState.membershipCertIssued && (
                    <div className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                          <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>Membership Certificate 2026</h3>
                          <p className="text-xs mb-2" style={{ color: '#746C64' }}>Issued upon registration fee payment</p>
                          <p className="text-xs" style={{ color: '#746C64' }}>Status: Active</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setShowCert('membership')}
                            className="px-4 py-2 rounded text-xs font-semibold text-white transition-all"
                            style={{ backgroundColor: '#746C64' }}
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#5A4F47')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#746C64')}
                          >
                            View
                          </button>
                          <button
                            className="px-4 py-2 rounded text-xs font-semibold text-white transition-all"
                            style={{ backgroundColor: '#1B3D2B' }}
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                          >
                            Download PDF
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Certificate of Clearance */}
                  {certificateState.clearanceCertIssued && (
                    <div className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                          <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>Certificate of Clearance 2026</h3>
                          <p className="text-xs mb-2" style={{ color: '#746C64' }}>Issued upon annual membership fee payment</p>
                          <p className="text-xs" style={{ color: '#746C64' }}>Status: Active</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setShowCert('clearance')}
                            className="px-4 py-2 rounded text-xs font-semibold text-white transition-all"
                            style={{ backgroundColor: '#746C64' }}
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#5A4F47')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#746C64')}
                          >
                            View
                          </button>
                          <button
                            className="px-4 py-2 rounded text-xs font-semibold text-white transition-all"
                            style={{ backgroundColor: '#1B3D2B' }}
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                          >
                            Download PDF
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {!certificateState.membershipCertIssued && !certificateState.clearanceCertIssued && (
                    <div className="rounded-lg p-6 text-center" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
                      <p style={{ color: '#746C64' }}>No certificates available yet. Complete your membership payments to generate certificates.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── SALES CATALOGUE ── */}
            {section === 'sales-catalogue' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Sales Catalogue</h1>

                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Product Name</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Category</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Grade</th>
                        <th className="px-6 py-3 text-right text-sm font-semibold">Price (TZS)</th>
                        <th className="px-6 py-3 text-right text-sm font-semibold">Available Qty</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Raw Cashew Kernels', category: 'Raw Materials', grade: 'W320', price: '8,500', qty: '2,450 MT', status: 'Available' },
                        { name: 'Roasted & Salted Kernels', category: 'Processed', grade: 'W240', price: '12,000', qty: '1,200 MT', status: 'Available' },
                        { name: 'Cashew Butter', category: 'Processed', grade: 'Premium', price: '18,000', qty: '450 MT', status: 'Available' },
                        { name: 'Whole Cashew Kernels', category: 'Premium', grade: 'W180', price: '15,500', qty: '850 MT', status: 'Available' },
                        { name: 'Cashew Pieces', category: 'By-products', grade: 'Standard', price: '4,200', qty: '3,100 MT', status: 'Available' },
                        { name: 'Broken Cashew Kernels', category: 'By-products', grade: 'Grade B', price: '3,800', qty: '2,800 MT', status: 'Available' },
                      ].map((item, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.name}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.category}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.grade}</td>
                          <td className="px-6 py-4 text-sm text-right font-medium" style={{ color: '#1A1714' }}>{item.price}</td>
                          <td className="px-6 py-4 text-sm text-right" style={{ color: '#746C64' }}>{item.qty}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── UPCOMING AUCTIONS ── */}
            {section === 'upcoming-auctions' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Upcoming Auctions</h1>

                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Association</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Day</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { association: 'Mtwara Cashew Traders Association', day: 'Monday', date: '28 September 2026' },
                        { association: 'Coastal Cashew Exporters', day: 'Wednesday', date: '30 September 2026' },
                        { association: 'Southern Region Producers Union', day: 'Sunday', date: '5 October 2026' },
                        { association: 'Tanzanian Cashew Cooperative', day: 'Sunday', date: '12 October 2026' },
                        { association: 'Lindi District Traders Group', day: 'Saturday', date: '18 October 2026' },
                      ].map((item, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.association}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.day}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── ONGOING AUCTIONS ── */}
            {section === 'ongoing-auctions' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Ongoing Auctions</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { id: 'AUC-2026-001', product: 'Raw Cashew Kernels (W320)', qty: '500 MT', current: '8,200 TZS/kg', bids: '14', time: '2h 45m', img: '1573555657105-47a0bb37c3ea' },
                    { id: 'AUC-2026-002', product: 'Roasted Cashews Premium', qty: '200 MT', current: '11,800 TZS/kg', bids: '8', time: '5h 30m', img: '1741635914985-256817ecba26' },
                  ].map((auction, i) => (
                    <div key={i} className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white' }}>
                      <div className="h-40 bg-cover bg-center" style={{ backgroundImage: `url(https://images.unsplash.com/photo-${auction.img}?w=600&h=300&fit=crop&auto=format)` }} />
                      <div className="p-5">
                        <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>Auction ID: {auction.id}</p>
                        <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{auction.product}</h3>
                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-xs">
                            <span style={{ color: '#746C64' }}>Quantity:</span>
                            <span style={{ color: '#1A1714' }}>{auction.qty}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span style={{ color: '#746C64' }}>Current Bid:</span>
                            <span className="font-bold" style={{ color: '#1B3D2B' }}>{auction.current}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span style={{ color: '#746C64' }}>Bids:</span>
                            <span style={{ color: '#1A1714' }}>{auction.bids}</span>
                          </div>
                          <div className="flex justify-between text-xs pt-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                            <span style={{ color: '#C49228', fontWeight: 'bold' }}>Time Left:</span>
                            <span className="font-bold" style={{ color: '#1B3D2B' }}>{auction.time}</span>
                          </div>
                        </div>
                        <button className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                          Place Bid
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── COOPERATIVE UNIONS ── */}
            {section === 'cooperative-unions' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Cooperative Unions</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { name: 'TANECU', location: 'Tandaimba, Newala', members: '450' },
                    { name: 'LINDI MWAMBAO', location: 'Lindi Lulu and Kilwa', members: '380' },
                    { name: 'CORECU', location: 'Pwani', members: '520' },
                    { name: 'TAMCU', location: 'Tunduru', members: '310' },
                    { name: 'TARECU', location: 'Tanga', members: '420' },
                    { name: 'MAMCU', location: 'Mtwara Masasu', members: '560' },
                    { name: 'RUNALI', location: 'Rwangwa, Nachingwea, Liwale', members: '480' },
                    { name: 'SIFACU', location: 'Singida', members: '350' },
                    { name: 'MOFACU', location: 'Morogoro', members: '390' },
                    { name: 'KYECU', location: 'Mbeya', members: '410' },
                  ].map((union, i) => (
                    <div key={i} className="rounded-lg p-6" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white', textAlign: 'center' }}>
                      <div
                        className="w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto text-2xl font-bold text-white"
                        style={{ backgroundColor: '#C49228' }}
                      >
                        {union.name.charAt(0)}
                      </div>
                      <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                        {union.name} LMT
                      </h3>
                      <div className="space-y-2 mb-4">
                        <div>
                          <p className="text-xs" style={{ color: '#746C64' }}>Location</p>
                          <p className="text-xs font-semibold" style={{ color: '#1A1714' }}>{union.location}</p>
                        </div>
                        <div>
                          <p className="text-xs" style={{ color: '#746C64' }}>Members</p>
                          <p className="text-xs font-semibold" style={{ color: '#1B3D2B' }}>{union.members}</p>
                        </div>
                      </div>
                      <button className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

{/* ── AUCTION HISTORY ── */}
            {section === 'auction-history' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Auction History</h1>

                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Auction ID</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Association</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Quantity</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Final Price</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { id: 'AUC-2026-PLT-001', association: 'Mtwara Cashew Traders Association', qty: '400 MT', result: 'Sold', finalPrice: '8,150 TZS/kg', date: '15 Sep 2026' },
                        { id: 'AUC-2026-PLT-002', association: 'Coastal Cashew Exporters', qty: '250 MT', result: 'Sold', finalPrice: '11,900 TZS/kg', date: '10 Sep 2026' },
                        { id: 'AUC-2026-PLT-003', association: 'Southern Region Producers Union', qty: '600 MT', result: 'Sold', finalPrice: '4,300 TZS/kg', date: '05 Sep 2026' },
                      ].map((auction, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                          <td className="px-6 py-4 text-sm" style={{ color: '#C49228', fontWeight: 'bold' }}>{auction.id}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{auction.association}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{auction.qty}</td>
                          <td className="px-6 py-4 text-sm font-medium" style={{ color: '#1B3D2B' }}>{auction.finalPrice}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                              {auction.result}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{auction.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── QUANTITY SOLD ── */}
            {section === 'quantity-sold' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Quantity Sold</h1>

                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Association</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Volume (MT)</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Price (TZS/kg)</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Qty Sold (MT)</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Total Value (TZS)</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Remaining (MT)</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Day</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { association: 'TANECU LMT', volume: '450', price: '8,500', sold: '320', totalValue: '2,720,000', remaining: '130', day: '15 Sep 2026' },
                        { association: 'LINDI MWAMBAO LMT', volume: '380', price: '8,200', sold: '280', totalValue: '2,296,000', remaining: '100', day: '18 Sep 2026' },
                        { association: 'CORECU LMT', volume: '520', price: '8,800', sold: '380', totalValue: '3,344,000', remaining: '140', day: '20 Sep 2026' },
                        { association: 'TAMCU LMT', volume: '310', price: '8,100', sold: '210', totalValue: '1,701,000', remaining: '100', day: '12 Sep 2026' },
                        { association: 'TARECU LMT', volume: '420', price: '8,600', sold: '290', totalValue: '2,494,000', remaining: '130', day: '17 Sep 2026' },
                        { association: 'MAMCU LMT', volume: '560', price: '8,700', sold: '420', totalValue: '3,654,000', remaining: '140', day: '22 Sep 2026' },
                        { association: 'RUNALI LMT', volume: '480', price: '8,400', sold: '350', totalValue: '2,940,000', remaining: '130', day: '19 Sep 2026' },
                        { association: 'SIFACU LMT', volume: '350', price: '8,300', sold: '240', totalValue: '1,992,000', remaining: '110', day: '14 Sep 2026' },
                        { association: 'MOFACU LMT', volume: '390', price: '8,600', sold: '270', totalValue: '2,322,000', remaining: '120', day: '16 Sep 2026' },
                        { association: 'KYECU LMT', volume: '410', price: '8,200', sold: '300', totalValue: '2,460,000', remaining: '110', day: '21 Sep 2026' },
                      ].map((item, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                          <td className="px-6 py-4 text-sm font-semibold" style={{ color: '#1B3D2B' }}>{item.association}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.volume}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.price}</td>
                          <td className="px-6 py-4 text-sm font-medium" style={{ color: '#1B3D2B' }}>{item.sold}</td>
                          <td className="px-6 py-4 text-sm font-medium" style={{ color: '#C49228' }}>{item.totalValue}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.remaining}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.day}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── STATISTICS ── */}
            {section === 'statistics' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Statistics</h1>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                  {[
                    { label: 'Total Sold (MT)', value: '5,500', trend: '+12%', color: '#C9E5D4' },
                    { label: 'Total Value (TZS)', value: '52.97M', trend: '+18%', color: '#dbeafe' },
                    { label: 'Avg Price/kg', value: '9,630', trend: '+5%', color: '#FEE2E2' },
                    { label: 'Transactions', value: '24', trend: '+8%', color: '#FEF3C7' },
                    { label: 'Top Association', value: 'MAMCU LTD', trend: '420 MT', color: '#C9E5D4' },
                    { label: 'Sales Trend', value: '+12%', trend: 'Upward', color: '#D1F4E8' },
                    { label: 'Price Range', value: '8,100-8,800', trend: 'TZS/kg', color: '#FCE7D9' },
                    { label: 'Avg Qty/Transaction', value: '229 MT', trend: '+3%', color: '#E8D7F1' },
                    { label: 'Best Selling Day', value: '22 Sep 2026', trend: '420 MT', color: '#D0E8F2' },
                  ].map((metric, i) => (
                    <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E5E0D8' }}>
                      <p className="text-xs mb-2" style={{ color: '#746C64' }}>{metric.label}</p>
                      <div className="flex items-end justify-between">
                        <p className="font-bold text-sm" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{metric.value}</p>
                        <span className="text-xs font-semibold px-2 py-1 rounded" style={{ backgroundColor: metric.color, color: '#1B3D2B' }}>
                          {metric.trend}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 gap-8 mb-8">
                  {/* Pie Chart - Market Share by Association */}
                  <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
                    <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>Market Share by Association</h3>
                    <div className="flex items-center justify-center mb-6">
                      <svg width="180" height="180" viewBox="0 0 180 180">
                        <circle cx="90" cy="90" r="70" fill="none" stroke="#1B3D2B" strokeWidth="14" strokeDasharray="125.6 439.8" strokeDashoffset="0" />
                        <circle cx="90" cy="90" r="70" fill="none" stroke="#C49228" strokeWidth="14" strokeDasharray="94.2 439.8" strokeDashoffset="-125.6" />
                        <circle cx="90" cy="90" r="70" fill="none" stroke="#746C64" strokeWidth="14" strokeDasharray="78.4 439.8" strokeDashoffset="-219.8" />
                        <circle cx="90" cy="90" r="70" fill="none" stroke="#A09890" strokeWidth="14" strokeDasharray="65.9 439.8" strokeDashoffset="-298.2" />
                        <circle cx="90" cy="90" r="70" fill="none" stroke="#E5D0C0" strokeWidth="14" strokeDasharray="75.6 439.8" strokeDashoffset="-364.1" />
                      </svg>
                    </div>
                    <div className="space-y-2">
                      {[
                        { label: 'MAMCU LTD', percent: 16, color: '#1B3D2B' },
                        { label: 'TANECU', percent: 12, color: '#C49228' },
                        { label: 'RUNALI LTD', percent: 10, color: '#746C64' },
                        { label: 'CORECU', percent: 9, color: '#A09890' },
                        { label: 'Others', percent: 53, color: '#E5D0C0' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span style={{ color: '#1A1714' }}>{item.label}</span>
                          <span className="ml-auto font-bold" style={{ color: item.color }}>{item.percent}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Line Chart - Monthly Trend */}
                <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
                  <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>Monthly Sales Trend (2026)</h3>
                  <div style={{ width: '100%', height: '300px', position: 'relative' }}>
                    <svg width="100%" height="100%" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet">
                      {/* Grid lines */}
                      {[0, 1, 2, 3, 4].map(i => (
                        <line key={`h-${i}`} x1="60" y1={50 + i * 50} x2="580" y2={50 + i * 50} stroke="#E5E0D8" strokeWidth="1" />
                      ))}
                      {[0, 1, 2, 3, 4].map(i => (
                        <line key={`v-${i}`} x1={60 + i * 130} y1="50" x2={60 + i * 130} y2="250" stroke="#E5E0D8" strokeWidth="1" />
                      ))}

                      {/* Data line */}
                      <polyline
                        points="90,130 220,165 350,85 480,130 580,180"
                        fill="none"
                        stroke="#1B3D2B"
                        strokeWidth="3"
                      />

                      {/* Data points */}
                      {[
                        { x: 90, y: 130, label: 'May', value: '800' },
                        { x: 220, y: 165, label: 'Jun', value: '1,100' },
                        { x: 350, y: 85, label: 'Jul', value: '1,450' },
                        { x: 480, y: 130, label: 'Aug', value: '950' },
                        { x: 580, y: 180, label: 'Sep', value: '1,200' },
                      ].map((point, i) => (
                        <g key={i}>
                          <circle cx={point.x} cy={point.y} r="5" fill="#1B3D2B" />
                          <text x={point.x} y={point.y - 15} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1B3D2B">{point.value}</text>
                          <text x={point.x} y="280" textAnchor="middle" fontSize="11" fill="#746C64">{point.label}</text>
                        </g>
                      ))}

                      {/* Y-axis labels */}
                      {['0', '400', '800', '1,200', '1,600'].map((label, i) => (
                        <text key={`y-${i}`} x="40" y={245 - i * 50} textAnchor="end" fontSize="11" fill="#746C64">{label}</text>
                      ))}
                    </svg>
                  </div>
                  <p className="text-xs text-center mt-4" style={{ color: '#746C64' }}>Sales Volume in MT</p>
                </div>
              </div>
            )}

            {/* ── MARKETING BULLETIN ── */}
            {section === 'marketing-bulletin' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Marketing Bulletin</h1>
                <div className="space-y-5">
                  {[
                    { id: 'MB-2026-09', title: 'September Market Update: Cashew Prices Stabilize', date: '25 Sep 2026', category: 'Market Update', content: 'Global cashew kernel prices have stabilized around the 9,500-10,000 TZS/kg range. Demand from Asian markets remains strong with increased orders from Vietnam and India for processing. Local exports are expected to increase by 15% in Q4.', status: 'Published' },
                    { id: 'MB-2026-08', title: 'New Export Regulations: Documentation Requirements', date: '18 Sep 2026', category: 'Regulatory', content: 'The Tanzania Bureau of Standards has updated export documentation requirements effective October 1, 2026. All cashew shipments must now include QR-coded certificates and digital traceability records. Members are advised to prepare their documentation systems accordingly.', status: 'Published' },
                    { id: 'MB-2026-07', title: 'Member Opportunity: Bulk Purchase Agreement Available', date: '10 Sep 2026', category: 'Opportunity', content: 'A major European distributor is seeking bulk cashew kernels for the 2026-2027 season. Interested members can register through the TCTA portal. Minimum order: 100 MT. Price negotiations scheduled for October 15-17, 2026 in Dar es Salaam.', status: 'Published' },
                    { id: 'MB-2026-06', title: 'Quality Standards Reminder: Grade W320 Specifications', date: '05 Sep 2026', category: 'Standards', content: 'Reminder: Grade W320 cashew kernels must have moisture content below 5% and foreign matter not exceeding 2%. Recent quality checks revealed some batches failing these standards. Please review your processing procedures to ensure compliance and avoid shipment rejections.', status: 'Published' },
                    { id: 'MB-2026-05', title: 'Training Alert: Post-Harvest Management Workshop', date: '28 Aug 2026', category: 'Training', content: 'Free post-harvest management training for TCTA members scheduled for September 3-5, 2026 at the TCTA Training Centre in Mtwara. Learn best practices for cashew storage, quality control, and moisture management. Lunch provided. Register at the One-Stop Centre.', status: 'Published' },
                    { id: 'MB-2026-04', title: 'Currency Update: Tanzanian Shilling Trends and Impact', date: '20 Aug 2026', category: 'Market Update', content: 'The TZS has strengthened against major currencies, improving export margins for cashew traders. Current rates: 1 USD = 2,610 TZS. This trend is expected to continue through Q4 2026. Lock in favorable exchange rates with your banks now.', status: 'Published' },
                  ].map((bulletin, i) => (
                    <div key={i} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#F4F4F4', color: '#746C64' }}>
                              {bulletin.category}
                            </span>
                            <span className="text-xs" style={{ color: '#A09890' }}>{bulletin.date}</span>
                          </div>
                          <h3 className="text-base font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                            {bulletin.title}
                          </h3>
                          <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>
                            {bulletin.content}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="px-3 py-1.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                            {bulletin.status}
                          </span>
                        </div>
                      </div>
                      <div className="pt-4 flex gap-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                        <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                          Read More
                        </button>
                        <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                          Share
                        </button>
                        <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                          Archive
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── EXHIBITIONS ── */}
            {section === 'exhibitions' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Exhibitions</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { id: 'EXH-2026-001', name: 'Tanzania Trade & Commodities Fair 2026', location: 'Dar es Salaam', date: '15-18 Oct 2026', status: 'Upcoming', booth: 'A-12', contact: 'TCTA Exhibitions Team', image: '1573555657105-47a0bb37c3ea' },
                    { id: 'EXH-2026-002', name: 'East African Agribusiness Conference', location: 'Nairobi, Kenya', date: '22-24 Nov 2026', status: 'Upcoming', booth: 'Premium Pavilion', contact: 'Regional Affairs Division', image: '1741635914985-256817ecba26' },
                    { id: 'EXH-2026-003', name: 'Global Nuts & Dried Fruits Expo', location: 'Dubai, UAE', date: '05-08 Dec 2026', status: 'Registration Open', booth: 'International Hall', contact: 'Trade & Export Division', image: '1710141530542-f792450e736e' },
                    { id: 'EXH-2026-004', name: 'African Food & Beverage Summit', location: 'Johannesburg, South Africa', date: '18-20 Jan 2027', status: 'Planning', booth: 'TBD', contact: 'International Relations Team', image: '1778079247396-9c0e01c83c8b' },
                    { id: 'EXH-2025-012', name: 'Mtwara Regional Business Expo 2025', location: 'Mtwara', date: '12-14 Jun 2025', status: 'Completed', booth: 'A-5', contact: 'Regional Marketing', image: '1744973055006-a1c7dd30da62' },
                    { id: 'EXH-2025-011', name: 'Tanzania Export Council Showcase', location: 'Dar es Salaam', date: '08-10 May 2025', status: 'Completed', booth: 'Gold Sponsor', contact: 'Export Development Team', image: '1573555657105-47a0bb37c3ea' },
                  ].map((expo, i) => (
                    <div key={i} className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white' }}>
                      <div className="h-40 bg-cover bg-center" style={{ backgroundImage: `url(https://images.unsplash.com/photo-${expo.image}?w=600&h=300&fit=crop&auto=format)` }} />
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{expo.id}</p>
                            <h3 className="text-sm font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{expo.name}</h3>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0" style={{
                            backgroundColor: expo.status === 'Completed' ? '#F4F4F4' : expo.status === 'Upcoming' ? '#C9E5D4' : '#FEF3C7',
                            color: expo.status === 'Completed' ? '#746C64' : expo.status === 'Upcoming' ? '#1B3D2B' : '#7A5C10'
                          }}>
                            {expo.status}
                          </span>
                        </div>
                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-xs">
                            <span style={{ color: '#746C64' }}>Location:</span>
                            <span style={{ color: '#1A1714' }}>{expo.location}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span style={{ color: '#746C64' }}>Dates:</span>
                            <span className="font-bold" style={{ color: '#1B3D2B' }}>{expo.date}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span style={{ color: '#746C64' }}>Booth:</span>
                            <span style={{ color: '#1A1714' }}>{expo.booth}</span>
                          </div>
                          <div className="flex justify-between text-xs pt-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                            <span style={{ color: '#746C64' }}>Contact:</span>
                            <span style={{ color: '#1A1714' }}>{expo.contact}</span>
                          </div>
                        </div>
                        <button className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                          {expo.status === 'Completed' ? 'View Report' : 'Learn More'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── MEMBERSHIP (OLD DASHBOARD) ── */}
            {section === 'membership' && (
              <div>
                <h1
                  className="text-2xl font-bold mb-8"
                  style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}
                >
                  Dashboard
                </h1>

                {/* Dashboard Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: 'Sales Catalogue', icon: '📚' },
                    { title: 'Auction Timetable', icon: '📅' },
                    { title: 'Cooperative Unions', icon: '🏢' },
                    { title: 'Auction Results', icon: '📊' },
                    { title: 'Quantity Sold', icon: '📦' },
                    { title: 'Statistics', icon: '📈' },
                    { title: 'Marketing Bulletin', icon: '📰' },
                    { title: 'Exhibitions', icon: '🎪' },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="rounded-lg p-6 cursor-pointer transition-all"
                      style={{
                        backgroundColor: '#F4F4F4',
                        border: '1px solid #E5E0D8',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'
                        e.currentTarget.style.backgroundColor = '#FFFBF7'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.boxShadow = 'none'
                        e.currentTarget.style.backgroundColor = '#F4F4F4'
                      }}
                    >
                      <div className="text-3xl mb-3">{item.icon}</div>
                      <h3 className="text-sm font-semibold" style={{ color: '#1B3D2B' }}>
                        {item.title}
                      </h3>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* OLD MEMBERSHIP SECTION - TO BE REMOVED */}
            {false && (
              <div>
                <h1
                  className="text-2xl font-bold mb-6"
                  style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}
                >
                  Welcome, Coastal Cashew Traders Ltd
                </h1>

                {/* Status Card */}
                <div
                  className="rounded-lg p-7 mb-6 text-white"
                  style={{ backgroundColor: '#1B3D2B' }}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#80B295' }}>
                        Membership Status
                      </p>
                      <div className="flex items-center gap-3 mb-3">
                        <span
                          className="px-3 py-1.5 rounded-full text-sm font-bold"
                          style={{ backgroundColor: '#C49228', color: 'white' }}
                        >
                          ACTIVE
                        </span>
                        <span className="text-sm" style={{ color: '#A2CCB5' }}>2026 Season</span>
                      </div>
                      <p className="font-bold text-lg" style={{ fontFamily: 'Lora, Georgia, serif' }}>
                        TCTA-MEM-2026-00025
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs mb-1" style={{ color: '#80B295' }}>Valid Until</p>
                      <p className="font-semibold">31 December 2026</p>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  {[
                    { label: 'Membership', value: 'Active', color: '#C9E5D4', textColor: '#1B3D2B' },
                    { label: 'Certificate', value: 'Available', color: '#C9E5D4', textColor: '#1B3D2B' },
                    { label: 'Active Claims', value: '1', color: '#dbeafe', textColor: '#1d4ed8' },
                    { label: 'Payments', value: 'Complete', color: '#C9E5D4', textColor: '#1B3D2B' },
                  ].map(stat => (
                    <div key={stat.label} className="bg-white rounded-lg p-5 text-center" style={{ border: '1px solid #E0D8CE' }}>
                      <p className="text-xs mb-2" style={{ color: '#746C64' }}>{stat.label}</p>
                      <p className="font-bold text-sm" style={{ color: stat.textColor }}>{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* Certificate */}
                <div className="bg-white rounded-lg p-6 mb-4" style={{ border: '1px solid #E0D8CE' }}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" style={{ color: '#1B3D2B' }}>Certificate of Clearance</h3>
                    <StatusBadge status="Uploaded" />
                  </div>
                  <p className="text-sm mb-4" style={{ color: '#3D3830' }}>
                    Your TCTA Certificate of Clearance for the 2026 cashew season is available.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowCert('clearance')}
                      className="px-5 py-2.5 rounded text-white text-sm font-semibold"
                      style={{ backgroundColor: '#1B3D2B' }}
                    >
                      View Certificate
                    </button>
                    <button
                      className="px-5 py-2.5 rounded text-sm font-medium text-white"
                      style={{ backgroundColor: '#1B3D2B' }}
                    >
                      Download PDF
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── DOCUMENTS ── */}
            {section === 'documents' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                  Documents
                </h1>
                <div className="space-y-3">
                  {[
                    { name: 'Certificate of Registration', file: 'cert-of-registration.pdf', status: 'Uploaded' },
                    { name: 'TIN Certificate', file: 'tin-certificate.pdf', status: 'Uploaded' },
                    { name: 'Business License', file: 'business-license.pdf', status: 'Uploaded' },
                    { name: 'Tax Clearance Certificate', file: 'tax-clearance.pdf', status: 'Uploaded' },
                    { name: 'Director Identification', file: 'director-id.pdf', status: 'Uploaded' },
                    { name: 'Director Photo', file: 'director-photo.jpg', status: 'Uploaded' },
                  ].map((doc, i) => (
                    <div
                      key={i}
                      className="bg-white rounded-lg p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                      style={{ border: '1px solid #E0D8CE' }}
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-2xl">📄</span>
                        <div>
                          <p className="text-sm font-medium" style={{ color: '#1A1714' }}>{doc.name}</p>
                          <p className="text-xs" style={{ color: '#746C64' }}>{doc.file}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={doc.status} />
                        <div className="flex gap-2">
                          <button
                            onClick={() => setPreviewDoc(doc.file)}
                            className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all"
                            style={{ backgroundColor: '#746C64' }}
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#5A4F47')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#746C64')}
                          >
                            Preview
                          </button>
                          <button
                            className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all"
                            style={{ backgroundColor: '#1B3D2B' }}
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                          >
                            Download
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── PAYMENTS ── */}
            {section === 'payments' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                  Payments
                </h1>
                <div className="bg-white rounded-lg overflow-hidden mb-6" style={{ border: '1px solid #E0D8CE' }}>
                  <div className="px-6 py-4" style={{ borderBottom: '1px solid #E0D8CE', backgroundColor: '#F4F4F4' }}>
                    <h3 className="font-semibold text-sm" style={{ color: '#1B3D2B' }}>2026 Season Payments</h3>
                  </div>
                  <div>
                    {[
                      { label: 'Registration Fee', amount: 'TZS 2,000,000', date: '25 Sep 2026', status: 'Paid', ref: 'PAY-2026-REG-001' },
                      { label: 'Annual Membership Fee', amount: 'TZS 1,000,000', date: '25 Sep 2026', status: 'Paid', ref: 'PAY-2026-ANN-001' },
                    ].map((p, i) => (
                      <div
                        key={i}
                        className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        style={{ borderBottom: i < 1 ? '1px solid #EBE5DC' : 'none' }}
                      >
                        <div>
                          <p className="text-sm font-semibold" style={{ color: '#1A1714' }}>{p.label}</p>
                          <p className="text-xs mt-0.5" style={{ color: '#746C64' }}>
                            {p.date} · Ref: {p.ref}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <StatusBadge status={p.status} />
                          <p className="font-bold text-sm" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1A1714' }}>
                            {p.amount}
                          </p>
                          <button
                            className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all"
                            style={{ backgroundColor: '#1B3D2B' }}
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                          >
                            Download Receipt
                          </button>
                        </div>
                      </div>
                    ))}
                    <div
                      className="px-6 py-4 flex items-center justify-between"
                      style={{ backgroundColor: '#F4F4F4' }}
                    >
                      <p className="font-bold text-sm" style={{ color: '#1B3D2B' }}>Total Paid</p>
                      <p className="font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                        TZS 3,000,000
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── CLAIMS ── */}
            {section === 'claims' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                    My Claims
                  </h1>
                  <button
                    onClick={() => { setSection('new-claim'); setClaimSubmitted(false) }}
                    className="px-5 py-2.5 rounded text-white text-sm font-semibold"
                    style={{ backgroundColor: '#C49228' }}
                  >
                    + Lodge a Claim
                  </button>
                </div>
                {claims.length === 0 ? (
                  <div
                    className="bg-white rounded-lg p-12 text-center"
                    style={{ border: '1px solid #E0D8CE' }}
                  >
                      <p className="text-sm" style={{ color: '#3D3830' }}>No claims submitted yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {claims.map(claim => (
                      <div key={claim.id} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E0D8CE' }}>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                          <div>
                            <p className="text-xs font-semibold mb-1" style={{ color: '#746C64' }}>{claim.id}</p>
                            <h3 className="font-semibold" style={{ color: '#1A1714' }}>{claim.type}</h3>
                          </div>
                          <StatusBadge status={claim.status} />
                        </div>
                        <p className="text-sm mb-3" style={{ color: '#3D3830' }}>{claim.description}</p>
                        <p className="text-xs" style={{ color: '#746C64' }}>Submitted: {claim.submitted}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {(['Submitted', 'Under Review', 'In Progress', 'Resolved'] as const).map((s, i) => (
                            <span
                              key={s}
                              className="text-xs px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: claim.status === s ? '#1B3D2B' :
                                  ['Submitted', 'Under Review', 'In Progress', 'Resolved'].indexOf(claim.status) > i ? '#C9E5D4' : '#F4F4F4',
                                color: claim.status === s ? 'white' :
                                  ['Submitted', 'Under Review', 'In Progress', 'Resolved'].indexOf(claim.status) > i ? '#1B3D2B' : '#746C64',
                              }}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── NEW CLAIM ── */}
            {section === 'new-claim' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                  Lodge a Claim
                </h1>
                {claimSubmitted ? (
                  <div>
                    <div
                      className="rounded-lg p-7 mb-6 text-center"
                      style={{ backgroundColor: '#C9E5D4', border: '1px solid #A2CCB5' }}
                    >
                      <div className="text-5xl mb-4">✅</div>
                      <h3 className="font-bold text-xl mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                        Claim Submitted
                      </h3>
                      <p className="font-bold text-lg mb-2" style={{ color: '#1B3D2B' }}>
                        Claim ID: {latestClaimId}
                      </p>
                      <div className="inline-block px-3 py-1.5 rounded-full text-sm font-semibold mb-4" style={{ backgroundColor: '#FAF0D4', color: '#7A5C10' }}>
                        Status: Submitted
                      </div>
                      <p className="text-sm" style={{ color: '#2D6045' }}>
                        Your claim has been received by TCTA. The secretariat will review
                        your claim and follow up with you.
                      </p>
                    </div>
                    <div className="bg-white rounded-lg p-6 mb-6" style={{ border: '1px solid #E0D8CE' }}>
                      <h4 className="font-semibold mb-4" style={{ color: '#1B3D2B' }}>Claim Progress</h4>
                      <div className="flex flex-wrap gap-2">
                        {['Submitted', 'Under Review', 'In Progress', 'Resolved'].map((s, i) => (
                          <div key={s} className="flex items-center gap-2">
                            <span
                              className="px-3 py-1.5 rounded-full text-xs font-semibold"
                              style={{
                                backgroundColor: i === 0 ? '#C49228' : '#F4F4F4',
                                color: i === 0 ? 'white' : '#746C64',
                              }}
                            >
                              {s}
                            </span>
                            {i < 3 && <span style={{ color: '#c8c0b8' }}>→</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSection('claims')}
                        className="px-5 py-2.5 rounded text-white text-sm font-semibold"
                        style={{ backgroundColor: '#1B3D2B' }}
                      >
                        View All Claims
                      </button>
                      <button
                        onClick={() => { setClaimSubmitted(false); setClaimForm({ type: '', description: '', details: '' }) }}
                        className="px-5 py-2.5 rounded text-sm"
                        style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}
                      >
                        Lodge Another Claim
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg p-7" style={{ border: '1px solid #E0D8CE' }}>
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>
                          Claim Type *
                        </label>
                        <select
                          value={claimForm.type}
                          onChange={e => setClaimForm({ ...claimForm, type: e.target.value })}
                          className="w-full px-4 py-3 rounded text-sm outline-none"
                          style={{ border: '1.5px solid #E0D8CE', backgroundColor: 'white' }}
                          onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                          onBlur={e => (e.target.style.borderColor = '#E0D8CE')}
                        >
                          <option value="">Select claim type</option>
                          {claimTypes.map(t => <option key={t}>{t}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>
                          Description of Issue *
                        </label>
                        <textarea
                          rows={4}
                          value={claimForm.description}
                          onChange={e => setClaimForm({ ...claimForm, description: e.target.value })}
                          className="w-full px-4 py-3 rounded text-sm outline-none resize-none"
                          style={{ border: '1.5px solid #E0D8CE' }}
                          onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                          onBlur={e => (e.target.style.borderColor = '#E0D8CE')}
                          placeholder="Describe your issue clearly..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>
                          Relevant Details (dates, amounts, parties involved)
                        </label>
                        <textarea
                          rows={3}
                          value={claimForm.details}
                          onChange={e => setClaimForm({ ...claimForm, details: e.target.value })}
                          className="w-full px-4 py-3 rounded text-sm outline-none resize-none"
                          style={{ border: '1.5px solid #E0D8CE' }}
                          onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                          onBlur={e => (e.target.style.borderColor = '#E0D8CE')}
                          placeholder="e.g. Purchase date, warehouse name, amount involved..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>
                          Supporting Documents / Photos
                        </label>
                        <div
                          className="rounded-lg p-6 text-center cursor-pointer"
                          style={{ border: '2px dashed #E0D8CE', backgroundColor: '#F4F4F4' }}
                        >
                          <div className="text-2xl mb-2">📎</div>
                          <p className="text-xs font-medium" style={{ color: '#3D3830' }}>Click to attach documents or photos</p>
                          <p className="text-xs mt-1" style={{ color: '#746C64' }}>PDF, JPEG, PNG — max 10MB per file</p>
                        </div>
                      </div>
                      <button
                        onClick={submitClaim}
                        disabled={!claimForm.type || !claimForm.description}
                        className="w-full py-3.5 rounded text-white font-semibold text-sm"
                        style={{
                          backgroundColor: claimForm.type && claimForm.description ? '#C49228' : '#E0D8CE',
                          color: claimForm.type && claimForm.description ? 'white' : '#746C64',
                          cursor: claimForm.type && claimForm.description ? 'pointer' : 'not-allowed',
                        }}
                      >
                        Submit Claim
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── UPDATES ── */}
            {section === 'updates' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                  TCTA Updates
                </h1>
                <div className="space-y-4">
                  {[
                    {
                      type: 'Announcement',
                      date: 'September 2026',
                      title: 'One-Stop Centre is Open',
                      body: 'The TCTA One-Stop Centre in Mtwara is fully operational for the 2026 cashew season. Members can submit issues through the portal or visit in person.',
                    },
                    {
                      type: 'Market Update',
                      date: 'September 2026',
                      title: '2026 Season Update',
                      body: 'The 2026 cashew buying season is now underway. Members are advised to keep documentation of all purchases and raise any issues promptly through the One-Stop Centre.',
                    },
                    {
                      type: 'Regulatory',
                      date: 'August 2026',
                      title: 'Quality Standards Reminder',
                      body: 'Members are reminded of the current quality standards for cashew accepted at TCTA-registered warehouses. Please review the TCB grading specifications for 2026.',
                    },
                  ].map((update, i) => (
                    <div key={i} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E0D8CE' }}>
                      <div className="flex items-center gap-3 mb-3">
                        <span
                          className="text-xs font-semibold px-2.5 py-1 rounded-full"
                          style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}
                        >
                          {update.type}
                        </span>
                        <span className="text-xs" style={{ color: '#746C64' }}>{update.date}</span>
                      </div>
                      <h3 className="font-semibold mb-2" style={{ color: '#1A1714', fontFamily: 'Lora, Georgia, serif' }}>
                        {update.title}
                      </h3>
                      <p className="text-sm leading-relaxed" style={{ color: '#3D3830' }}>{update.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-8 text-center">
              <div className="text-6xl mb-6">📄</div>
              <h2 className="text-xl font-bold mb-2" style={{ color: '#1B3D2B' }}>{previewDoc}</h2>
              <p className="text-sm mb-6" style={{ color: '#746C64' }}>Document Preview</p>
              <div className="bg-gray-100 rounded-lg p-12 mb-6" style={{ backgroundColor: '#F4F4F4' }}>
                <p style={{ color: '#746C64' }}>Document preview would be displayed here based on file type (PDF, Image, etc.)</p>
              </div>
            </div>
            <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
              <button onClick={() => setPreviewDoc(null)} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
                Close
              </button>
              <button className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B' }}>
                Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <ClearanceCertificate companyName="Coastal Cashew Traders Ltd" date={previewCert === '2026' ? 'January 2026' : 'January 2025'} />
            <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
              <button onClick={() => setPreviewCert(null)} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
                Close
              </button>
              <button className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B' }}>
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Modal */}
      {showCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => setShowCert(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {showCert === 'membership' ? (
              <MembershipCertificate companyName="Coastal Cashew Traders Ltd" date={today} />
            ) : (
              <ClearanceCertificate companyName="Coastal Cashew Traders Ltd" date={today} />
            )}
            <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
              <button onClick={() => setShowCert(null)} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
                Close
              </button>
              <button className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B' }}>
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
