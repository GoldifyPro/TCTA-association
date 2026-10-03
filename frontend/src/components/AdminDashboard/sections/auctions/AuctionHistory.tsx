import { COLORS } from '../../../../constants/theme'
import { SAMPLE_AUCTION_HISTORY } from '../../../../data/sampleAdminData'
import { StatusBadge } from '../../../shared/StatusBadge'

export function AuctionHistory() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
          Auction History
        </h2>
        <button
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: COLORS.primary }}
        >
          + Add Auction
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: COLORS.primary, color: 'white' }}>
              <th className="px-6 py-3 text-left text-sm font-semibold">Auction ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Association</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Quantity</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Final Price</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE_AUCTION_HISTORY.map((auction, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td className="px-6 py-4 text-sm" style={{ color: COLORS.gold, fontWeight: 'bold' }}>
                  {auction.id}
                </td>
                <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                  {auction.association}
                </td>
                <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                  {auction.qty}
                </td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: COLORS.primary }}>
                  {auction.finalPrice}
                </td>
                <td className="px-6 py-4 text-sm">
                  <StatusBadge status={auction.result || 'Sold'} />
                </td>
                <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                  {auction.date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
