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
            {[
              { association: 'TANECU LMT', volume: '450', price: '8,500', sold: '320', totalValue: '2,720,000', remaining: '130', day: '15 Sep 2026' },
              { association: 'LINDI MWAMBAO LMT', volume: '380', price: '8,200', sold: '280', totalValue: '2,296,000', remaining: '100', day: '18 Sep 2026' },
              { association: 'CORECU LMT', volume: '520', price: '8,800', sold: '380', totalValue: '3,344,000', remaining: '140', day: '20 Sep 2026' },
              { association: 'TAMCU LMT', volume: '310', price: '8,100', sold: '210', totalValue: '1,701,000', remaining: '100', day: '12 Sep 2026' },
              { association: 'TARECU LMT', volume: '420', price: '8,600', sold: '290', totalValue: '2,494,000', remaining: '130', day: '17 Sep 2026' },
              { association: 'MAMCU LMT', volume: '560', price: '8,700', sold: '420', totalValue: '3,654,000', remaining: '140', day: '22 Sep 2026' },
              { association: 'RUNALI LMT', volume: '480', price: '8,400', sold: '350', totalValue: '2,940,000', remaining: '130', day: '19 Sep 2026' },
              { association: 'SIFACU LMT', volume: '350', price: '8,300', sold: '240', totalValue: '1,992,000', remaining: '110', day: '14 Sep 2026' },
              { association: 'MOFACU LMT', volume: '390', price: '8,600', sold: '270', totalValue: '2,322,000', remaining: '120', day: '16 Sep 2026' },
              { association: 'KYECU LMT', volume: '410', price: '8,200', sold: '300', totalValue: '2,460,000', remaining: '110', day: '21 Sep 2026' },
            ].map((item, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td className="px-6 py-4 text-sm font-semibold" style={{ color: '#1B3D2B' }}>{item.association}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.volume}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.price}</td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: '#1B3D2B' }}>{item.sold}</td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: '#C49228' }}>{item.totalValue}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.remaining}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.day}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
