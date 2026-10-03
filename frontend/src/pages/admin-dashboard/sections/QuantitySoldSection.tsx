import { MOCK_UNION_SALES } from '../../../mocks/market'
import { formatDateShort, formatNumber } from '../../../lib/format'

export default function QuantitySoldSection() {
  return (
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
            {MOCK_UNION_SALES.map((item, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td className="px-6 py-4 text-sm font-semibold" style={{ color: '#1B3D2B' }}>{item.unionName}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{formatNumber(item.volumeTonnes)}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{formatNumber(item.pricePerKg)}</td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: '#1B3D2B' }}>{formatNumber(item.soldTonnes)}</td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: '#C49228' }}>{formatNumber(item.totalValueTzs)}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{formatNumber(item.remainingTonnes)}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{formatDateShort(item.saleDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
