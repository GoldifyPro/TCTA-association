import { ApiError } from '../api/client'
import { seasonOf, todayISO } from '../lib/format'
import type {
  Auction,
  AuctionChanges,
  AuctionImportResult,
  AuctionImportRow,
  AuctionTimetable,
  NewAuctionTimetable,
  CatalogueProduct,
  CooperativeUnion,
  UnionChanges,
  UnionSales,
} from '../api/types'

const daysFromToday = (days: number) => {
  const day = new Date()
  day.setDate(day.getDate() + days)
  return todayISO(day)
}

type AuctionRow = [id: number, unionId: number, number: number, days: number, venue: string, offered: number | null, rest?: Partial<Auction>]

// Dates are relative to today so each list always has something in it.
const AUCTION_ROWS: AuctionRow[] = [
  [1, 1, 5, 3, 'Mchichira, Tandahimba', 3500],
  [2, 6, 5, 4, 'Nanyamba', null],
  [3, 7, 4, 6, 'Ruangwa', 2400],
  [4, 2, 3, 8, 'Lindi', null],
  [5, 3, 3, 10, 'Kibiti', null],
  [6, 1, 4, 0, 'Mchichira, Tandahimba', 3200, { reference: 'TMX-TANECU-RCN-CAT.004', hasCatalogue: true }],
  [7, 6, 4, -1, 'Nanyamba', 4500],
  [8, 1, 3, -7, 'Newala', 3000, { status: 'SOLD', soldTonnes: 2850, highestPrice: 3150, lowestPrice: 2600, averagePrice: 2900 }],
  [9, 6, 3, -8, 'Masasi', 5200, { status: 'SOLD', soldTonnes: 5000, highestPrice: 3100, lowestPrice: 2550, averagePrice: 2850 }],
  [10, 7, 3, -10, 'Nachingwea', 2100, { status: 'UNSOLD', highestPrice: 2300, lowestPrice: 1900, notes: 'The union refused the prices offered.' }],
  [11, 4, 2, -12, 'Tunduru', 900, { status: 'SOLD', soldTonnes: 900, highestPrice: 2950, lowestPrice: 2700, averagePrice: 2820 }],
  [12, 3, 2, -14, 'Kibiti', null, { status: 'CANCELLED', notes: 'Postponed by the union.' }],
]

/** Fills in what the backend works out: union name, season, display ID, total value and remaining tonnes. */
function withDerived(auction: Auction): Auction {
  const unionName = MOCK_UNIONS.find(u => u.id === auction.union)?.name ?? ''
  const { date, number, reference, soldTonnes, averagePrice, offeredTonnes } = auction
  return {
    ...auction,
    unionName,
    season: seasonOf(date),
    displayId: reference || (number ? `${unionName} #${number}` : unionName),
    totalValue: soldTonnes !== null && averagePrice !== null ? soldTonnes * 1000 * averagePrice : null,
    remainingTonnes: soldTonnes !== null && offeredTonnes !== null ? Math.max(offeredTonnes - soldTonnes, 0) : null,
  }
}

// Changes made in the demo: saved auctions by id (new ones too) and deleted ids.
const savedAuctions = new Map<number, Auction>()
const deletedAuctions = new Set<number>()

function mockAuctions(): Auction[] {
  const rows = AUCTION_ROWS.map(([id, union, number, days, venue, offeredTonnes, rest = {}]): Auction =>
    withDerived({
      id, union, unionName: '', number, reference: '', displayId: '', date: daysFromToday(days), season: '', venue, offeredTonnes,
      hasCatalogue: false, status: 'SCHEDULED', soldTonnes: null, highestPrice: null, lowestPrice: null, averagePrice: null,
      totalValue: null, remainingTonnes: null, notes: '', ...rest,
    }),
  )
  const known = new Set(rows.map(a => a.id))
  const added = [...savedAuctions.values()].filter(a => !known.has(a.id))
  return [...rows.map(a => savedAuctions.get(a.id) ?? a), ...added]
    .filter(a => !deletedAuctions.has(a.id))
    .sort((a, b) => a.date.localeCompare(b.date))
}

/** The backend's rules for results (see `apps/auctions/models.py`). */
function auctionProblem(changes: AuctionChanges): string | null {
  const { status, date, soldTonnes, highestPrice, lowestPrice, averagePrice, offeredTonnes } = changes
  if ((status === 'SOLD' || status === 'UNSOLD') && date > todayISO()) return 'Results can only be entered on or after the auction date.'
  if (status !== 'SOLD') return null
  if (soldTonnes === null || highestPrice === null || lowestPrice === null || averagePrice === null) {
    return 'A sold auction needs the tonnes sold and the highest, lowest and average prices.'
  }
  if (!(lowestPrice <= averagePrice && averagePrice <= highestPrice)) return 'The average price must be between the lowest and highest prices.'
  if (offeredTonnes !== null && soldTonnes > offeredTonnes) return 'Tonnes sold cannot be more than the tonnes offered.'
  return null
}

const CLEARED_RESULTS = { soldTonnes: null, highestPrice: null, lowestPrice: null, averagePrice: null }

/** Schedules (no id) or edits a sample auction; `withCatalogue` marks a catalogue as attached. */
export function mockSaveAuction(id: number | null, changes: AuctionChanges, withCatalogue: boolean): Auction {
  const problem = auctionProblem(changes)
  if (problem) throw new ApiError(problem, 400)
  const all = mockAuctions()
  const current = id === null ? undefined : all.find(a => a.id === id)
  const results = changes.status === 'SOLD' ? {} : changes.status === 'UNSOLD' ? { soldTonnes: null } : CLEARED_RESULTS
  const base: Auction = current ?? {
    id: Math.max(0, ...all.map(a => a.id), ...savedAuctions.keys()) + 1,
    unionName: '', displayId: '', season: '', hasCatalogue: false, totalValue: null, remainingTonnes: null, ...changes,
  }
  const auction = withDerived({ ...base, ...changes, ...results, hasCatalogue: withCatalogue || base.hasCatalogue })
  savedAuctions.set(auction.id, auction)
  return auction
}

export function mockDeleteAuction(id: number): void {
  const auction = mockAuctions().find(a => a.id === id)
  if (auction && (auction.status === 'SOLD' || auction.status === 'UNSOLD')) {
    throw new ApiError('An auction with results cannot be deleted. Mark it cancelled instead.', 400)
  }
  deletedAuctions.add(id)
}

const today = () => todayISO()
const newestFirst = (a: Auction, b: Auction) => b.date.localeCompare(a.date)

export const mockUpcomingAuctions = () => mockAuctions().filter(a => a.status === 'SCHEDULED' && a.date > today())
export const mockOngoingAuctions = () => mockAuctions().filter(a => a.status === 'SCHEDULED' && a.date <= today())
export const mockCompletedAuctions = () => mockAuctions().filter(a => a.status !== 'SCHEDULED').sort(newestFirst)

export const mockUnionSales = (): UnionSales[] =>
  mockCompletedAuctions()
    .filter(a => a.status === 'SOLD')
    .map(a => ({
      id: a.id,
      unionName: a.unionName,
      volumeTonnes: a.offeredTonnes ?? a.soldTonnes ?? 0,
      pricePerKg: a.averagePrice ?? 0,
      soldTonnes: a.soldTonnes ?? 0,
      totalValueTzs: a.totalValue ?? 0,
      remainingTonnes: a.remainingTonnes,
      saleDate: a.date,
    }))

const union = (id: number, name: string, fullName: string, region: string, location: string): CooperativeUnion => ({
  id, name, fullName, region, location, contactPerson: '', contactPhone: '', contactEmail: '', website: '', memberCount: null, description: '', isActive: true,
})

export const MOCK_UNIONS: CooperativeUnion[] = [
  union(1, 'TANECU', 'Tandahimba and Newala Cooperative Union', 'Mtwara', 'Tandahimba, Newala'),
  union(2, 'LINDI MWAMBAO', 'Lindi Mwambao Cooperative Union', 'Lindi', 'Lindi Lulu and Kilwa'),
  union(3, 'CORECU', 'Coast Region Cooperative Union', 'Pwani', 'Pwani'),
  union(4, 'TAMCU', 'Tunduru Agricultural Marketing Cooperative Union', 'Ruvuma', 'Tunduru'),
  union(5, 'TARECU', '', 'Tanga', 'Tanga'),
  { ...union(6, 'MAMCU', 'Masasi and Mtwara Cooperative Union', 'Mtwara', 'Mtwara, Masasi, Nanyumbu'), website: 'https://mamcu.or.tz/' },
  union(7, 'RUNALI', 'Ruangwa, Nachingwea and Liwale Cooperative Union', 'Lindi', 'Ruangwa, Nachingwea, Liwale'),
  union(8, 'SIFACU', 'Singida Farmers Cooperative Union', 'Singida', 'Singida'),
  union(9, 'MOFACU', 'Morogoro Farmers Cooperative Union', 'Morogoro', 'Morogoro'),
  { ...union(10, 'KYECU', 'Kyela Cooperative Union', 'Mbeya', 'Kyela, Mbeya'), website: 'https://kyecultd.co.tz/' },
]

/** Adds (no id) or edits a sample union, checking the name like the backend does. */
export function mockSaveUnion(id: number | null, changes: UnionChanges): CooperativeUnion {
  const name = changes.name.trim().toUpperCase()
  if (MOCK_UNIONS.some(u => u.id !== id && u.name.toUpperCase() === name)) {
    throw new ApiError('A union with this name already exists.', 400)
  }
  const union = { ...changes, name, id: id ?? Math.max(0, ...MOCK_UNIONS.map(u => u.id)) + 1 }
  const index = MOCK_UNIONS.findIndex(u => u.id === id)
  if (index === -1) MOCK_UNIONS.push(union)
  else MOCK_UNIONS[index] = union
  return union
}

export const MOCK_PRODUCTS: CatalogueProduct[] = [
  { id: 1, name: 'Raw Cashew Kernels', category: 'Raw Materials', grade: 'W320', pricePerKg: 8500, availableTonnes: 2450, status: 'AVAILABLE' },
  { id: 2, name: 'Roasted & Salted Kernels', category: 'Processed', grade: 'W240', pricePerKg: 12000, availableTonnes: 1200, status: 'AVAILABLE' },
  { id: 3, name: 'Cashew Butter', category: 'Processed', grade: 'Premium', pricePerKg: 18000, availableTonnes: 450, status: 'AVAILABLE' },
  { id: 4, name: 'Whole Cashew Kernels', category: 'Premium', grade: 'W180', pricePerKg: 15500, availableTonnes: 850, status: 'AVAILABLE' },
  { id: 5, name: 'Cashew Pieces', category: 'By-products', grade: 'Standard', pricePerKg: 4200, availableTonnes: 3100, status: 'AVAILABLE' },
  { id: 6, name: 'Broken Cashew Kernels', category: 'By-products', grade: 'Grade B', pricePerKg: 3800, availableTonnes: 2800, status: 'AVAILABLE' },
]

// Demo edits to the catalogue, kept for the session.
let demoProducts = [...MOCK_PRODUCTS]

export const mockProducts = (): CatalogueProduct[] => demoProducts

export function mockSaveProduct(id: number | null, fields: Omit<CatalogueProduct, 'id'>): CatalogueProduct {
  const product = { ...fields, id: id ?? Math.max(0, ...demoProducts.map(p => p.id)) + 1 }
  demoProducts = id === null ? [...demoProducts, product] : demoProducts.map(p => (p.id === id ? product : p))
  return product
}

export function mockDeleteProduct(id: number): void {
  demoProducts = demoProducts.filter(p => p.id !== id)
}

/** Stands in for a catalogue PDF in the demo. */
export const mockCatalogueFile = () => new Blob(['Sample sales catalogue (demo).'], { type: 'text/plain' })

/** The demo can't read files: any upload previews these rows, as the backend would for a real file. */
export function mockImportAuctions(confirm: boolean): AuctionImportResult {
  const row = (r: number, unionName: string, days: number, venue: string, problems: string[] = []): AuctionImportRow => {
    const union = MOCK_UNIONS.find(u => u.name === unionName)?.id ?? null
    return { row: r, union, unionName, number: 6, date: daysFromToday(days), venue, reference: '', offeredTonnes: null, problems, duplicate: false, ready: problems.length === 0 }
  }
  const rows = [
    row(2, 'TANECU', 17, 'Mchichira, Tandahimba'),
    row(3, 'MAMCU', 18, 'Nanyamba'),
    row(4, 'TANECO', 19, '', ['Union "TANECO" not found. Did you mean TANECU?']),
  ]
  if (!confirm) return { rows, created: 0 }
  for (const r of rows.filter(r => r.ready)) {
    mockSaveAuction(null, { union: r.union ?? 0, number: r.number, reference: '', date: r.date ?? '', venue: r.venue, offeredTonnes: null, status: 'SCHEDULED', soldTonnes: null, highestPrice: null, lowestPrice: null, averagePrice: null, notes: '' }, false)
  }
  return { rows, created: rows.filter(r => r.ready).length }
}

export const mockAuctionTemplate = () =>
  new Blob(['Union,Auction No.,Date,Venue,Their Auction ID,Tonnes on offer\nTANECU,3,14/11/2026,"Mchichira, Tandahimba",TMX-TANECU-RCN-CAT.003,3200\n'], { type: 'text/csv' })

const mockTimetableList: AuctionTimetable[] = [
  { id: 1, title: 'TANECU auction timetable', union: 1, unionName: 'TANECU', season: seasonOf(todayISO()), fileName: 'ratiba-tanecu.pdf', uploadedAt: '2026-10-01T09:00:00+03:00' },
]

export const mockAuctionTimetables = () => [...mockTimetableList]

export function mockAddTimetable(timetable: NewAuctionTimetable): AuctionTimetable {
  const added = {
    id: Math.max(0, ...mockTimetableList.map(t => t.id)) + 1,
    title: timetable.title,
    union: timetable.union,
    unionName: MOCK_UNIONS.find(u => u.id === timetable.union)?.name ?? '',
    season: timetable.season,
    fileName: timetable.file.name,
    uploadedAt: new Date().toISOString(),
  }
  mockTimetableList.unshift(added)
  return added
}

export function mockDeleteTimetable(id: number): void {
  const index = mockTimetableList.findIndex(t => t.id === id)
  if (index !== -1) mockTimetableList.splice(index, 1)
}
