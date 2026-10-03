export default function AuctionHistorySection() {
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
            {[
              { id: 'AUC-2026-PLT-001', association: 'Mtwara Cashew Traders Association', qty: '400 MT', result: 'Sold', finalPrice: '8,150 TZS/kg', date: '15 Sep 2026' },
              { id: 'AUC-2026-PLT-002', association: 'Coastal Cashew Exporters', qty: '250 MT', result: 'Sold', finalPrice: '11,900 TZS/kg', date: '10 Sep 2026' },
              { id: 'AUC-2026-PLT-003', association: 'Southern Region Producers Union', qty: '600 MT', result: 'Sold', finalPrice: '4,300 TZS/kg', date: '05 Sep 2026' },
            ].map((auction, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td className="px-6 py-4 text-sm" style={{ color: '#C49228', fontWeight: 'bold' }}>{auction.id}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{auction.association}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{auction.qty}</td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: '#1B3D2B' }}>{auction.finalPrice}</td>
                <td className="px-6 py-4 text-sm">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                    {auction.result}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{auction.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
