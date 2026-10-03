import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { OngoingAuction } from '../../../api/types'
import { formatPricePerKg, formatTimeLeft, formatTonnes } from '../../../lib/format'

function OngoingAuctionsView({ items }: { items: OngoingAuction[] }) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Ongoing Auctions</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((auction, i) => (
          <div key={i} className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white' }}>
            <div className="h-40 bg-cover bg-center" style={{ backgroundImage: `url(${auction.imageUrl})` }} />
            <div className="p-5">
              <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>Auction ID: {auction.id}</p>
              <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{auction.productName}</h3>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Quantity:</span>
                  <span style={{ color: '#1A1714' }}>{formatTonnes(auction.quantityTonnes)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Current Bid:</span>
                  <span className="font-bold" style={{ color: '#1B3D2B' }}>{formatPricePerKg(auction.currentBidPerKg)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Bids:</span>
                  <span style={{ color: '#1A1714' }}>{auction.bidCount}</span>
                </div>
                <div className="flex justify-between text-xs pt-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                  <span style={{ color: '#C49228', fontWeight: 'bold' }}>Time Left:</span>
                  <span className="font-bold" style={{ color: '#1B3D2B' }}>{formatTimeLeft(auction.endsAt)}</span>
                </div>
              </div>
              <button className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                Place Bid
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function OngoingAuctionsSection() {
  return <Loaded resource={RESOURCES.ongoingAuctions}>{items => <OngoingAuctionsView items={items} />}</Loaded>
}
