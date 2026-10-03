export default function ReportsSection() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Reports
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {['Members Report', 'Sales Report', 'Auctions Report', 'Claims Report'].map((report, i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow" style={{ border: '1px solid #E0D8CE' }}>
            <p className="font-semibold mb-4" style={{ color: '#1B3D2B' }}>{report}</p>
            <button className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
              Generate
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
