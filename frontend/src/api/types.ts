// Shapes the frontend expects from the backend API. Values are raw (numbers,
// ISO dates, enum codes); formatting for display lives in src/lib/format.ts.

/** Calendar date, `YYYY-MM-DD`. */
export type ISODate = string
/** Timestamp, ISO 8601 with timezone. */
export type ISODateTime = string

// ── Auth ─────────────────────────────────────────────────

export type UserRole = 'MEMBER' | 'ADMIN'

export interface AuthUser {
  email: string
  name: string
  role: UserRole
  /** Signed in with a temporary password; the member is asked to choose their own first. */
  mustChangePassword?: boolean
}

/** Response of `POST /api/auth/login/` with body `{ email, password }`. */
export interface Session {
  user: AuthUser
  accessToken: string
  refreshToken: string
}

// ── Traders ──────────────────────────────────────────────

/** Only ACTIVE members can sign in. BLOCKED (expelled) cannot be undone from the dashboard. */
export type TraderStatus = 'ACTIVE' | 'PENDING' | 'INACTIVE' | 'SUSPENDED' | 'BLOCKED'

export interface Trader {
  memberId: string
  businessName: string
  contactPerson: string
  phone: string
  location: string
  status: TraderStatus
  joinDate: ISODate
  /** Last day of the membership; earlier than today means it has expired. */
  validUntil: ISODate
}

/** One member as the admin's member modal shows it (`GET /api/traders/{memberId}/`). */
export interface MemberDetail {
  memberId: string
  businessName: string
  contactPerson: string
  phone: string
  /** Also the member's login. */
  email: string
  address: string
  location: string
  region: string
  country: string
  status: TraderStatus
  validUntil: ISODate
  joinDate: ISODate
  approvalDate: ISODate | null
  lastLogin: ISODateTime | null
  claims: { total: number; open: number }
  /** Status, validity and password-reset changes, oldest first. */
  history: MemberHistoryEntry[]
}

export interface MemberHistoryEntry {
  at: ISODateTime
  author: string
  field: 'STATUS' | 'VALID_UNTIL' | 'PASSWORD'
  oldValue: string
  newValue: string
  /** Why the member was blocked (required then), or a note such as "Changed in Django admin." */
  reason: string
}

/** Body of `PATCH /api/traders/{memberId}/` (admins); the response is the updated `MemberDetail`. */
export type MemberChanges = Pick<
  MemberDetail,
  'businessName' | 'contactPerson' | 'phone' | 'email' | 'address' | 'location' | 'region' | 'country' | 'status' | 'validUntil'
> & {
  /** Required when changing the status to BLOCKED. */
  blockReason?: string
}

/** The signed-in member's own record (`GET /api/traders/me/`). */
export interface MemberProfile {
  memberId: string
  businessName: string
  status: TraderStatus
  season: number
  validUntil: ISODate
  location: string
  country: string
  joinDate: ISODate
}

export type VerificationStatus = 'VERIFIED' | 'PENDING'

export interface TraderVerification {
  memberId: string
  businessName: string
  documentsSubmitted: number
  documentsRequired: number
  status: VerificationStatus
  verifiedAt: ISODate | null
}

export type DocumentStatus = 'UPLOADED' | 'MISSING'

export interface MemberDocument {
  name: string
  fileName: string
  status: DocumentStatus
}

// ── Auctions & market ────────────────────────────────────

export interface OngoingAuction {
  id: string
  productName: string
  quantityTonnes: number
  currentBidPerKg: number
  bidCount: number
  endsAt: ISODateTime
  imageUrl: string
}

export interface UpcomingAuction {
  association: string
  startsAt: ISODate
}

export type AuctionResult = 'SOLD' | 'UNSOLD'

export interface CompletedAuction {
  id: string
  association: string
  quantityTonnes: number
  finalPricePerKg: number
  result: AuctionResult
  closedAt: ISODate
}

export interface CooperativeUnion {
  name: string
  location: string
  memberCount: number
}

export interface UnionSales {
  unionName: string
  volumeTonnes: number
  pricePerKg: number
  soldTonnes: number
  totalValueTzs: number
  remainingTonnes: number
  saleDate: ISODate
}

export type ProductStatus = 'AVAILABLE' | 'OUT_OF_STOCK'

export interface CatalogueProduct {
  name: string
  category: string
  grade: string
  pricePerKg: number
  availableTonnes: number
  status: ProductStatus
}

// ── Claims ───────────────────────────────────────────────

export type ClaimType =
  | 'QUALITY_ISSUE'
  | 'QUANTITY_SHORTAGE'
  | 'FRAUD'
  | 'WAREHOUSE_OPERATOR_ISSUE'
  | 'POST_PURCHASE_ISSUE'
  | 'OTHER'

export type ClaimStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'IN_PROGRESS' | 'RESOLVED'

export interface Claim {
  id: string
  memberId: string
  memberName: string
  type: ClaimType
  status: ClaimStatus
  description: string
  details: string
  /** Evidence uploaded when the claim was lodged. */
  attachments: ClaimAttachment[]
  /** The conversation the member sees (TCTA's responses and the member's replies), oldest first. */
  messages: ClaimMessage[]
  /** TCTA has written since the member last opened My Claims. */
  hasNewResponse: boolean
  submittedAt: ISODate
}

/** A file on a claim; download it from `GET /api/claims/attachments/{id}/`. */
export interface ClaimAttachment {
  id: number
  name: string
  size: number
}

export interface ClaimMessage {
  message: string
  sentAt: ISODateTime
  fromMember: boolean
  attachments: ClaimAttachment[]
}

/** One entry in a claim's history. The first is the member lodging it (`statusTo: 'SUBMITTED'`). */
export interface ClaimEvent {
  id: number
  at: ISODateTime
  /** Admin's name, or the member's business name when `byMember`. */
  author: string
  byMember: boolean
  statusFrom: ClaimStatus | null
  statusTo: ClaimStatus | null
  /** Seen by the member: TCTA's response, or the member's own reply when `byMember`. */
  message: string
  /** Internal to TCTA. */
  note: string
  attachments: ClaimAttachment[]
}

/** A claim as admins see it (`GET /api/claims/`), with its full history, oldest first. */
export interface AdminClaim extends Omit<Claim, 'hasNewResponse'> {
  history: ClaimEvent[]
}

/** Body of `POST /api/claims/{id}/history/` (admins); the response is the updated `AdminClaim`. */
export interface ClaimAction {
  status: ClaimStatus
  message: string
  note: string
}

/** Multipart body of `POST /api/claims/`; the response is the created `Claim`. */
export interface NewClaim {
  type: ClaimType
  description: string
  details: string
  files: File[]
}

/** Multipart body of `POST /api/claims/{id}/replies/` (the member); the response is the updated `Claim`. */
export interface ClaimReply {
  message: string
  files: File[]
}

// ── Content ──────────────────────────────────────────────

export type PublicationStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'

export interface Bulletin {
  id: string
  title: string
  category: string
  content: string
  status: PublicationStatus
  publishedAt: ISODate
}

export type AnnouncementType = 'ALERT' | 'INFO' | 'UPDATE'

export interface Announcement {
  id: string
  title: string
  type: AnnouncementType
  publishedAt: ISODate
}

export interface MemberUpdate {
  category: string
  title: string
  body: string
  publishedAt: ISODate
}

export type ExhibitionStatus = 'PLANNING' | 'REGISTRATION_OPEN' | 'UPCOMING' | 'COMPLETED'

export interface Exhibition {
  id: string
  name: string
  location: string
  startDate: ISODate
  endDate: ISODate
  status: ExhibitionStatus
  booth: string
  contact: string
  imageUrl: string
}

// ── Payments ─────────────────────────────────────────────

export type PaymentType = 'REGISTRATION_FEE' | 'ANNUAL_FEE'
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED'

export interface Payment {
  reference: string
  type: PaymentType
  amountTzs: number
  status: PaymentStatus
  paidAt: ISODate
}

// ── Staff ────────────────────────────────────────────────

export type StaffRole = 'ADMIN' | 'MANAGER' | 'EDITOR'
export type StaffStatus = 'ACTIVE' | 'REVOKED'

export interface StaffUser {
  name: string
  email: string
  role: StaffRole
  status: StaffStatus
}
