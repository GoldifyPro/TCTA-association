import { getAuctionCatalogue } from '../api/auctions'
import type { Auction } from '../api/types'
import type { PreviewFile } from '../components/FilePreviewModal'

/** An auction's sales catalogue as the in-page viewer shows it. */
export const cataloguePreview = (auction: Auction): PreviewFile => ({
  key: `catalogue-${auction.id}`,
  label: 'Sales Catalogue',
  detail: `${auction.unionName} LTD · ${auction.displayId}`,
  downloadName: `${auction.displayId} sales catalogue`,
  load: () => getAuctionCatalogue(auction),
})
