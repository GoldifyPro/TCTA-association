import { RESOURCES } from '../../../api/resources'
import { AuctionHistory } from '../../../components/AuctionViews'
import AuctionAdminSection, { EditButton } from '../AuctionAdminSection'

export default function AuctionHistorySection() {
  return (
    <AuctionAdminSection title="Auction History" resource={RESOURCES.completedAuctions}>
      {(items, edit) => (
        <AuctionHistory
          items={items}
          renderAction={auction => <EditButton label={`Edit ${auction.displayId}`} onClick={() => edit(auction)} />}
        />
      )}
    </AuctionAdminSection>
  )
}
