import { RESOURCES } from '../../../api/resources'
import AuctionTimetables from '../../../components/AuctionTimetables'
import { UpcomingAuctionsTable } from '../../../components/AuctionViews'
import AuctionAdminSection, { EditButton } from '../AuctionAdminSection'

export default function UpcomingAuctionsSection() {
  return (
    <AuctionAdminSection title="Upcoming Auctions" resource={RESOURCES.upcomingAuctions} timetables above={<AuctionTimetables admin />}>
      {(items, edit) => (
        <UpcomingAuctionsTable
          items={items}
          renderAction={auction => <EditButton label={`Edit ${auction.displayId}`} onClick={() => edit(auction)} />}
        />
      )}
    </AuctionAdminSection>
  )
}
