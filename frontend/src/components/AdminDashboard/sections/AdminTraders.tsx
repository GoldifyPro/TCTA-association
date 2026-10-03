import { SAMPLE_TRADERS } from '../../../data/sampleAdminData'
import { COLORS } from '../../../constants/theme'
import { StatusBadge } from '../../shared/StatusBadge'

export function AdminTraders() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
          Registered Traders
        </h2>
        <button
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: COLORS.primary }}
        >
          + Export List
        </button>
      </div>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: `1px solid ${COLORS.border}` }}>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: COLORS.primary, color: 'white' }}>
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
              {SAMPLE_TRADERS.map((trader, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <td className="px-6 py-4 text-sm font-semibold" style={{ color: COLORS.primary }}>
                    {trader.name}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.gold, fontWeight: 'bold' }}>
                    {trader.id}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                    {trader.contact}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.light }}>
                    {trader.phone}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                    {trader.location}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <StatusBadge status={trader.status} />
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.light }}>
                    {trader.date}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      className="text-xs px-3 py-1.5 rounded"
                      style={{ backgroundColor: COLORS.lightBg, color: COLORS.primary }}
                    >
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
  )
}
