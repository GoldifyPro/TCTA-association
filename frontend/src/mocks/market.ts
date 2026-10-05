import { ApiError } from '../api/client'
import type {
  CatalogueProduct,
  CompletedAuction,
  CooperativeUnion,
  OngoingAuction,
  UnionChanges,
  UnionSales,
  UpcomingAuction,
} from '../api/types'
import { unsplash } from './images'

const endsIn = (hours: number, minutes: number) =>
  new Date(Date.now() + (hours * 60 + minutes) * 60_000).toISOString()

export const MOCK_ONGOING_AUCTIONS: OngoingAuction[] = [
  { id: 'AUC-2026-001', productName: 'Raw Cashew Kernels (W320)', quantityTonnes: 500, currentBidPerKg: 8200, bidCount: 14, endsAt: endsIn(2, 45), imageUrl: unsplash('1573555657105-47a0bb37c3ea') },
  { id: 'AUC-2026-002', productName: 'Roasted Cashews Premium', quantityTonnes: 200, currentBidPerKg: 11800, bidCount: 8, endsAt: endsIn(5, 30), imageUrl: unsplash('1741635914985-256817ecba26') },
]

export const MOCK_UPCOMING_AUCTIONS: UpcomingAuction[] = [
  { association: 'Mtwara Cashew Traders Association', startsAt: '2026-09-28' },
  { association: 'Coastal Cashew Exporters', startsAt: '2026-09-30' },
  { association: 'Southern Region Producers Union', startsAt: '2026-10-05' },
  { association: 'Tanzanian Cashew Cooperative', startsAt: '2026-10-12' },
  { association: 'Lindi District Traders Group', startsAt: '2026-10-18' },
]

export const MOCK_COMPLETED_AUCTIONS: CompletedAuction[] = [
  { id: 'AUC-2026-PLT-001', association: 'Mtwara Cashew Traders Association', quantityTonnes: 400, finalPricePerKg: 8150, result: 'SOLD', closedAt: '2026-09-15' },
  { id: 'AUC-2026-PLT-002', association: 'Coastal Cashew Exporters', quantityTonnes: 250, finalPricePerKg: 11900, result: 'SOLD', closedAt: '2026-09-10' },
  { id: 'AUC-2026-PLT-003', association: 'Southern Region Producers Union', quantityTonnes: 600, finalPricePerKg: 4300, result: 'SOLD', closedAt: '2026-09-05' },
]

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

export const MOCK_UNION_SALES: UnionSales[] = [
  { unionName: 'TANECU LTD', volumeTonnes: 450, pricePerKg: 8500, soldTonnes: 320, totalValueTzs: 2720000, remainingTonnes: 130, saleDate: '2026-09-15' },
  { unionName: 'LINDI MWAMBAO LTD', volumeTonnes: 380, pricePerKg: 8200, soldTonnes: 280, totalValueTzs: 2296000, remainingTonnes: 100, saleDate: '2026-09-18' },
  { unionName: 'CORECU LTD', volumeTonnes: 520, pricePerKg: 8800, soldTonnes: 380, totalValueTzs: 3344000, remainingTonnes: 140, saleDate: '2026-09-20' },
  { unionName: 'TAMCU LTD', volumeTonnes: 310, pricePerKg: 8100, soldTonnes: 210, totalValueTzs: 1701000, remainingTonnes: 100, saleDate: '2026-09-12' },
  { unionName: 'TARECU LTD', volumeTonnes: 420, pricePerKg: 8600, soldTonnes: 290, totalValueTzs: 2494000, remainingTonnes: 130, saleDate: '2026-09-17' },
  { unionName: 'MAMCU LTD', volumeTonnes: 560, pricePerKg: 8700, soldTonnes: 420, totalValueTzs: 3654000, remainingTonnes: 140, saleDate: '2026-09-22' },
  { unionName: 'RUNALI LTD', volumeTonnes: 480, pricePerKg: 8400, soldTonnes: 350, totalValueTzs: 2940000, remainingTonnes: 130, saleDate: '2026-09-19' },
  { unionName: 'SIFACU LTD', volumeTonnes: 350, pricePerKg: 8300, soldTonnes: 240, totalValueTzs: 1992000, remainingTonnes: 110, saleDate: '2026-09-14' },
  { unionName: 'MOFACU LTD', volumeTonnes: 390, pricePerKg: 8600, soldTonnes: 270, totalValueTzs: 2322000, remainingTonnes: 120, saleDate: '2026-09-16' },
  { unionName: 'KYECU LTD', volumeTonnes: 410, pricePerKg: 8200, soldTonnes: 300, totalValueTzs: 2460000, remainingTonnes: 110, saleDate: '2026-09-21' },
]

export const MOCK_PRODUCTS: CatalogueProduct[] = [
  { name: 'Raw Cashew Kernels', category: 'Raw Materials', grade: 'W320', pricePerKg: 8500, availableTonnes: 2450, status: 'AVAILABLE' },
  { name: 'Roasted & Salted Kernels', category: 'Processed', grade: 'W240', pricePerKg: 12000, availableTonnes: 1200, status: 'AVAILABLE' },
  { name: 'Cashew Butter', category: 'Processed', grade: 'Premium', pricePerKg: 18000, availableTonnes: 450, status: 'AVAILABLE' },
  { name: 'Whole Cashew Kernels', category: 'Premium', grade: 'W180', pricePerKg: 15500, availableTonnes: 850, status: 'AVAILABLE' },
  { name: 'Cashew Pieces', category: 'By-products', grade: 'Standard', pricePerKg: 4200, availableTonnes: 3100, status: 'AVAILABLE' },
  { name: 'Broken Cashew Kernels', category: 'By-products', grade: 'Grade B', pricePerKg: 3800, availableTonnes: 2800, status: 'AVAILABLE' },
]
