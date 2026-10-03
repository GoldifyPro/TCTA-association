import { COLORS } from '../../../../constants/theme'
import { SAMPLE_ONGOING_AUCTIONS } from '../../../../data/sampleAdminData'

export function OngoingAuctions() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
          Ongoing Auctions
        </h2>
        <button
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: COLORS.primary }}
        >
          + Add Auction
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SAMPLE_ONGOING_AUCTIONS.map((auction, i) => (
          <div key={i} className="rounded-lg overflow-hidden" style={{ border: `1px solid ${COLORS.borderLight}`, backgroundColor: 'white' }}>
            <div
              className="h-40 bg-cover bg-center"
              style={{
                backgroundImage: `url(https://images.unsplash.com/photo-${auction.img}?w=600&h=300&fit=crop&auto=format)`,
              }}
            />
            <div className="p-5">
              <p className="text-xs font-semibold mb-1" style={{ color: COLORS.gold }}>
                Auction ID: {auction.id}
              </p>
              <h3 className="text-sm font-bold mb-2" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
                {auction.product}
              </h3>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                  <span style={{ color: COLORS.text.light }}>Quantity:</span>
                  <span style={{ color: COLORS.text.dark }}>{auction.qty}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: COLORS.text.light }}>Current Bid:</span>
                  <span className="font-bold" style={{ color: COLORS.primary }}>
                    {auction.current}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: COLORS.text.light }}>Bids:</span>
                  <span style={{ color: COLORS.text.dark }}>{auction.bids}</span>
                </div>
                <div className="flex justify-between text-xs pt-2" style={{ borderTop: `1px solid ${COLORS.borderLight}` }}>
                  <span style={{ color: COLORS.gold, fontWeight: 'bold' }}>Time Left:</span>
                  <span className="font-bold" style={{ color: COLORS.primary }}>
                    {auction.time}
                  </span>
                </div>
              </div>
              <button
                className="w-full py-2 rounded text-xs font-semibold text-white"
                style={{ backgroundColor: COLORS.primary }}
              >
                View Auction
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
