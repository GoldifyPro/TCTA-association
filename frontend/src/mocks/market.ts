import type {
  CatalogueProduct,
  CompletedAuction,
  CooperativeUnion,
  OngoingAuction,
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

export const MOCK_UNIONS: CooperativeUnion[] = [
  { name: 'TANECU', location: 'Tandaimba, Newala', memberCount: 450 },
  { name: 'LINDI MWAMBAO', location: 'Lindi Lulu and Kilwa', memberCount: 380 },
  { name: 'CORECU', location: 'Pwani', memberCount: 520 },
  { name: 'TAMCU', location: 'Tunduru', memberCount: 310 },
  { name: 'TARECU', location: 'Tanga', memberCount: 420 },
  { name: 'MAMCU', location: 'Mtwara Masasu', memberCount: 560 },
  { name: 'RUNALI', location: 'Rwangwa, Nachingwea, Liwale', memberCount: 480 },
  { name: 'SIFACU', location: 'Singida', memberCount: 350 },
  { name: 'MOFACU', location: 'Morogoro', memberCount: 390 },
  { name: 'KYECU', location: 'Mbeya', memberCount: 410 },
]

export const MOCK_UNION_SALES: UnionSales[] = [
  { unionName: 'TANECU LMT', volumeTonnes: 450, pricePerKg: 8500, soldTonnes: 320, totalValueTzs: 2720000, remainingTonnes: 130, saleDate: '2026-09-15' },
  { unionName: 'LINDI MWAMBAO LMT', volumeTonnes: 380, pricePerKg: 8200, soldTonnes: 280, totalValueTzs: 2296000, remainingTonnes: 100, saleDate: '2026-09-18' },
  { unionName: 'CORECU LMT', volumeTonnes: 520, pricePerKg: 8800, soldTonnes: 380, totalValueTzs: 3344000, remainingTonnes: 140, saleDate: '2026-09-20' },
  { unionName: 'TAMCU LMT', volumeTonnes: 310, pricePerKg: 8100, soldTonnes: 210, totalValueTzs: 1701000, remainingTonnes: 100, saleDate: '2026-09-12' },
  { unionName: 'TARECU LMT', volumeTonnes: 420, pricePerKg: 8600, soldTonnes: 290, totalValueTzs: 2494000, remainingTonnes: 130, saleDate: '2026-09-17' },
  { unionName: 'MAMCU LMT', volumeTonnes: 560, pricePerKg: 8700, soldTonnes: 420, totalValueTzs: 3654000, remainingTonnes: 140, saleDate: '2026-09-22' },
  { unionName: 'RUNALI LMT', volumeTonnes: 480, pricePerKg: 8400, soldTonnes: 350, totalValueTzs: 2940000, remainingTonnes: 130, saleDate: '2026-09-19' },
  { unionName: 'SIFACU LMT', volumeTonnes: 350, pricePerKg: 8300, soldTonnes: 240, totalValueTzs: 1992000, remainingTonnes: 110, saleDate: '2026-09-14' },
  { unionName: 'MOFACU LMT', volumeTonnes: 390, pricePerKg: 8600, soldTonnes: 270, totalValueTzs: 2322000, remainingTonnes: 120, saleDate: '2026-09-16' },
  { unionName: 'KYECU LMT', volumeTonnes: 410, pricePerKg: 8200, soldTonnes: 300, totalValueTzs: 2460000, remainingTonnes: 110, saleDate: '2026-09-21' },
]

export const MOCK_PRODUCTS: CatalogueProduct[] = [
  { name: 'Raw Cashew Kernels', category: 'Raw Materials', grade: 'W320', pricePerKg: 8500, availableTonnes: 2450, status: 'AVAILABLE' },
  { name: 'Roasted & Salted Kernels', category: 'Processed', grade: 'W240', pricePerKg: 12000, availableTonnes: 1200, status: 'AVAILABLE' },
  { name: 'Cashew Butter', category: 'Processed', grade: 'Premium', pricePerKg: 18000, availableTonnes: 450, status: 'AVAILABLE' },
  { name: 'Whole Cashew Kernels', category: 'Premium', grade: 'W180', pricePerKg: 15500, availableTonnes: 850, status: 'AVAILABLE' },
  { name: 'Cashew Pieces', category: 'By-products', grade: 'Standard', pricePerKg: 4200, availableTonnes: 3100, status: 'AVAILABLE' },
  { name: 'Broken Cashew Kernels', category: 'By-products', grade: 'Grade B', pricePerKg: 3800, availableTonnes: 2800, status: 'AVAILABLE' },
]
