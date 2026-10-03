import type { AdminSection } from './types'

const AUCTION_ITEMS: { key: AdminSection; label: string }[] = [
  { key: 'ongoing-auctions', label: 'Ongoing Auctions' },
  { key: 'upcoming-auctions', label: 'Upcoming Auctions' },
  { key: 'auction-history', label: 'Auction History' },
]

export default function AuctionSubmenu({ section, onSelect }: { section: AdminSection; onSelect: (section: AdminSection) => void }) {
  return (
    <div className="pl-6 space-y-1 mt-1">
      {AUCTION_ITEMS.map(item => (
        <button
          key={item.key}
          onClick={() => onSelect(item.key)}
          className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs transition-colors text-left"
          style={{
            backgroundColor: section === item.key ? '#EBF4EE' : 'transparent',
            color: section === item.key ? '#1B3D2B' : '#3D3830',
            fontWeight: section === item.key ? 600 : 400,
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
