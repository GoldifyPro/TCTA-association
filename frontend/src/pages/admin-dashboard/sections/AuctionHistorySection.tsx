import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { CompletedAuction } from '../../../api/types'
import { AUCTION_RESULT_LABELS, formatDateShort, formatPricePerKg, formatTonnes } from '../../../lib/format'

function AuctionHistoryView({ items }: { items: CompletedAuction[] }) {
  return (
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
            {items.map((auction, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td className="px-6 py-4 text-sm" style={{ color: '#C49228', fontWeight: 'bold' }}>{auction.id}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{auction.association}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{formatTonnes(auction.quantityTonnes)}</td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: '#1B3D2B' }}>{formatPricePerKg(auction.finalPricePerKg)}</td>
                <td className="px-6 py-4 text-sm">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                    {AUCTION_RESULT_LABELS[auction.result]}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{formatDateShort(auction.closedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function AuctionHistorySection() {
  return <Loaded resource={RESOURCES.completedAuctions}>{items => <AuctionHistoryView items={items} />}</Loaded>
}
