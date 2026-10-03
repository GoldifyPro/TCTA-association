import { useState } from 'react'
import { useNav } from '../App'
import { FaUsers, FaGavel, FaNewspaper, FaCamera, FaFileAlt, FaChartLine, FaSignOutAlt, FaBars, FaTimes, FaClipboard, FaBook, FaBuilding, FaBoxes, FaEnvelope, FaFile, FaCog, FaPhone } from 'react-icons/fa'

type AdminSection =
  | 'overview'
  | 'verification'
  | 'traders'
  | 'catalogue'
  | 'upcoming-auctions'
  | 'auction-history'
  | 'unions'
  | 'quantity-sold'
  | 'statistics'
  | 'bulletins'
  | 'exhibitions'
  | 'claims'
  | 'announcements'
  | 'reports'
  | 'users'
  | 'settings'

const navItems: { key: AdminSection | string; label: string; icon: React.ReactNode }[] = [
  { key: 'overview', label: 'Dashboard', icon: <FaChartLine /> },
  { key: 'verification', label: 'Document Verification', icon: <FaFileAlt /> },
  { key: 'traders', label: 'Registered Traders', icon: <FaUsers /> },
  { key: 'claims', label: 'Claims', icon: <FaFileAlt /> },
  { key: 'catalogue', label: 'Sales Catalogue', icon: <FaBook /> },
  { key: 'auctions', label: 'Auctions', icon: <FaGavel /> },
  { key: 'unions', label: 'Cooperative Unions', icon: <FaBuilding /> },
  { key: 'quantity-sold', label: 'Quantity Sold', icon: <FaBoxes /> },
  { key: 'statistics', label: 'Statistics', icon: <FaChartLine /> },
  { key: 'bulletins', label: 'Marketing Bulletins', icon: <FaNewspaper /> },
  { key: 'exhibitions', label: 'Exhibitions', icon: <FaCamera /> },
  { key: 'announcements', label: 'Announcements', icon: <FaNewspaper /> },
  { key: 'reports', label: 'Reports', icon: <FaClipboard /> },
  { key: 'users', label: 'User Management', icon: <FaUsers /> },
  { key: 'settings', label: 'Settings', icon: <FaCog /> },
]

export default function AdminDashboard({ onLogout }: { onLogout?: () => void }) {
  const navigate = useNav()
  const [section, setSection] = useState<AdminSection>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [auctionExpanded, setAuctionExpanded] = useState(false)
  const adminEmail = localStorage.getItem('adminEmail') || 'Admin'

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#ffffff' }}>
      {/* Topbar */}
      <header
        className="bg-white h-16 flex items-center px-6 justify-between shrink-0"
        style={{ borderBottom: '1px solid #E0D8CE', position: 'sticky', top: 0, zIndex: 40 }}
      >
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('home')}
              className="flex items-center gap-2 hover:opacity-80 transition"
            >
              <div
                className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold"
                style={{ backgroundColor: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}
              >
                TC
              </div>
              <span className="text-sm font-semibold hidden sm:block" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                Admin
              </span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden text-2xl"
              style={{ color: '#1B3D2B' }}
            >
              {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
            <h1 className="text-xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              {navItems.find(item => item.key === section)?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm" style={{ color: '#746C64' }}>
              {adminEmail}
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
                      if (item.label === 'Auctions') {
                        setAuctionExpanded(!auctionExpanded)
                      } else {
                        setSection(item.key as AdminSection)
                        setMobileMenuOpen(false)
                      }
                    }}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm transition-colors text-left"
                    style={{
                      backgroundColor: (section === item.key || (item.label === 'Auctions' && auctionExpanded)) ? '#EBF4EE' : 'transparent',
                      color: (section === item.key || (item.label === 'Auctions' && auctionExpanded)) ? '#1B3D2B' : '#3D3830',
                      fontWeight: (section === item.key || (item.label === 'Auctions' && auctionExpanded)) ? 600 : 400,
                    }}
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.label}
                    {item.label === 'Auctions' && (
                      <span className="ml-auto text-xs">
                        {auctionExpanded ? '▼' : '▶'}
                      </span>
                    )}
                  </button>

                  {/* Auction Submenu */}
                  {item.label === 'Auctions' && auctionExpanded && (
                    <div className="pl-6 space-y-1 mt-1">
                      <button
                        onClick={() => { setSection('ongoing-auctions'); setMobileMenuOpen(false) }}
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
                        onClick={() => { setSection('upcoming-auctions'); setMobileMenuOpen(false) }}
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
                        onClick={() => { setSection('auction-history'); setMobileMenuOpen(false) }}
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
                </div>
              ))}
            </nav>
          </div>
        </aside>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-20 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
        <aside
          className={`w-64 bg-white fixed left-0 top-16 z-30 h-screen lg:hidden transition-transform ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          style={{ borderRight: '1px solid #E0D8CE' }}
        >
          <div className="p-6">
            <nav className="space-y-1">
              {navItems.map(item => (
                <button
                  key={item.key}
                  onClick={() => {
                    setSection(item.key)
                    setMobileMenuOpen(false)
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm transition-colors text-left"
                  style={{
                    backgroundColor: section === item.key ? '#EBF4EE' : 'transparent',
                    color: section === item.key ? '#1B3D2B' : '#3D3830',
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

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto" style={{ marginLeft: 'auto', width: '100%' }}>
          <div className="p-6 lg:ml-64" style={{ backgroundColor: '#ffffff' }}>
          <div className="max-w-7xl mx-auto">
            {/* Overview */}
            {section === 'overview' && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  Admin Overview
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {[
                    { label: 'Total Members', value: '245', color: '#C9E5D4', icon: <FaUsers /> },
                    { label: 'Active Auctions', value: '2', color: '#dbeafe', icon: <FaGavel /> },
                    { label: 'Pending Claims', value: '8', color: '#FEE2E2', icon: <FaFileAlt /> },
                    { label: 'New Applications', value: '12', color: '#FEF3C7', icon: <FaClipboard /> },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow" style={{ border: '1px solid #E0D8CE' }}>
                      <div className="w-12 h-12 rounded-lg mb-4 flex items-center justify-center text-lg" style={{ backgroundColor: stat.color, color: '#1B3D2B' }}>
                        {stat.icon}
                      </div>
                      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>{stat.label}</p>
                      <p className="text-4xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-xl p-8 shadow-sm" style={{ border: '1px solid #E0D8CE' }}>
                  <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>System Status</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span style={{ color: '#746C64' }}>Database Connection</span>
                      <span className="text-sm font-semibold px-3 py-1 rounded" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                        Connected
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span style={{ color: '#746C64' }}>API Status</span>
                      <span className="text-sm font-semibold px-3 py-1 rounded" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                        Running
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span style={{ color: '#746C64' }}>Last Backup</span>
                      <span className="text-sm" style={{ color: '#1A1714' }}>2 hours ago</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Registered Traders */}
            {section === 'traders' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Registered Traders
                  </h2>
                  <button
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: '#1B3D2B' }}
                  >
                    + Export List
                  </button>
                </div>
                <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #E0D8CE' }}>
                  <div className="overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                          <th className="px-6 py-3 text-left text-sm font-semibold">Business Name</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold">Member ID</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold">Contact Person</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold">Phone</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold">Location</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold">Join Date</th>
                          <th className="px-6 py-3 text-center text-sm font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { name: 'Coastal Cashew Traders Ltd', id: 'TCTA-MEM-2026-00025', contact: 'Ahmed Hassan', phone: '+255 654 321 098', location: 'Mtwara', status: 'ACTIVE', date: '15 Jan 2026' },
                          { name: 'Premium Foods Inc', id: 'TCTA-MEM-2026-00024', contact: 'Fatima Mohamed', phone: '+255 765 432 109', location: 'Dar es Salaam', status: 'ACTIVE', date: '12 Jan 2026' },
                          { name: 'Global Traders Ltd', id: 'TCTA-MEM-2026-00023', contact: 'John Mwale', phone: '+255 876 543 210', location: 'Lindi', status: 'ACTIVE', date: '08 Dec 2025' },
                          { name: 'Southern Region Producers', id: 'TCTA-MEM-2026-00022', contact: 'Sophia Kipchoge', phone: '+255 654 789 012', location: 'Mtwara', status: 'ACTIVE', date: '05 Dec 2025' },
                          { name: 'Tanzanian Cashew Cooperative', id: 'TCTA-MEM-2026-00021', contact: 'David Khambi', phone: '+255 765 890 123', location: 'Lindi', status: 'PENDING', date: '28 Nov 2025' },
                          { name: 'Lindi District Traders Group', id: 'TCTA-MEM-2026-00020', contact: 'Grace Mwangi', phone: '+255 876 901 234', location: 'Lindi', status: 'ACTIVE', date: '22 Nov 2025' },
                          { name: 'Mtwara Exporters Union', id: 'TCTA-MEM-2026-00019', contact: 'Hassan Ali', phone: '+255 654 012 345', location: 'Mtwara', status: 'ACTIVE', date: '18 Nov 2025' },
                          { name: 'East Coast Commodities', id: 'TCTA-MEM-2026-00018', contact: 'Elizabeth Nyerere', phone: '+255 765 123 456', location: 'Dar es Salaam', status: 'ACTIVE', date: '10 Nov 2025' },
                        ].map((member, i) => (
                          <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                            <td className="px-6 py-4 text-sm font-semibold" style={{ color: '#1B3D2B' }}>{member.name}</td>
                            <td className="px-6 py-4 text-sm" style={{ color: '#C49228', fontWeight: 'bold' }}>{member.id}</td>
                            <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{member.contact}</td>
                            <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{member.phone}</td>
                            <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{member.location}</td>
                            <td className="px-6 py-4 text-sm">
                              <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: member.status === 'ACTIVE' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                                {member.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{member.date}</td>
                            <td className="px-6 py-4 text-center">
                              <button className="text-xs px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Ongoing Auctions */}
            {section === 'ongoing-auctions' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Ongoing Auctions
                  </h2>
                  <button
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: '#1B3D2B' }}
                  >
                    + Add Auction
                  </button>
                </div>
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
                          View Auction
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upcoming Auctions */}
            {section === 'upcoming-auctions' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Upcoming Auctions
                  </h2>
                  <button
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: '#1B3D2B' }}
                  >
                    + Add Auction
                  </button>
                </div>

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

            {/* Auction History */}
            {section === 'auction-history' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Auction History
                  </h2>
                  <button
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: '#1B3D2B' }}
                  >
                    + Add Auction
                  </button>
                </div>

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

            {/* Marketing Bulletins */}
            {section === 'bulletins' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Marketing Bulletins
                  </h2>
                  <button
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: '#1B3D2B' }}
                  >
                    + New Bulletin
                  </button>
                </div>
                <div className="space-y-4">
                  {[
                    { id: 'BULL-2026-001', title: 'September Market Update', date: '25 Sep 2026', status: 'Published' },
                    { id: 'BULL-2026-002', title: 'Upcoming Auction Schedule', date: '20 Sep 2026', status: 'Published' },
                    { id: 'BULL-2026-003', title: 'Price Trend Analysis', date: '15 Sep 2026', status: 'Draft' },
                  ].map((bulletin, i) => (
                    <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-sm font-bold mb-1" style={{ color: '#1B3D2B' }}>{bulletin.title}</h3>
                          <p className="text-xs" style={{ color: '#746C64' }}>Published: {bulletin.date}</p>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: bulletin.status === 'Published' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                          {bulletin.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Exhibitions */}
            {section === 'exhibitions' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Exhibitions
                  </h2>
                  <button
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: '#1B3D2B' }}
                  >
                    + Add Exhibition
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { id: 'EXH-2026-001', name: 'East Africa Trade Fair', location: 'Dar es Salaam', date: '15-18 Oct 2026', status: 'Upcoming' },
                    { id: 'EXH-2026-002', name: 'International Cashew Summit', location: 'Mombasa', date: '22-25 Oct 2026', status: 'Upcoming' },
                  ].map((exhibition, i) => (
                    <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                      <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>{exhibition.name}</h3>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span style={{ color: '#746C64' }}>Location:</span>
                          <span style={{ color: '#1A1714' }}>{exhibition.location}</span>
                        </div>
                        <div className="flex justify-between">
                          <span style={{ color: '#746C64' }}>Dates:</span>
                          <span style={{ color: '#1A1714' }}>{exhibition.date}</span>
                        </div>
                        <div className="flex justify-between pt-2" style={{ borderTop: '1px solid #E0D8CE' }}>
                          <span style={{ color: '#746C64' }}>Status:</span>
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                            {exhibition.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* News & Events */}
            {section === 'news-events' && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  News & Events
                </h2>
                <div className="space-y-4">
                  {[
                    { id: 'NW-2026-001', title: 'TCTA Launches New Digital Platform', date: '25 Sep 2026', category: 'News', status: 'Published' },
                    { id: 'EV-2026-001', title: 'Annual Members Meeting', date: '30 Oct 2026', category: 'Event', status: 'Scheduled' },
                    { id: 'NW-2026-002', title: 'Cashew Market Analysis 2026', date: '20 Sep 2026', category: 'News', status: 'Published' },
                  ].map((item, i) => (
                    <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ backgroundColor: item.category === 'Event' ? '#fef9c3' : '#dbeafe', color: '#1B3D2B' }}>
                              {item.category}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold mb-1" style={{ color: '#1B3D2B' }}>{item.title}</h3>
                          <p className="text-xs" style={{ color: '#746C64' }}>{item.date}</p>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: item.status === 'Published' || item.status === 'Scheduled' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Claims */}
            {section === 'claims' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Manage Claims
                  </h2>
                </div>
                <div className="space-y-4">
                  {[
                    { id: 'TCTA-CLM-2026-00001', product: 'Raw Cashew Kernels (W240)', type: 'Quality Issue', status: 'Under Review', date: '20 Sep 2026', member: 'Coastal Traders' },
                    { id: 'TCTA-CLM-2026-00002', product: 'Roasted Cashews', type: 'Quantity Shortage', status: 'Submitted', date: '18 Sep 2026', member: 'Global Traders' },
                    { id: 'TCTA-CLM-2026-00003', product: 'Cashew Pieces', type: 'Fraud', status: 'In Progress', date: '15 Sep 2026', member: 'Premium Foods' },
                  ].map((claim, i) => (
                    <div key={i} className="rounded-lg p-5" style={{ border: '1px solid #E0D8CE', backgroundColor: 'white' }}>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{claim.id}</p>
                          <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{claim.product}</h3>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                            <div>
                              <span style={{ color: '#746C64' }}>Type:</span>
                              <p style={{ color: '#1A1714' }}>{claim.type}</p>
                            </div>
                            <div>
                              <span style={{ color: '#746C64' }}>Member:</span>
                              <p style={{ color: '#1A1714' }}>{claim.member}</p>
                            </div>
                            <div>
                              <span style={{ color: '#746C64' }}>Date:</span>
                              <p style={{ color: '#1A1714' }}>{claim.date}</p>
                            </div>
                            <div>
                              <span style={{ color: '#746C64' }}>Status:</span>
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold inline-block" style={{ backgroundColor: claim.status === 'Under Review' ? '#dbeafe' : claim.status === 'In Progress' ? '#fef9c3' : '#FAF0D4', color: '#1B3D2B' }}>
                                {claim.status}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button className="text-sm px-4 py-2 rounded text-white" style={{ backgroundColor: '#1B3D2B' }}>
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Document Verification */}
            {section === 'verification' && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  Trader Details & Document Verification
                </h2>
                <div className="space-y-4">
                  {[
                    { id: 'TCTA-MEM-2026-00025', name: 'Coastal Cashew Traders', documents: '5/5', status: 'Verified', verifyDate: '18 Sep 2026' },
                    { id: 'TCTA-MEM-2026-00024', name: 'Premium Foods Inc', documents: '4/5', status: 'Pending', verifyDate: 'Awaiting' },
                    { id: 'TCTA-MEM-2026-00023', name: 'Global Traders Ltd', documents: '5/5', status: 'Verified', verifyDate: '15 Sep 2026' },
                  ].map((trader, i) => (
                    <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{trader.id}</p>
                          <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>{trader.name}</h3>
                          <div className="grid grid-cols-3 gap-4 text-xs">
                            <div>
                              <span style={{ color: '#746C64' }}>Documents:</span>
                              <p style={{ color: '#1A1714' }} className="font-medium">{trader.documents}</p>
                            </div>
                            <div>
                              <span style={{ color: '#746C64' }}>Status:</span>
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold inline-block" style={{ backgroundColor: trader.status === 'Verified' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                                {trader.status}
                              </span>
                            </div>
                            <div>
                              <span style={{ color: '#746C64' }}>Date:</span>
                              <p style={{ color: '#1A1714' }}>{trader.verifyDate}</p>
                            </div>
                          </div>
                        </div>
                        <button className="text-sm px-4 py-2 rounded text-white" style={{ backgroundColor: '#1B3D2B' }}>
                          {trader.status === 'Verified' ? 'View' : 'Review'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sales Catalogue */}
            {section === 'catalogue' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Manage Sales Catalogue
                  </h2>
                  <button className="px-5 py-2.5 rounded text-sm font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                    + Add Product
                  </button>
                </div>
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

            {/* Cooperative Unions */}
            {section === 'unions' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Cooperative Unions
                  </h2>
                  <button className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
                    + Add Union
                  </button>
                </div>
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

            {/* Quantity Sold */}
            {section === 'quantity-sold' && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  Quantity Sold
                </h2>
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

            {/* Statistics */}
            {section === 'statistics' && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  Statistics
                </h2>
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
                    { label: 'Total Members', value: '4,270', trend: '+15%', color: '#dbeafe' },
                    { label: 'Member Activity Rate', value: '87%', trend: '+5%', color: '#FEF3C7' },
                    { label: 'Remaining Inventory', value: '1,210 MT', trend: '-8%', color: '#FEE2E2' },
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

            {/* Announcements */}
            {section === 'announcements' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    Manage Announcements
                  </h2>
                  <button className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
                    + New Announcement
                  </button>
                </div>
                <div className="space-y-4">
                  {[
                    { id: 'ANN-2026-001', title: 'System Maintenance Notice', date: '24 Sep 2026', type: 'Alert' },
                    { id: 'ANN-2026-002', title: 'New Member Welcome', date: '20 Sep 2026', type: 'Info' },
                    { id: 'ANN-2026-003', title: 'Policy Update', date: '18 Sep 2026', type: 'Update' },
                  ].map((announcement, i) => (
                    <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-sm font-bold mb-1" style={{ color: '#1B3D2B' }}>{announcement.title}</h3>
                          <p className="text-xs" style={{ color: '#746C64' }}>{announcement.date}</p>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: announcement.type === 'Alert' ? '#FEE2E2' : announcement.type === 'Update' ? '#fef9c3' : '#dbeafe', color: '#1B3D2B' }}>
                          {announcement.type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reports */}
            {section === 'reports' && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  Reports
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {['Members Report', 'Sales Report', 'Auctions Report', 'Claims Report'].map((report, i) => (
                    <div key={i} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow" style={{ border: '1px solid #E0D8CE' }}>
                      <p className="font-semibold mb-4" style={{ color: '#1B3D2B' }}>{report}</p>
                      <button className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
                        Generate
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* User Management */}
            {section === 'users' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                    User Management
                  </h2>
                  <button className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
                    + Add Admin User
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Role</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'John Mwale', email: 'john@tcta.or.tz', role: 'Admin', status: 'Active' },
                        { name: 'Sarah Mkumbwa', email: 'sarah@tcta.or.tz', role: 'Manager', status: 'Active' },
                        { name: 'David Khambi', email: 'david@tcta.or.tz', role: 'Editor', status: 'Active' },
                      ].map((user, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                          <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{user.name}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{user.email}</td>
                          <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{user.role}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                              {user.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button className="text-xs px-3 py-1 rounded mr-2" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                              Edit
                            </button>
                            <button className="text-xs px-3 py-1 rounded" style={{ backgroundColor: '#FEE2E2', color: '#1B3D2B' }}>
                              Revoke
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Settings */}
            {section === 'settings' && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  Settings
                </h2>
                <div className="space-y-6">
                  <div className="rounded-xl p-8 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                    <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>General Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span style={{ color: '#746C64' }}>Organization Name</span>
                        <button className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                          Edit
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span style={{ color: '#746C64' }}>Contact Email</span>
                        <button className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                          Edit
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span style={{ color: '#746C64' }}>Phone Number</span>
                        <button className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl p-8 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                    <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>Email Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span style={{ color: '#746C64' }}>SMTP Configuration</span>
                        <button className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                          Configure
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        </main>
      </div>
    </div>
  )
}
