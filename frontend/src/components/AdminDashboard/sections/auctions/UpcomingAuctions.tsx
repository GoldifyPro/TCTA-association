import { COLORS } from '../../../../constants/theme'
import { SAMPLE_UPCOMING_AUCTIONS } from '../../../../data/sampleAdminData'

export function UpcomingAuctions() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
          Upcoming Auctions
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
              <th className="px-6 py-3 text-left text-sm font-semibold">Association</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Day</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE_UPCOMING_AUCTIONS.map((item, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                  {item.association}
                </td>
                <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                  {item.day}
                </td>
                <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                  {item.date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
