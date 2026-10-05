import { OngoingAuctionCards } from '../../../components/AuctionViews'
import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'

export default function OngoingAuctionsSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Ongoing Auctions</h1>
      <Loaded resource={RESOURCES.ongoingAuctions}>{items => <OngoingAuctionCards items={items} />}</Loaded>
    </div>
  )
}
