export default function VerificationSection() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Trader Details & Document Verification
      </h2>
      <div className="space-y-4">
        {[
          { id: 'TCTA-MEM-2026-00025', name: 'Coastal Cashew Traders', documents: '5/5', status: 'Verified', verifyDate: '18 Sep 2026' },
          { id: 'TCTA-MEM-2026-00024', name: 'Premium Foods Inc', documents: '4/5', status: 'Pending', verifyDate: 'Awaiting' },
          { id: 'TCTA-MEM-2026-00023', name: 'Global Traders Ltd', documents: '5/5', status: 'Verified', verifyDate: '15 Sep 2026' },
        ].map((trader, i) => (
          <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E0D8CE' }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{trader.id}</p>
                <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>{trader.name}</h3>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <span style={{ color: '#746C64' }}>Documents:</span>
                    <p style={{ color: '#1A1714' }} className="font-medium">{trader.documents}</p>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Status:</span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold inline-block" style={{ backgroundColor: trader.status === 'Verified' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                      {trader.status}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#746C64' }}>Date:</span>
                    <p style={{ color: '#1A1714' }}>{trader.verifyDate}</p>
                  </div>
                </div>
              </div>
              <button className="text-sm px-4 py-2 rounded text-white" style={{ backgroundColor: '#1B3D2B' }}>
                {trader.status === 'Verified' ? 'View' : 'Review'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
