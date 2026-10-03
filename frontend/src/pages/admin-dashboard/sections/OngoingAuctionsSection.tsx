export default function OngoingAuctionsSection() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Ongoing Auctions
        </h2>
        <button
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + Add Auction
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { id: 'AUC-2026-001', product: 'Raw Cashew Kernels (W320)', qty: '500 MT', current: '8,200 TZS/kg', bids: '14', time: '2h 45m', img: '1573555657105-47a0bb37c3ea' },
          { id: 'AUC-2026-002', product: 'Roasted Cashews Premium', qty: '200 MT', current: '11,800 TZS/kg', bids: '8', time: '5h 30m', img: '1741635914985-256817ecba26' },
        ].map((auction, i) => (
          <div key={i} className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white' }}>
            <div className="h-40 bg-cover bg-center" style={{ backgroundImage: `url(https://images.unsplash.com/photo-${auction.img}?w=600&h=300&fit=crop&auto=format)` }} />
            <div className="p-5">
              <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>Auction ID: {auction.id}</p>
              <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{auction.product}</h3>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Quantity:</span>
                  <span style={{ color: '#1A1714' }}>{auction.qty}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Current Bid:</span>
                  <span className="font-bold" style={{ color: '#1B3D2B' }}>{auction.current}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Bids:</span>
                  <span style={{ color: '#1A1714' }}>{auction.bids}</span>
                </div>
                <div className="flex justify-between text-xs pt-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                  <span style={{ color: '#C49228', fontWeight: 'bold' }}>Time Left:</span>
                  <span className="font-bold" style={{ color: '#1B3D2B' }}>{auction.time}</span>
                </div>
              </div>
              <button className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                View Auction
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
