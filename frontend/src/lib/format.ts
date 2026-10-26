import type {
  ContactSubject,
  NewsCategory,
  ApplicationDocumentKind,
  ApplicationStatus,
  AuctionStatus,
  ClaimStatus,
  ClaimType,
  DocumentStatus,
  EventType,
  ISODate,
  ISODateTime,
  PaymentStatus,
  PaymentType,
  ProductStatus,
  ReceiptMethod,
  ReceiptStatus,
  StaffRole,
  StaffStatus,
  TraderStatus,
} from '../api/types'

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Parsed by hand rather than with `new Date(iso)` so a date never shifts with the viewer's timezone.
function parseDate(iso: ISODate) {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month, day }
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/** `2026-09-05` → `05 Sep 2026` */
export function formatDateShort(iso: ISODate): string {
  const { year, month, day } = parseDate(iso)
  return `${pad2(day)} ${MONTHS_SHORT[month - 1]} ${year}`
}

/** `2026-09-05` → `5 September 2026` */
export function formatDateLong(iso: ISODate): string {
  const { year, month, day } = parseDate(iso)
  return `${day} ${MONTHS_LONG[month - 1]} ${year}`
}

/** `2026-09-05` → `September 2026` */
export function formatMonthYear(iso: ISODate): string {
  const { year, month } = parseDate(iso)
  return `${MONTHS_LONG[month - 1]} ${year}`
}

/** `2026-09-28` → `Monday` */
export function formatWeekday(iso: ISODate): string {
  const { year, month, day } = parseDate(iso)
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
}

/** Same month: `15-18 Oct 2026`; otherwise both dates in full. */
export function formatDateRange(start: ISODate, end: ISODate): string {
  const s = parseDate(start)
  const e = parseDate(end)
  if (s.year === e.year && s.month === e.month) {
    return `${pad2(s.day)}-${pad2(e.day)} ${MONTHS_SHORT[s.month - 1]} ${s.year}`
  }
  return `${formatDateShort(start)} - ${formatDateShort(end)}`
}

/** The same day a year later: `2026-12-31` → `2027-12-31` (29 February → 28 February). */
export function sameDayNextYear(iso: ISODate): ISODate {
  const { year, month, day } = parseDate(iso)
  return `${year + 1}-${pad2(month)}-${pad2(month === 2 && day === 29 ? 28 : day)}`
}

/** `2026-09-22T10:15:00+03:00` → `22 Sep 2026, 10:15`, in the time the server recorded (Tanzania), not the viewer's. */
export function formatDateTime(iso: ISODateTime): string {
  return `${formatDateShort(iso.slice(0, 10))}, ${iso.slice(11, 16)}`
}

/** `8500` → `8,500` */
export function formatNumber(n: number): string {
  return n.toLocaleString('en-US')
}

/** `52965000000` → `52.97B`, `4500000` → `4.50M`; smaller numbers as `formatNumber`. */
export function formatCompact(n: number): string {
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(2)}B`
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  return formatNumber(n)
}

/** `2025-11` → `Nov` */
export const formatMonthShort = (month: string) => MONTHS_SHORT[Number(month.slice(5, 7)) - 1]

/** `500` → `500 MT` */
export const formatTonnes = (n: number) => `${formatNumber(n)} MT`

/** `8200` → `8,200 TZS/kg` */
export const formatPricePerKg = (n: number) => `${formatNumber(n)} TZS/kg`

/** `2000000` → `TZS 2,000,000` */
export const formatTzs = (n: number) => `TZS ${formatNumber(n)}`

/** `Coastal Cashew Traders Ltd` → `CC` */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('')
}

export const MEMBER_STATUS_LABELS: Record<TraderStatus, string> = {
  ACTIVE: 'Active Member',
  PENDING: 'Pending Approval',
  INACTIVE: 'Inactive Member',
  SUSPENDED: 'Suspended Member',
  BLOCKED: 'Blocked Member',
}

export const CLAIM_TYPE_LABELS: Record<ClaimType, string> = {
  QUALITY_ISSUE: 'Quality Issue',
  QUANTITY_SHORTAGE: 'Quantity Shortage',
  FRAUD: 'Fraud',
  WAREHOUSE_OPERATOR_ISSUE: 'Warehouse Operator Issue',
  POST_PURCHASE_ISSUE: 'Post-Purchase Issue',
  OTHER: 'Other',
}

export const CLAIM_STATUS_ORDER: ClaimStatus[] = ['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED']

export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
}

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  TCTA_NEWS: 'TCTA News',
  CASHEW_INDUSTRY: 'Cashew Industry',
  MARKET_UPDATE: 'Market Updates',
  REGULATORY: 'Regulatory',
}

export const CONTACT_SUBJECT_LABELS: Record<ContactSubject, string> = {
  MEMBERSHIP: 'Membership Enquiry',
  MEMBER_SUPPORT: 'Member Support',
  ONE_STOP_CENTRE: 'One-Stop Centre',
  GENERAL: 'General Enquiry',
  OTHER: 'Other',
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  MEMBER_MEETING: 'Member Meeting',
  TRAINING: 'Training',
  INDUSTRY_EVENT: 'Industry Event',
  TCTA_MEETING: 'TCTA Meeting',
  EXHIBITION: 'Exhibition',
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  SUBMITTED: 'Pending Review',
  APPROVED: 'Awaiting Payment',
  REJECTED: 'Rejected',
  ACTIVATED: 'Activated',
}

export const RECEIPT_METHOD_LABELS: Record<ReceiptMethod, string> = {
  BANK: 'Bank deposit / transfer',
  MPESA: 'M-Pesa',
  TIGO_PESA: 'Mixx by Yas (Tigo Pesa)',
  AIRTEL_MONEY: 'Airtel Money',
  HALOPESA: 'HaloPesa',
  OTHER: 'Other',
}

export const RECEIPT_STATUS_LABELS: Record<ReceiptStatus, string> = {
  SUBMITTED: 'Waiting for confirmation',
  CONFIRMED: 'Confirmed',
  REJECTED: 'Rejected',
}

export const APPLICATION_DOCUMENT_LABELS: Record<ApplicationDocumentKind, string> = {
  CERT: 'Certificate of Registration',
  TIN: 'TIN Certificate',
  LICENSE: 'Business License',
  DIRECTOR_ID: 'Director Identification Document',
  OTHER: 'Other Relevant Documents',
}

export const AUCTION_STATUS_LABELS: Record<AuctionStatus, string> = {
  SCHEDULED: 'Scheduled',
  SOLD: 'Sold',
  UNSOLD: 'Not sold',
  CANCELLED: 'Cancelled',
}

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  AVAILABLE: 'Available',
  OUT_OF_STOCK: 'Out of Stock',
}

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  UPLOADED: 'Uploaded',
  MISSING: 'Missing',
}

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  REGISTRATION_FEE: 'Registration Fee',
  ANNUAL_FEE: 'Annual Membership Fee',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Pending',
  SUCCESS: 'Paid',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
}

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  EDITOR: 'Editor',
}

export const STAFF_STATUS_LABELS: Record<StaffStatus, string> = {
  ACTIVE: 'Active',
  REVOKED: 'Revoked',
}

/** Today's date in the viewer's timezone as `YYYY-MM-DD`. */
/** The cashew season a date falls in; seasons start in July (10 Nov 2025 and 5 Jan 2026 are both 2025/26). */
export function seasonOf(iso: ISODate): string {
  const start = Number(iso.slice(0, 4)) - (Number(iso.slice(5, 7)) < 7 ? 1 : 0)
  return `${start}/${String((start + 1) % 100).padStart(2, '0')}`
}

export function todayISO(now = new Date()): ISODate {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
}

/** Whole days from one `YYYY-MM-DD` date to another (by the calendar, so no timezone shift). */
export function daysBetween(from: ISODate, to: ISODate): number {
  const day = (iso: ISODate) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)))
  return Math.round((day(to) - day(from)) / 86_400_000)
}

/** Now in the viewer's timezone with its offset, e.g. `2026-10-05T14:30:00+03:00`. */
export function nowISODateTime(now = new Date()): ISODateTime {
  const offset = -now.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map(pad2).join(':')
  return `${todayISO(now)}T${time}${sign}${pad2(Math.floor(Math.abs(offset) / 60))}:${pad2(Math.abs(offset) % 60)}`
}
