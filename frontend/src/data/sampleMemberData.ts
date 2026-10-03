import { MemberProfile, SalesItem, Certificate, Claim, Payment } from '../types/member'

export const SAMPLE_MEMBER_PROFILE: MemberProfile = {
  id: 'TCTA-MEM-2026-00025',
  businessName: 'Coastal Cashew Traders Ltd',
  status: 'ACTIVE',
  membershipStatus: 'active',
  joinDate: 'January 2026',
  validUntil: '31 December 2026',
  location: 'Mtwara, Tanzania',
  contactPerson: 'Ahmed Hassan',
  businessPhone: '+255 654 321 098',
  businessEmail: 'info@coastalcashew.com',
}

export const SAMPLE_SALES_CATALOGUE: SalesItem[] = [
  { name: 'Raw Cashew Kernels', category: 'Raw Materials', grade: 'W320', price: '8,500', qty: '2,450 MT', status: 'Available' },
  { name: 'Roasted & Salted Kernels', category: 'Processed', grade: 'W240', price: '12,000', qty: '1,200 MT', status: 'Available' },
  { name: 'Cashew Butter', category: 'Processed', grade: 'Premium', price: '18,000', qty: '450 MT', status: 'Available' },
  { name: 'Whole Cashew Kernels', category: 'Premium', grade: 'W180', price: '15,500', qty: '850 MT', status: 'Available' },
  { name: 'Cashew Pieces', category: 'By-products', grade: 'Standard', price: '4,200', qty: '3,100 MT', status: 'Available' },
  { name: 'Broken Cashew Kernels', category: 'By-products', grade: 'Grade B', price: '3,800', qty: '2,800 MT', status: 'Available' },
]

export const SAMPLE_MEMBER_CERTIFICATES: Certificate[] = [
  {
    id: 'CERT-MEMBERSHIP-2026-00025',
    type: 'membership',
    issueDate: '15 Jan 2026',
    expiryDate: '31 Dec 2026',
    status: 'active',
    documentUrl: '/certificates/membership-2026.pdf',
  },
  {
    id: 'CERT-CLEARANCE-2026-00025',
    type: 'clearance',
    issueDate: '20 Jan 2026',
    expiryDate: '31 Dec 2026',
    status: 'active',
    documentUrl: '/certificates/clearance-2026.pdf',
  },
]

export const SAMPLE_MEMBER_CLAIMS: Claim[] = [
  {
    id: 'TCTA-CLM-2026-00001',
    type: 'Quality Issue',
    submitted: '20 September 2026',
    status: 'Under Review',
    description: 'Quality of cashew received did not match expected grading standards.',
  },
]

export const SAMPLE_MEMBER_PAYMENTS: Payment[] = [
  {
    id: 'PAY-2026-001',
    type: 'registration',
    amount: '500,000',
    date: '15 Jan 2026',
    status: 'paid',
    receipt: '/receipts/registration-2026.pdf',
  },
  {
    id: 'PAY-2026-002',
    type: 'annual',
    amount: '250,000',
    date: '20 Jan 2026',
    status: 'paid',
    receipt: '/receipts/annual-2026.pdf',
  },
]

export const SAMPLE_MEMBER_STATISTICS_METRICS = [
  { label: 'Total Sold (MT)', value: '5,500', trend: '+12%', color: '#C9E5D4' },
  { label: 'Total Value (TZS)', value: '52.97M', trend: '+18%', color: '#dbeafe' },
  { label: 'Avg Price/kg', value: '9,630', trend: '+5%', color: '#FEE2E2' },
  { label: 'Transactions', value: '24', trend: '+8%', color: '#FEF3C7' },
  { label: 'Top Association', value: 'MAMCU LTD', trend: '420 MT', color: '#C9E5D4' },
  { label: 'Sales Trend', value: '+12%', trend: 'Upward', color: '#D1F4E8' },
  { label: 'Price Range', value: '8,100-8,800', trend: 'TZS/kg', color: '#FCE7D9' },
  { label: 'Avg Qty/Transaction', value: '229 MT', trend: '+3%', color: '#E8D7F1' },
  { label: 'Best Selling Day', value: '22 Sep 2026', trend: '420 MT', color: '#D0E8F2' },
]

export const SAMPLE_MEMBER_QUANTITY_SOLD = [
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

export const SAMPLE_MEMBER_COOPERATIVE_UNIONS = [
  { name: 'TANECU', location: 'Tandaimba, Newala', members: '450' },
  { name: 'LINDI MWAMBAO', location: 'Lindi Lulu and Kilwa', members: '380' },
  { name: 'CORECU', location: 'Pwani', members: '520' },
  { name: 'TAMCU', location: 'Tunduru', members: '310' },
  { name: 'TARECU', location: 'Tanga', members: '420' },
  { name: 'MAMCU', location: 'Mtwara Masasu', members: '560' },
]

export const SAMPLE_MEMBER_ONGOING_AUCTIONS = [
  { id: 'AUC-2026-001', product: 'Raw Cashew Kernels (W320)', qty: '500 MT', currentBid: '8,200 TZS/kg', bids: '14', timeLeft: '2h 45m', image: '1573555657105-47a0bb37c3ea' },
  { id: 'AUC-2026-002', product: 'Roasted Cashews Premium', qty: '200 MT', currentBid: '11,800 TZS/kg', bids: '8', timeLeft: '5h 30m', image: '1741635914985-256817ecba26' },
]

export const SAMPLE_MEMBER_UPCOMING_AUCTIONS = [
  { association: 'Mtwara Cashew Traders Association', day: 'Monday', date: '28 September 2026' },
  { association: 'Coastal Cashew Exporters', day: 'Wednesday', date: '30 September 2026' },
  { association: 'Southern Region Producers Union', day: 'Sunday', date: '5 October 2026' },
  { association: 'Tanzanian Cashew Cooperative', day: 'Sunday', date: '12 October 2026' },
  { association: 'Lindi District Traders Group', day: 'Saturday', date: '18 October 2026' },
]

export const SAMPLE_MEMBER_AUCTION_HISTORY = [
  { id: 'AUC-2026-PLT-001', association: 'Mtwara Cashew Traders Association', qty: '400 MT', result: 'Sold', finalPrice: '8,150 TZS/kg', date: '15 Sep 2026' },
  { id: 'AUC-2026-PLT-002', association: 'Coastal Cashew Exporters', qty: '250 MT', result: 'Sold', finalPrice: '11,900 TZS/kg', date: '10 Sep 2026' },
  { id: 'AUC-2026-PLT-003', association: 'Southern Region Producers Union', qty: '600 MT', result: 'Sold', finalPrice: '4,300 TZS/kg', date: '05 Sep 2026' },
]
