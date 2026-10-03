import { useState } from 'react'
import { NAV_ITEMS } from './navItems'
import type { AdminSection } from './types'

export default function AdminSidebar({ section, onSelect }: { section: AdminSection; onSelect: (section: AdminSection) => void }) {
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
                  if (item.label === 'Auctions') {
                    setAuctionExpanded(!auctionExpanded)
                  } else {
                    onSelect(item.key)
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
            </div>
          ))}
        </nav>
      </div>
    </aside>
  )
}
