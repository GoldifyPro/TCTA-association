import { AuctionHistoryTable } from '../../../components/AuctionViews'
import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'

export default function AuctionHistorySection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Auction History</h1>
      <Loaded resource={RESOURCES.completedAuctions}>{items => <AuctionHistoryTable items={items} />}</Loaded>
    </div>
  )
}
