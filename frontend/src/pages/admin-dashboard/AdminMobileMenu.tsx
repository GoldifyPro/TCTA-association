import { useState } from 'react'
import CountBadge from '../../components/CountBadge'
import AuctionSubmenu from './AuctionSubmenu'
import { NAV_ITEMS } from './navItems'
import type { AdminSection } from './types'

export default function AdminMobileMenu({
  open,
  section,
  onSelect,
  onClose,
  badges = {},
}: {
  open: boolean
  section: AdminSection
  onSelect: (section: AdminSection) => void
  onClose: () => void
  badges?: Partial<Record<AdminSection, number>>
}) {
  const [auctionExpanded, setAuctionExpanded] = useState(false)

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`w-64 bg-white fixed left-0 top-16 bottom-0 z-30 overflow-y-auto overscroll-contain lg:hidden transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ borderRight: '1px solid #E0D8CE' }}
      >
        <div className="p-6">
          <nav className="space-y-1">
            {NAV_ITEMS.map(item => {
              const isAuctions = item.key === 'auctions'
              const active = section === item.key || (isAuctions && auctionExpanded)
              return (
                <div key={item.key}>
                  <button
                    onClick={() => (isAuctions ? setAuctionExpanded(!auctionExpanded) : onSelect(item.key))}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm transition-colors text-left"
                    style={{
                      backgroundColor: active ? '#EBF4EE' : 'transparent',
                      color: active ? '#1B3D2B' : '#3D3830',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.label}
                    <CountBadge count={badges[item.key]} />
                    {isAuctions && <span className="ml-auto text-xs">{auctionExpanded ? '▼' : '▶'}</span>}
                  </button>
                  {isAuctions && auctionExpanded && <AuctionSubmenu section={section} onSelect={onSelect} />}
                </div>
              )
            })}
          </nav>
        </div>
      </aside>
    </>
  )
}
