import { RESOURCES } from '../../../api/resources'
import { OngoingAuctionCards } from '../../../components/AuctionViews'
import AuctionAdminSection from '../AuctionAdminSection'

export default function OngoingAuctionsSection() {
  return (
    <AuctionAdminSection title="Ongoing Auctions" resource={RESOURCES.ongoingAuctions}>
      {(items, edit) => (
        <OngoingAuctionCards
          items={items}
          renderAction={auction => (
            <div className="flex gap-2">
              <button onClick={() => edit(auction, true)} className="flex-1 py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                Enter Results
              </button>
              <button onClick={() => edit(auction)} className="px-4 py-2 rounded text-xs font-semibold" style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}>
                Edit
              </button>
            </div>
          )}
        />
      )}
    </AuctionAdminSection>
  )
}
