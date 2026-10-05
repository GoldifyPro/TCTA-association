import type { Bulletin } from '../api/types'

export const MOCK_BULLETINS: Bulletin[] = [
  { id: 'MB-2026-09', title: 'September Market Update: Cashew Prices Stabilize', publishedAt: '2026-09-25', category: 'Market Update', status: 'PUBLISHED', content: 'Global cashew kernel prices have stabilized around the 9,500-10,000 TZS/kg range. Demand from Asian markets remains strong with increased orders from Vietnam and India for processing. Local exports are expected to increase by 15% in Q4.' },
  { id: 'MB-2026-08', title: 'New Export Regulations: Documentation Requirements', publishedAt: '2026-09-18', category: 'Regulatory', status: 'PUBLISHED', content: 'The Tanzania Bureau of Standards has updated export documentation requirements effective October 1, 2026. All cashew shipments must now include QR-coded certificates and digital traceability records. Members are advised to prepare their documentation systems accordingly.' },
  { id: 'MB-2026-07', title: 'Member Opportunity: Bulk Purchase Agreement Available', publishedAt: '2026-09-10', category: 'Opportunity', status: 'PUBLISHED', content: 'A major European distributor is seeking bulk cashew kernels for the 2026-2027 season. Interested members can register through the TCTA portal. Minimum order: 100 MT. Price negotiations scheduled for October 15-17, 2026 in Dar es Salaam.' },
  { id: 'MB-2026-06', title: 'Quality Standards Reminder: Grade W320 Specifications', publishedAt: '2026-09-05', category: 'Standards', status: 'PUBLISHED', content: 'Reminder: Grade W320 cashew kernels must have moisture content below 5% and foreign matter not exceeding 2%. Recent quality checks revealed some batches failing these standards. Please review your processing procedures to ensure compliance and avoid shipment rejections.' },
  { id: 'MB-2026-05', title: 'Training Alert: Post-Harvest Management Workshop', publishedAt: '2026-08-28', category: 'Training', status: 'PUBLISHED', content: 'Free post-harvest management training for TCTA members scheduled for September 3-5, 2026 at the TCTA Training Centre in Mtwara. Learn best practices for cashew storage, quality control, and moisture management. Lunch provided. Register at the One-Stop Centre.' },
  { id: 'MB-2026-04', title: 'Currency Update: Tanzanian Shilling Trends and Impact', publishedAt: '2026-08-20', category: 'Market Update', status: 'PUBLISHED', content: 'The TZS has strengthened against major currencies, improving export margins for cashew traders. Current rates: 1 USD = 2,610 TZS. This trend is expected to continue through Q4 2026. Lock in favorable exchange rates with your banks now.' },
]

// Admin bulletin list in the approved design uses its own sample titles.
export const MOCK_ADMIN_BULLETINS: Bulletin[] = [
  { id: 'BULL-2026-001', title: 'September Market Update', publishedAt: '2026-09-25', category: 'Market Update', status: 'PUBLISHED', content: '' },
  { id: 'BULL-2026-002', title: 'Upcoming Auction Schedule', publishedAt: '2026-09-20', category: 'Market Update', status: 'PUBLISHED', content: '' },
  { id: 'BULL-2026-003', title: 'Price Trend Analysis', publishedAt: '2026-09-15', category: 'Market Update', status: 'DRAFT', content: '' },
]

