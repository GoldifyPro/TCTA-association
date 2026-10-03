import { COLORS } from '../../../constants/theme'
import { SAMPLE_QUANTITY_SOLD } from '../../../data/sampleAdminData'

export function AdminQuantitySold() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
        Quantity Sold
      </h2>

      <div className="bg-white rounded-lg overflow-hidden" style={{ border: `1px solid ${COLORS.border}` }}>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: COLORS.primary, color: 'white' }}>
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
              {SAMPLE_QUANTITY_SOLD.map((item, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td className="px-6 py-4 text-sm font-semibold" style={{ color: COLORS.primary }}>
                    {item.association}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                    {item.volume}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                    {item.price}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium" style={{ color: COLORS.primary }}>
                    {item.sold}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium" style={{ color: COLORS.gold }}>
                    {item.totalValue}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.light }}>
                    {item.remaining}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                    {item.day}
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
