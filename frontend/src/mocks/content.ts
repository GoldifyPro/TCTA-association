import type { Announcement, Bulletin, Exhibition, MemberUpdate } from '../api/types'
import { unsplash } from './images'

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

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  { id: 'ANN-2026-001', title: 'System Maintenance Notice', publishedAt: '2026-09-24', type: 'ALERT' },
  { id: 'ANN-2026-002', title: 'New Member Welcome', publishedAt: '2026-09-20', type: 'INFO' },
  { id: 'ANN-2026-003', title: 'Policy Update', publishedAt: '2026-09-18', type: 'UPDATE' },
]

export const MOCK_MEMBER_UPDATES: MemberUpdate[] = [
  { category: 'Announcement', publishedAt: '2026-09-01', title: 'One-Stop Centre is Open', body: 'The TCTA One-Stop Centre in Mtwara is fully operational for the 2026 cashew season. Members can submit issues through the portal or visit in person.' },
  { category: 'Market Update', publishedAt: '2026-09-01', title: '2026 Season Update', body: 'The 2026 cashew buying season is now underway. Members are advised to keep documentation of all purchases and raise any issues promptly through the One-Stop Centre.' },
  { category: 'Regulatory', publishedAt: '2026-08-01', title: 'Quality Standards Reminder', body: 'Members are reminded of the current quality standards for cashew accepted at TCTA-registered warehouses. Please review the TCB grading specifications for 2026.' },
]

export const MOCK_EXHIBITIONS: Exhibition[] = [
  { id: 'EXH-2026-001', name: 'Tanzania Trade & Commodities Fair 2026', location: 'Dar es Salaam', startDate: '2026-10-15', endDate: '2026-10-18', status: 'UPCOMING', booth: 'A-12', contact: 'TCTA Exhibitions Team', imageUrl: unsplash('1573555657105-47a0bb37c3ea') },
  { id: 'EXH-2026-002', name: 'East African Agribusiness Conference', location: 'Nairobi, Kenya', startDate: '2026-11-22', endDate: '2026-11-24', status: 'UPCOMING', booth: 'Premium Pavilion', contact: 'Regional Affairs Division', imageUrl: unsplash('1741635914985-256817ecba26') },
  { id: 'EXH-2026-003', name: 'Global Nuts & Dried Fruits Expo', location: 'Dubai, UAE', startDate: '2026-12-05', endDate: '2026-12-08', status: 'REGISTRATION_OPEN', booth: 'International Hall', contact: 'Trade & Export Division', imageUrl: unsplash('1710141530542-f792450e736e') },
  { id: 'EXH-2026-004', name: 'African Food & Beverage Summit', location: 'Johannesburg, South Africa', startDate: '2027-01-18', endDate: '2027-01-20', status: 'PLANNING', booth: 'TBD', contact: 'International Relations Team', imageUrl: unsplash('1778079247396-9c0e01c83c8b') },
  { id: 'EXH-2025-012', name: 'Mtwara Regional Business Expo 2025', location: 'Mtwara', startDate: '2025-06-12', endDate: '2025-06-14', status: 'COMPLETED', booth: 'A-5', contact: 'Regional Marketing', imageUrl: unsplash('1744973055006-a1c7dd30da62') },
  { id: 'EXH-2025-011', name: 'Tanzania Export Council Showcase', location: 'Dar es Salaam', startDate: '2025-05-08', endDate: '2025-05-10', status: 'COMPLETED', booth: 'Gold Sponsor', contact: 'Export Development Team', imageUrl: unsplash('1573555657105-47a0bb37c3ea') },
]

// Admin exhibition list in the approved design uses its own sample events.
export const MOCK_ADMIN_EXHIBITIONS: Exhibition[] = [
  { id: 'EXH-2026-001', name: 'East Africa Trade Fair', location: 'Dar es Salaam', startDate: '2026-10-15', endDate: '2026-10-18', status: 'UPCOMING', booth: '', contact: '', imageUrl: '' },
  { id: 'EXH-2026-002', name: 'International Cashew Summit', location: 'Mombasa', startDate: '2026-10-22', endDate: '2026-10-25', status: 'UPCOMING', booth: '', contact: '', imageUrl: '' },
]
