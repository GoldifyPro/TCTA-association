import { RESOURCES } from '../../../api/resources'
import { AuctionHistoryTable } from '../../../components/AuctionViews'
import AuctionAdminSection, { EditButton } from '../AuctionAdminSection'

export default function AuctionHistorySection() {
  return (
    <AuctionAdminSection title="Auction History" resource={RESOURCES.completedAuctions}>
      {(items, edit) => (
        <AuctionHistoryTable
          items={items}
          renderAction={auction => <EditButton label={`Edit ${auction.displayId}`} onClick={() => edit(auction)} />}
        />
      )}
    </AuctionAdminSection>
  )
}
