import { useState } from 'react'
import { openAuctionCatalogue } from '../api/auctions'
import { ApiError } from '../api/client'
import type { Auction, AuctionStatus, UnionSales } from '../api/types'
import { AUCTION_STATUS_LABELS, formatDateLong, formatDateShort, formatNumber, formatPricePerKg, formatTonnes, formatWeekday, todayISO } from '../lib/format'

// The auction screens, shared by the member and admin dashboards. Admin sections pass `renderAction`
// for their own buttons.

const th = 'px-6 py-3 text-left text-sm font-semibold'
const td = 'px-6 py-4 text-sm'
const dash = '—'
const price = (n: number | null) => (n === null ? dash : formatPricePerKg(n))
const tonnes = (n: number | null) => (n === null ? dash : formatTonnes(n))

const STATUS_COLOURS: Record<AuctionStatus, string> = {
  SCHEDULED: '#E5E0D8',
  SOLD: '#C9E5D4',
  UNSOLD: '#FAF0D4',
  CANCELLED: '#FEE2E2',
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm py-6" style={{ color: '#746C64' }}>{children}</p>
}

type RenderAction = (auction: Auction) => React.ReactNode

export function UpcomingAuctionsTable({ items, renderAction }: { items: Auction[]; renderAction?: RenderAction }) {
  if (items.length === 0) return <Empty>No auctions are scheduled yet.</Empty>
  return (
    <div className="overflow-x-auto">
      <table className="w-full stack-table" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
            <th className={th}>Auction ID</th>
            <th className={th}>Association</th>
            <th className={th}>Venue</th>
            <th className={th}>Day</th>
            <th className={th}>Date</th>
            {renderAction && <th className={th}><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} style={{ borderBottom: '1px solid #E0D8CE' }}>
              <td data-label="Auction ID" className={td} style={{ color: '#C49228', fontWeight: 'bold' }}>{item.displayId}</td>
              <td data-label="Association" className={td} style={{ color: '#1A1714' }}>{item.unionName} LTD</td>
              <td data-label="Venue" className={td} style={{ color: '#1A1714' }}>{item.venue || dash}</td>
              <td data-label="Day" className={td} style={{ color: '#1A1714' }}>{formatWeekday(item.date)}</td>
              <td data-label="Date" className={td} style={{ color: '#1A1714' }}>{formatDateLong(item.date)}</td>
              {renderAction && <td data-label="" className={td}>{renderAction(item)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CatalogueButton({ auction }: { auction: Auction }) {
  const [error, setError] = useState('')
  const open = () => {
    setError('')
    openAuctionCatalogue(auction).catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'Could not open the catalogue.'))
  }
  return (
    <>
      <button
        onClick={open}
        disabled={!auction.hasCatalogue}
        className="w-full py-2 rounded text-xs font-semibold text-white"
        style={{ backgroundColor: '#1B3D2B', opacity: auction.hasCatalogue ? 1 : 0.5, cursor: auction.hasCatalogue ? 'pointer' : 'not-allowed' }}
      >
        {auction.hasCatalogue ? 'View Catalogue' : 'Catalogue not available yet'}
      </button>
      {error && <p role="alert" className="text-xs mt-2" style={{ color: '#991B1B' }}>{error}</p>}
    </>
  )
}

/** Today's auctions and earlier ones waiting for their results; the bidding itself happens on TMX. */
export function OngoingAuctionCards({ items, renderAction }: { items: Auction[]; renderAction?: RenderAction }) {
  if (items.length === 0) return <Empty>No auctions today.</Empty>
  const today = todayISO()
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {items.map(auction => (
        <div key={auction.id} className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white' }}>
          <div className="h-40 bg-cover bg-center" style={{ backgroundImage: 'url(/cashew-kernels.webp)' }} />
          <div className="p-5">
            <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>Auction ID: {auction.displayId}</p>
            <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{auction.unionName} LTD</h3>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-xs">
                <span style={{ color: '#746C64' }}>Date:</span>
                <span style={{ color: '#1A1714' }}>{formatDateLong(auction.date)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: '#746C64' }}>Venue:</span>
                <span style={{ color: '#1A1714' }}>{auction.venue || dash}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: '#746C64' }}>Quantity on offer:</span>
                <span className="font-bold" style={{ color: '#1B3D2B' }}>{tonnes(auction.offeredTonnes)}</span>
              </div>
              <div className="flex justify-between text-xs pt-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                <span style={{ color: '#C49228', fontWeight: 'bold' }}>Status:</span>
                <span className="font-bold" style={{ color: '#1B3D2B' }}>{auction.date === today ? 'Today on TMX' : 'Results pending'}</span>
              </div>
            </div>
            {renderAction ? renderAction(auction) : <CatalogueButton auction={auction} />}
          </div>
        </div>
      ))}
    </div>
  )
}

export function AuctionHistoryTable({ items, renderAction }: { items: Auction[]; renderAction?: RenderAction }) {
  if (items.length === 0) return <Empty>No auction results yet.</Empty>
  return (
    <div className="overflow-x-auto">
      <table className="w-full stack-table" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
            <th className={th}>Auction ID</th>
            <th className={th}>Association</th>
            <th className={th}>Quantity Sold</th>
            <th className={th}>Highest</th>
            <th className={th}>Lowest</th>
            <th className={th}>Average</th>
            <th className={th}>Status</th>
            <th className={th}>Date</th>
            {renderAction && <th className={th}><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody>
          {items.map(auction => (
            <tr key={auction.id} style={{ borderBottom: '1px solid #E0D8CE' }}>
              <td data-label="Auction ID" className={td} style={{ color: '#C49228', fontWeight: 'bold' }}>{auction.displayId}</td>
              <td data-label="Association" className={td} style={{ color: '#1A1714' }}>{auction.unionName} LTD</td>
              <td data-label="Quantity Sold" className={td} style={{ color: '#1A1714' }}>{tonnes(auction.soldTonnes)}</td>
              <td data-label="Highest" className={td} style={{ color: '#1A1714' }}>{price(auction.highestPrice)}</td>
              <td data-label="Lowest" className={td} style={{ color: '#1A1714' }}>{price(auction.lowestPrice)}</td>
              <td data-label="Average" className={`${td} font-medium`} style={{ color: '#1B3D2B' }}>{price(auction.averagePrice)}</td>
              <td data-label="Status" className={td}>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap" style={{ backgroundColor: STATUS_COLOURS[auction.status], color: '#1B3D2B' }}>
                  {AUCTION_STATUS_LABELS[auction.status]}
                </span>
              </td>
              <td data-label="Date" className={td} style={{ color: '#1A1714' }}>{formatDateShort(auction.date)}</td>
              {renderAction && <td data-label="" className={td}>{renderAction(auction)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function QuantitySoldTable({ items }: { items: UnionSales[] }) {
  if (items.length === 0) return <Empty>No sales recorded yet.</Empty>
  return (
    <div className="overflow-x-auto">
      <table className="w-full stack-table" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
            <th className={th}>Association</th>
            <th className={th}>Volume (MT)</th>
            <th className={th}>Price (TZS/kg)</th>
            <th className={th}>Qty Sold (MT)</th>
            <th className={th}>Total Value (TZS)</th>
            <th className={th}>Remaining (MT)</th>
            <th className={th}>Day</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} style={{ borderBottom: '1px solid #E0D8CE' }}>
              <td data-label="Association" className={`${td} font-semibold`} style={{ color: '#1B3D2B' }}>{item.unionName} LTD</td>
              <td data-label="Volume (MT)" className={td} style={{ color: '#1A1714' }}>{formatNumber(item.volumeTonnes)}</td>
              <td data-label="Price (TZS/kg)" className={td} style={{ color: '#1A1714' }}>{formatNumber(item.pricePerKg)}</td>
              <td data-label="Qty Sold (MT)" className={`${td} font-medium`} style={{ color: '#1B3D2B' }}>{formatNumber(item.soldTonnes)}</td>
              <td data-label="Total Value (TZS)" className={`${td} font-medium`} style={{ color: '#C49228' }}>{formatNumber(item.totalValueTzs)}</td>
              <td data-label="Remaining (MT)" className={td} style={{ color: '#746C64' }}>{item.remainingTonnes === null ? dash : formatNumber(item.remainingTonnes)}</td>
              <td data-label="Day" className={td} style={{ color: '#1A1714' }}>{formatDateShort(item.saleDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
