import AuctionTimetables from '../../../components/AuctionTimetables'
import { UpcomingAuctionsTable } from '../../../components/AuctionViews'
import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'

export default function UpcomingAuctionsSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Upcoming Auctions</h1>
      <AuctionTimetables />
      <Loaded resource={RESOURCES.upcomingAuctions}>{items => <UpcomingAuctionsTable items={items} />}</Loaded>
    </div>
  )
}
