import { useState } from 'react'
import CountBadge from '../../components/CountBadge'
import { NAV_ITEMS } from './navItems'
import type { Section } from './types'

export default function DashboardSidebar({
  section,
  onSelect,
  badges = {},
}: {
  section: Section
  onSelect: (section: Section) => void
  badges?: Partial<Record<Section, number>>
}) {
  const [profileExpanded, setProfileExpanded] = useState(false)
  const [auctionExpanded, setAuctionExpanded] = useState(false)

  return (
    <aside
      className="w-64 bg-white shrink-0 hidden lg:block fixed left-0"
      style={{ borderRight: '1px solid #E0D8CE', top: 64, height: 'calc(100vh - 64px)', overflowY: 'auto', bottom: 0 }}
    >
      <div className="p-6">

        {/* Nav */}
        <nav className="space-y-1">
          {NAV_ITEMS.map(item => (
            <div key={item.key}>
              <button
                onClick={() => {
                  if (item.key === 'profile') {
                    setProfileExpanded(!profileExpanded)
                  } else if (item.label === 'Auctions') {
                    setAuctionExpanded(!auctionExpanded)
                  } else {
                    onSelect(item.key)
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
                <CountBadge count={badges[item.key]} />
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
                    onClick={() => onSelect('ongoing-auctions')}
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
                    onClick={() => onSelect('upcoming-auctions')}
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
                    onClick={() => onSelect('auction-history')}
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
                    onClick={() => onSelect('account')}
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
                    onClick={() => onSelect('certificates')}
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
                    onClick={() => onSelect('documents')}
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
                    onClick={() => onSelect('payments')}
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
                    onClick={() => onSelect('updates')}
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
              onClick={() => onSelect('new-claim')}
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
  )
}
