export default function UpcomingAuctionsSection() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Upcoming Auctions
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
              <th className="px-6 py-3 text-left text-sm font-semibold">Association</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Day</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
            </tr>
          </thead>
          <tbody>
            {[
              { association: 'Mtwara Cashew Traders Association', day: 'Monday', date: '28 September 2026' },
              { association: 'Coastal Cashew Exporters', day: 'Wednesday', date: '30 September 2026' },
              { association: 'Southern Region Producers Union', day: 'Sunday', date: '5 October 2026' },
              { association: 'Tanzanian Cashew Cooperative', day: 'Sunday', date: '12 October 2026' },
              { association: 'Lindi District Traders Group', day: 'Saturday', date: '18 October 2026' },
            ].map((item, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.association}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.day}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
