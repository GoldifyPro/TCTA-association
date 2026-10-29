import { useState } from 'react'
import type { Auction, AuctionStatus, UnionSales } from '../api/types'
import { cataloguePreview } from '../lib/auctionFiles'
import FilePreviewModal from './FilePreviewModal'
import { AUCTION_STATUS_LABELS, formatCompact, formatDateLong, formatDateShort, formatNumber, formatPricePerKg, formatTonnes, formatWeekday, todayISO } from '../lib/format'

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
  if (items.length === 0) {
    // Admin lists pass their row buttons; members just see that nothing is scheduled.
    return <Empty>{renderAction ? 'No auctions are scheduled yet. Add one, or import the union’s timetable from Excel.' : 'No auctions are scheduled yet.'}</Empty>
  }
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
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!auction.hasCatalogue}
        className="w-full py-2 rounded text-xs font-semibold text-white"
        style={{ backgroundColor: '#1B3D2B', opacity: auction.hasCatalogue ? 1 : 0.5, cursor: auction.hasCatalogue ? 'pointer' : 'not-allowed' }}
      >
        {auction.hasCatalogue ? 'View Catalogue' : 'Catalogue not available yet'}
      </button>
      {open && <FilePreviewModal files={[cataloguePreview(auction)]} startKey={`catalogue-${auction.id}`} onClose={() => setOpen(false)} />}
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

const HISTORY_FILTERS: ('ALL' | Exclude<AuctionStatus, 'SCHEDULED'>)[] = ['ALL', 'SOLD', 'UNSOLD', 'CANCELLED']

/** Auction History with a search (union, ID, venue, date) and All / Sold / Unsold / Cancelled. */
export function AuctionHistory({ items, renderAction }: { items: Auction[]; renderAction?: RenderAction }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<(typeof HISTORY_FILTERS)[number]>('ALL')
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const found = items.filter(auction => {
    const text = [auction.displayId, auction.reference, auction.unionName, auction.venue, formatDateLong(auction.date)].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
  const shown = filter === 'ALL' ? found : found.filter(auction => auction.status === filter)
  if (items.length === 0) return <AuctionHistoryTable items={items} />

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div className="chip-row flex flex-wrap gap-2" role="group" aria-label="Filter auctions">
          {HISTORY_FILTERS.map(key => {
            const active = filter === key
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                aria-pressed={active}
                className="px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{ backgroundColor: active ? '#1B3D2B' : 'white', color: active ? 'white' : '#3D3830', border: `1px solid ${active ? '#1B3D2B' : '#E0D8CE'}` }}
              >
                {key === 'ALL' ? 'All' : AUCTION_STATUS_LABELS[key]} ({key === 'ALL' ? found.length : found.filter(auction => auction.status === key).length})
              </button>
            )
          })}
        </div>
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search union, ID, venue, date…"
          aria-label="Search auctions"
          className="w-full md:w-56 shrink-0 px-3 py-2 rounded border text-sm"
          style={{ borderColor: '#E0D8CE', color: '#1A1714' }}
        />
      </div>
      {shown.length === 0 ? <Empty>No auctions match.</Empty> : <AuctionHistoryTable items={shown} renderAction={renderAction} />}
    </>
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

/** Quantity Sold with a search (union, date) and the total of what is shown: tonnes, value, average price. */
export function QuantitySold({ items }: { items: UnionSales[] }) {
  const [search, setSearch] = useState('')
  if (items.length === 0) return <QuantitySoldTable items={items} />
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = items.filter(item => {
    const text = `${item.unionName} ${formatDateLong(item.saleDate)} ${formatDateShort(item.saleDate)}`.toLowerCase()
    return words.every(word => text.includes(word))
  })
  const tonnesSold = shown.reduce((sum, item) => sum + item.soldTonnes, 0)
  const value = shown.reduce((sum, item) => sum + item.totalValueTzs, 0)
  // Weighted by tonnes: TZS per kg over everything shown.
  const average = tonnesSold > 0 ? Math.round(value / (tonnesSold * 1000)) : null

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <p role="status" className="text-sm" style={{ color: '#3D3830' }}>
          {shown.length === 0 ? (
            'No sales match.'
          ) : (
            <>
              <span style={{ color: '#746C64' }}>{search.trim() ? `${shown.length} matching ${shown.length === 1 ? 'sale' : 'sales'}: ` : `All ${shown.length} sales: `}</span>
              <span className="font-semibold" style={{ color: '#1B3D2B' }}>{formatTonnes(Math.round(tonnesSold * 100) / 100)} sold</span>
              {' · '}
              <span className="font-semibold" style={{ color: '#C49228' }}>TZS {formatCompact(value)}</span>
              {average !== null && <> · average {formatPricePerKg(average)}</>}
            </>
          )}
        </p>
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search union or date…"
          aria-label="Search sales"
          className="w-full md:w-56 shrink-0 px-3 py-2 rounded border text-sm"
          style={{ borderColor: '#E0D8CE', color: '#1A1714' }}
        />
      </div>
      {shown.length > 0 && <QuantitySoldTable items={shown} />}
    </>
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
