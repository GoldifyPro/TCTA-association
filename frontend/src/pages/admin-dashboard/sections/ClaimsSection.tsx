export default function ClaimsSection() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Manage Claims
        </h2>
      </div>
      <div className="space-y-4">
        {[
          { id: 'TCTA-CLM-2026-00001', product: 'Raw Cashew Kernels (W240)', type: 'Quality Issue', status: 'Under Review', date: '20 Sep 2026', member: 'Coastal Traders' },
          { id: 'TCTA-CLM-2026-00002', product: 'Roasted Cashews', type: 'Quantity Shortage', status: 'Submitted', date: '18 Sep 2026', member: 'Global Traders' },
          { id: 'TCTA-CLM-2026-00003', product: 'Cashew Pieces', type: 'Fraud', status: 'In Progress', date: '15 Sep 2026', member: 'Premium Foods' },
        ].map((claim, i) => (
          <div key={i} className="rounded-lg p-5" style={{ border: '1px solid #E0D8CE', backgroundColor: 'white' }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{claim.id}</p>
                <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{claim.product}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span style={{ color: '#746C64' }}>Type:</span>
                    <p style={{ color: '#1A1714' }}>{claim.type}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Member:</span>
                    <p style={{ color: '#1A1714' }}>{claim.member}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Date:</span>
                    <p style={{ color: '#1A1714' }}>{claim.date}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Status:</span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold inline-block" style={{ backgroundColor: claim.status === 'Under Review' ? '#dbeafe' : claim.status === 'In Progress' ? '#fef9c3' : '#FAF0D4', color: '#1B3D2B' }}>
                      {claim.status}
                    </span>
                  </div>
                </div>
              </div>
              <button className="text-sm px-4 py-2 rounded text-white" style={{ backgroundColor: '#1B3D2B' }}>
                View
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
