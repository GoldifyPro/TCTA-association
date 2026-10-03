import { Trader, Auction, CooperativeUnion, QuantitySoldRow } from '../types/admin'

export const SAMPLE_TRADERS: Trader[] = [
  { name: 'Coastal Cashew Traders Ltd', id: 'TCTA-MEM-2026-00025', contact: 'Ahmed Hassan', phone: '+255 654 321 098', location: 'Mtwara', status: 'ACTIVE', date: '15 Jan 2026' },
  { name: 'Premium Foods Inc', id: 'TCTA-MEM-2026-00024', contact: 'Fatima Mohamed', phone: '+255 765 432 109', location: 'Dar es Salaam', status: 'ACTIVE', date: '12 Jan 2026' },
  { name: 'Global Traders Ltd', id: 'TCTA-MEM-2026-00023', contact: 'John Mwale', phone: '+255 876 543 210', location: 'Lindi', status: 'ACTIVE', date: '08 Dec 2025' },
  { name: 'Southern Region Producers', id: 'TCTA-MEM-2026-00022', contact: 'Sophia Kipchoge', phone: '+255 654 789 012', location: 'Mtwara', status: 'ACTIVE', date: '05 Dec 2025' },
  { name: 'Tanzanian Cashew Cooperative', id: 'TCTA-MEM-2026-00021', contact: 'David Khambi', phone: '+255 765 890 123', location: 'Lindi', status: 'PENDING', date: '28 Nov 2025' },
  { name: 'Lindi District Traders Group', id: 'TCTA-MEM-2026-00020', contact: 'Grace Mwangi', phone: '+255 876 901 234', location: 'Lindi', status: 'ACTIVE', date: '22 Nov 2025' },
  { name: 'Mtwara Exporters Union', id: 'TCTA-MEM-2026-00019', contact: 'Hassan Ali', phone: '+255 654 012 345', location: 'Mtwara', status: 'ACTIVE', date: '18 Nov 2025' },
  { name: 'East Coast Commodities', id: 'TCTA-MEM-2026-00018', contact: 'Elizabeth Nyerere', phone: '+255 765 123 456', location: 'Dar es Salaam', status: 'ACTIVE', date: '10 Nov 2025' },
]

export const SAMPLE_ONGOING_AUCTIONS: Auction[] = [
  { id: 'AUC-2026-001', product: 'Raw Cashew Kernels (W320)', qty: '500 MT', current: '8,200 TZS/kg', bids: '14', time: '2h 45m', img: '1573555657105-47a0bb37c3ea' },
  { id: 'AUC-2026-002', product: 'Roasted Cashews Premium', qty: '200 MT', current: '11,800 TZS/kg', bids: '8', time: '5h 30m', img: '1741635914985-256817ecba26' },
]

export const SAMPLE_UPCOMING_AUCTIONS: Auction[] = [
  { association: 'Mtwara Cashew Traders Association', day: 'Monday', date: '28 September 2026' },
  { association: 'Coastal Cashew Exporters', day: 'Wednesday', date: '30 September 2026' },
  { association: 'Southern Region Producers Union', day: 'Sunday', date: '5 October 2026' },
  { association: 'Tanzanian Cashew Cooperative', day: 'Sunday', date: '12 October 2026' },
  { association: 'Lindi District Traders Group', day: 'Saturday', date: '18 October 2026' },
]

export const SAMPLE_AUCTION_HISTORY: Auction[] = [
  { id: 'AUC-2026-PLT-001', association: 'Mtwara Cashew Traders Association', qty: '400 MT', result: 'Sold', finalPrice: '8,150 TZS/kg', date: '15 Sep 2026' },
  { id: 'AUC-2026-PLT-002', association: 'Coastal Cashew Exporters', qty: '250 MT', result: 'Sold', finalPrice: '11,900 TZS/kg', date: '10 Sep 2026' },
  { id: 'AUC-2026-PLT-003', association: 'Southern Region Producers Union', qty: '600 MT', result: 'Sold', finalPrice: '4,300 TZS/kg', date: '05 Sep 2026' },
]

export const SAMPLE_COOPERATIVE_UNIONS: CooperativeUnion[] = [
  { name: 'TANECU', location: 'Tandaimba, Newala', members: '450' },
  { name: 'LINDI MWAMBAO', location: 'Lindi Lulu and Kilwa', members: '380' },
  { name: 'CORECU', location: 'Pwani', members: '520' },
  { name: 'TAMCU', location: 'Tunduru', members: '310' },
  { name: 'TARECU', location: 'Tanga', members: '420' },
  { name: 'MAMCU', location: 'Mtwara Masasu', members: '560' },
  { name: 'RUNALI', location: 'Rwangwa, Nachingwea, Liwale', members: '480' },
  { name: 'SIFACU', location: 'Singida', members: '350' },
  { name: 'MOFACU', location: 'Morogoro', members: '390' },
  { name: 'KYECU', location: 'Mbeya', members: '410' },
]

export const SAMPLE_QUANTITY_SOLD: QuantitySoldRow[] = [
  { association: 'TANECU LMT', volume: '450', price: '8,500', sold: '320', totalValue: '2,720,000', remaining: '130', day: '15 Sep 2026' },
  { association: 'LINDI MWAMBAO LMT', volume: '380', price: '8,200', sold: '280', totalValue: '2,296,000', remaining: '100', day: '18 Sep 2026' },
  { association: 'CORECU LMT', volume: '520', price: '8,800', sold: '380', totalValue: '3,344,000', remaining: '140', day: '20 Sep 2026' },
  { association: 'TAMCU LMT', volume: '310', price: '8,100', sold: '210', totalValue: '1,701,000', remaining: '100', day: '12 Sep 2026' },
  { association: 'TARECU LMT', volume: '420', price: '8,600', sold: '290', totalValue: '2,494,000', remaining: '130', day: '17 Sep 2026' },
  { association: 'MAMCU LMT', volume: '560', price: '8,700', sold: '420', totalValue: '3,654,000', remaining: '140', day: '22 Sep 2026' },
  { association: 'RUNALI LMT', volume: '480', price: '8,400', sold: '350', totalValue: '2,940,000', remaining: '130', day: '19 Sep 2026' },
  { association: 'SIFACU LMT', volume: '350', price: '8,300', sold: '240', totalValue: '1,992,000', remaining: '110', day: '14 Sep 2026' },
  { association: 'MOFACU LMT', volume: '390', price: '8,600', sold: '270', totalValue: '2,322,000', remaining: '120', day: '16 Sep 2026' },
  { association: 'KYECU LMT', volume: '410', price: '8,200', sold: '300', totalValue: '2,460,000', remaining: '110', day: '21 Sep 2026' },
]

export const SAMPLE_STATISTICS_METRICS = [
  { label: 'Total Sold (MT)', value: '5,500', trend: '+12%', color: '#C9E5D4' },
  { label: 'Total Value (TZS)', value: '52.97M', trend: '+18%', color: '#dbeafe' },
  { label: 'Avg Price/kg', value: '9,630', trend: '+5%', color: '#FEE2E2' },
  { label: 'Transactions', value: '24', trend: '+8%', color: '#FEF3C7' },
  { label: 'Top Association', value: 'MAMCU LTD', trend: '420 MT', color: '#C9E5D4' },
  { label: 'Sales Trend', value: '+12%', trend: 'Upward', color: '#D1F4E8' },
  { label: 'Price Range', value: '8,100-8,800', trend: 'TZS/kg', color: '#FCE7D9' },
  { label: 'Avg Qty/Transaction', value: '229 MT', trend: '+3%', color: '#E8D7F1' },
  { label: 'Best Selling Day', value: '22 Sep 2026', trend: '420 MT', color: '#D0E8F2' },
  { label: 'Total Members', value: '4,270', trend: '+15%', color: '#dbeafe' },
  { label: 'Member Activity Rate', value: '87%', trend: '+5%', color: '#FEF3C7' },
  { label: 'Remaining Inventory', value: '1,210 MT', trend: '-8%', color: '#FEE2E2' },
]
