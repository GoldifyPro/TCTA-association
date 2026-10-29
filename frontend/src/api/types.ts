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
  /** Short-lived; kept in the tab's memory. The refresh token is an httpOnly cookie the page never sees. */
  accessToken: string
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
  membershipState: MembershipState
  /** A renewal receipt is waiting for an admin to confirm it. */
  renewalPending: boolean
}

/**
 * Where a membership stands: CURRENT; RENEWAL_DUE (renewal opens 60 days before the end); GRACE (ended,
 * full access for 30 more days); LAPSED (only Payments and Account until the member renews).
 */
export type MembershipState = 'CURRENT' | 'RENEWAL_DUE' | 'GRACE' | 'LAPSED'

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
  membershipState: MembershipState
  /** Annual fee receipts, newest first. */
  renewalReceipts: AdminRenewalReceipt[]
  /** Issued certificates, newest first, with whether each is valid today. */
  certificates: Certificate[]
}

export interface MemberHistoryEntry {
  at: ISODateTime
  author: string
  field: 'STATUS' | 'VALID_UNTIL' | 'PASSWORD'
  oldValue: string
  newValue: string
  /** Blocked or suspended: the reason, which was emailed to the member. */
  reason: string
  /** Internal note for TCTA staff (never sent), e.g. "Changed in Django admin." */
  note: string
}

/** Body of `PATCH /api/traders/{memberId}/` (admins); the response is the updated `MemberDetail`. */
export type MemberChanges = Pick<
  MemberDetail,
  'businessName' | 'contactPerson' | 'phone' | 'email' | 'address' | 'location' | 'region' | 'country' | 'status' | 'validUntil'
> & {
  /** Required when blocking or suspending: emailed to the member as written. */
  statusReason?: string
  /** Optional with it: kept in the history for TCTA staff only. */
  statusNote?: string
}

/** The signed-in member's own record (`GET /api/traders/me/`). */
export interface MemberProfile {
  memberId: string
  businessName: string
  status: TraderStatus
  season: number
  validUntil: ISODate
  membershipState: MembershipState
  renewalOpensOn: ISODate
  /** Last day of full access after the membership ends. */
  accessUntil: ISODate
  location: string
  country: string
  joinDate: ISODate
  /** Invite to the members' WhatsApp group: null when TCTA hasn't set one or the membership has lapsed. */
  whatsappGroupLink: string | null
}

// ── Membership applications ──────────────────────────────

/** SUBMITTED → (admin review) → APPROVED (awaiting payment) or REJECTED; ACTIVATED once payment is confirmed. */
export type ApplicationStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'ACTIVATED'

/** What an applicant sees: `POST /api/traders/applications/` (201) and `POST /api/traders/applications/status/`. */
export interface ApplicationStatusInfo {
  applicationId: string
  companyName: string
  status: ApplicationStatus
  submittedAt: ISODateTime
  rejectionReason: string
  /** Registration + first annual fee, TZS. */
  amountDue: number
  receipts: ApplicationReceipt[]
}

export type ReceiptMethod = 'BANK' | 'MPESA' | 'TIGO_PESA' | 'AIRTEL_MONEY' | 'HALOPESA' | 'OTHER'
export type ReceiptStatus = 'SUBMITTED' | 'CONFIRMED' | 'REJECTED'

/** A payment receipt as the applicant sees it. */
export interface ApplicationReceipt {
  id: number
  method: ReceiptMethod
  reference: string
  amount: number
  paidOn: ISODate
  status: ReceiptStatus
  rejectionReason: string
  submittedAt: ISODateTime
}

/** A receipt as the reviewing admin sees it; open the file at `/api/traders/applications/receipts/{id}/`. */
export interface AdminReceipt extends ApplicationReceipt {
  name: string
  size: number
  reviewedAt: ISODateTime | null
  reviewedBy: string | null
  /** Another receipt quotes the same transaction reference. */
  duplicateReference: boolean
  /** Application receipts only: what else is the very same file, as on `ApplicationDocument`. */
  sameFileAs?: string[]
}

/** A member's annual fee receipt as an admin sees it; `validUntil` is where it took the membership once confirmed. */
export interface AdminRenewalReceipt extends AdminReceipt {
  validUntil: ISODate | null
}

/** Member › Payments › Membership Renewal (`GET /api/payments/renewal/`; `POST` a receipt returns it again). */
export interface RenewalStatus {
  memberId: string
  state: MembershipState
  validUntil: ISODate
  renewalOpensOn: ISODate
  accessUntil: ISODate
  annualFee: number
  /** Where the membership would run to if the fee were paid today. */
  renewsUntil: ISODate
  /** Renewal is open and no receipt is waiting for confirmation. */
  canUpload: boolean
  /** Newest first. */
  receipts: ApplicationReceipt[]
}

/** An annual fee an admin received at the office (`POST /api/traders/{memberId}/renewals/`); the scan is optional. */
export type OfficePayment = Omit<NewReceipt, 'file'> & { file: File | null }

/** Multipart body of `POST /api/traders/applications/receipts/` (no login; email + number identify the applicant). */
export interface NewReceipt {
  method: ReceiptMethod
  reference: string
  amount: number
  paidOn: ISODate
  file: File
}

/** Fees and where to pay (`GET /api/payments/settings/`, public; admins `PATCH` it from Settings). */
export interface PaymentInstructions {
  registrationFee: number
  annualFee: number
  /** Registration + annual fee: what a new member pays before activation. */
  joiningTotal: number
  bankName: string
  accountName: string
  accountNumber: string
  branch: string
  /** One per line, e.g. "M-Pesa: 0754 000 000 (TCTA Ltd)". */
  mobileMoney: string
  instructions: string
}

/** TCTA's name and contact details on the website (`GET`/`PATCH /api/site/`), edited in Admin › Settings. */
export interface SiteSettings {
  organizationName: string
  contactEmail: string
  phone: string
  /** With the country code, e.g. "+255 757 123 456". Empty hides the WhatsApp button. */
  whatsapp: string
  /** One line per line, e.g. "P.O. Box 738\nMtwara, Tanzania". */
  address: string
  /** Printed under the certificates' signature lines: whoever on the Team page signs as each ('' = title only). */
  chairpersonName: string
  secretaryName: string
}

/**
 * How the system sends email (`GET /api/site/email/`, admins). Read only: the mail server is set
 * in the server's settings. `LOG`: no mail server, emails are only written to the server log.
 */
// ── Team page ────────────────────────────────────────────

export type TeamGroup = 'LEADERSHIP' | 'SECRETARIAT'
/** Whose name certificates print at that signature line ('' = neither). */
export type SignsAs = '' | 'CHAIRPERSON' | 'SECRETARY'

/** Someone on the public Team page (`GET /api/team/`; admins: `/api/team/manage/`). */
export interface TeamMember {
  id: number
  /** '' while the post is vacant. */
  name: string
  role: string
  group: TeamGroup
  bio: string
  /** Smaller numbers come first within the group. */
  order: number
  isVisible: boolean
  signsAs: SignsAs
  photoUrl: string | null
}

export type TeamMemberChanges = Omit<TeamMember, 'id' | 'photoUrl'>

// ── Certificates ─────────────────────────────────────────

export type CertificateKind = 'MEMBERSHIP' | 'CLEARANCE'

/** A member's certificate (`GET /api/certificates/mine/`) or a public check (`/api/certificates/verify/<number>/`).
 *  Issued by the system: Membership once, Clearance for each membership year paid. */
export interface Certificate {
  /** e.g. TCTA-CERT-2026-00001 */
  number: string
  kind: CertificateKind
  /** As printed on it. */
  businessName: string
  memberId: string
  memberSince: ISODate
  issuedOn: ISODate
  /** Clearance: the end of the year it covers. Membership: the membership's current end. */
  validUntil: ISODate
  valid: boolean
  /** Why it isn't valid today, e.g. "The membership is suspended."; '' when valid. */
  invalidReason: string
}

/** Admin › Settings: the members' WhatsApp group invite (`/site/members-group/`, admins only). Empty: no group. */
export interface MembersGroup {
  membersGroupLink: string
}

export interface EmailStatus {
  delivery: 'SMTP' | 'LOG' | 'OTHER'
  host: string
  port: number | null
  security: 'TLS' | 'SSL' | 'NONE' | ''
  username: string
  fromEmail: string
  /** TCTA's inbox(es) for notices: new applications, receipts, contact messages, claims. */
  notifyEmails: string[]
  /** The website address links in emails open. */
  linksTo: string
}

/** A row in Admin › Membership Applications (`GET /api/traders/applications/`). */
export interface ApplicationSummary {
  applicationId: string
  companyName: string
  status: ApplicationStatus
  submittedAt: ISODateTime
  decidedAt: ISODateTime | null
  documentsSubmitted: number
  documentsRequired: number
  documentsChecked: number
  /** Receipts waiting for an admin to confirm or reject. */
  receiptsPending: number
  /** Set once the application is activated. */
  memberId: string | null
  activatedOn: ISODate | null
  rejectionReason: string
  /** Searchable on the list. */
  contactEmail: string
  tinNumber: string
  brelaNumber: string
}

export type ApplicationDocumentKind = 'CERT' | 'TIN' | 'LICENSE' | 'DIRECTOR_ID' | 'OTHER'

export interface ApplicationDocument {
  id: number
  kind: ApplicationDocumentKind
  name: string
  size: number
  required: boolean
  checkedAt: ISODateTime | null
  checkedBy: string | null
  /** What else is the very same file (by content), e.g. ["Business License", "TIN Certificate of TCTA-APP-2026-00002"]. */
  sameFileAs: string[]
}

export interface ApplicationDirector {
  id: number
  name: string
  contact: string
  hasPhoto: boolean
}

export interface ApplicationEvent {
  at: ISODateTime
  /** The admin's name, or "Applicant". */
  author: string
  action:
    | 'SUBMITTED'
    | 'DOCUMENT_CHECKED'
    | 'DOCUMENT_UNCHECKED'
    | 'APPROVED'
    | 'REJECTED'
    | 'RECEIPT_SUBMITTED'
    | 'RECEIPT_CONFIRMED'
    | 'RECEIPT_REJECTED'
    | 'ACTIVATED'
  note: string
}

/** BLOCKED_MEMBER, EXISTING_MEMBER and EMAIL_IN_USE stop approval; OTHER_APPLICATION is a warning. */
export interface ApplicationFlag {
  kind: 'BLOCKED_MEMBER' | 'EXISTING_MEMBER' | 'EMAIL_IN_USE' | 'OTHER_APPLICATION' | 'SAME_FILE'
  message: string
}

/** Everything the admin's application modal shows (`GET /api/traders/applications/{applicationId}/`). */
export interface ApplicationDetail extends ApplicationSummary {
  location: string
  contactPhone: string
  directors: ApplicationDirector[]
  documents: ApplicationDocument[]
  history: ApplicationEvent[]
  flags: ApplicationFlag[]
  receipts: AdminReceipt[]
  amountDue: number
  amountConfirmed: number
}

/** Response of `POST /api/traders/applications/{applicationId}/activate/`. */
export interface Activation {
  application: ApplicationDetail
  memberId: string
  /** Shown once; the member is asked to choose their own password at first sign-in. */
  temporaryPassword: string
}

export type DocumentStatus = 'UPLOADED' | 'MISSING'

export interface MemberDocument {
  /** Download from `GET /api/traders/me/documents/{id}/`; null when the document is missing. */
  id?: number | null
  name: string
  fileName: string
  status: DocumentStatus
}

// ── Auctions & market ────────────────────────────────────

/** The numbers on the public website (no login). */
export interface PublicStats {
  /** Members whose status is ACTIVE. */
  activeMembers: number
  /** Distinct countries active members are registered in. */
  countriesReached: number
  /** Claims marked resolved. */
  issuesResolved: number
}

/** The numbers on Admin › Overview. */
export interface AdminOverview {
  /** Members whose status is ACTIVE. */
  totalMembers: number
  /** Auctions on TMX today. */
  activeAuctions: number
  /** Claims not yet resolved. */
  pendingClaims: number
  /** Applications waiting for review. */
  newApplications: number
  /** When the server answered (it checks the database first). */
  checkedAt: ISODateTime
}

/** SCHEDULED: before results (Upcoming, then Ongoing from its date); the others are results (Auction History). */
export type AuctionStatus = 'SCHEDULED' | 'SOLD' | 'UNSOLD' | 'CANCELLED'

/** A union's auction on TMX, entered by TCTA admins: the schedule beforehand, the results afterwards. */
export interface Auction {
  id: number
  union: number
  unionName: string
  /** The union's auction number this season. */
  number: number | null
  /** The union's or TMX's own ID (e.g. TMX-TANECU-RCN-CAT.001), '' if none. */
  reference: string
  /** `reference`, or e.g. "TANECU #3". */
  displayId: string
  date: ISODate
  /** e.g. "2025/26" */
  season: string
  venue: string
  offeredTonnes: number | null
  hasCatalogue: boolean
  status: AuctionStatus
  soldTonnes: number | null
  /** TZS per kg */
  highestPrice: number | null
  lowestPrice: number | null
  averagePrice: number | null
  totalValue: number | null
  remainingTonnes: number | null
  notes: string
}

/** One row of an uploaded timetable, previewed before the auctions are added. */
export interface AuctionImportRow {
  /** The row number in the spreadsheet. */
  row: number
  union: number | null
  /** The matched union, or the text in the file when it didn't match. */
  unionName: string
  number: number | null
  date: ISODate | null
  venue: string
  reference: string
  offeredTonnes: number | null
  problems: string[]
  /** Already scheduled (same union and date): skipped. */
  duplicate: boolean
  ready: boolean
}

export interface AuctionImportResult {
  rows: AuctionImportRow[]
  /** How many auctions were added (0 for a preview). */
  created: number
}

/** An original timetable document (PDF or image) as the union or TMX sent it. */
export interface AuctionTimetable {
  id: number
  title: string
  union: number | null
  unionName: string
  /** e.g. "2025/26" */
  season: string
  fileName: string
  uploadedAt: ISODateTime
}

export interface NewAuctionTimetable {
  title: string
  union: number | null
  season: string
  file: File
}

/** What an admin fills in to schedule an auction or record its results. */
export type AuctionChanges = Pick<
  Auction,
  'union' | 'number' | 'reference' | 'date' | 'venue' | 'offeredTonnes' | 'status' | 'soldTonnes' | 'highestPrice' | 'lowestPrice' | 'averagePrice' | 'notes'
>

export interface CooperativeUnion {
  id: number
  /** Short name, e.g. TANECU. */
  name: string
  fullName: string
  region: string
  /** Districts or area it covers. */
  location: string
  contactPerson: string
  contactPhone: string
  contactEmail: string
  /** Official website, '' if none. */
  website: string
  /** Member AMCOS; null until an admin adds it. */
  memberCount: number | null
  description: string
  /** Members only receive active unions. */
  isActive: boolean
}

/** What an admin fills in to add or edit a union. */
export type UnionChanges = Omit<CooperativeUnion, 'id'>

/** One season's totals from sold auctions (Statistics); `previous` is the previous season up to the same day. */
export interface SeasonTotals {
  auctionsSold: number
  totalTonnes: number
  /** TZS: tonnes × average price for each auction, added up. */
  totalValue: number
  /** TZS/kg, weighted by tonnes. */
  averagePrice: number
  averageTonnes: number
  /** Tonnes offered but not sold (unsold auctions and what was left at sold ones). */
  remainingTonnes: number
}

export interface MarketShare {
  union: string
  tonnes: number
  percent: number
}

/** The Statistics section for one season (`GET /statistics/season/?season=2025/26`). */
export interface SeasonStats {
  season: string
  /** Seasons that can be chosen, newest first. */
  seasons: string[]
  /** null when no auction has sold yet this season. */
  totals: SeasonTotals | null
  previous: SeasonTotals | null
  highestPrice: number | null
  lowestPrice: number | null
  topUnion: MarketShare | null
  bestDay: { date: ISODate; tonnes: number } | null
  /** The latest month with sales against the month before it; `changePercent` is null when that month had none. */
  salesTrend: { month: string; previousMonth: string; tonnes: number; previousTonnes: number; changePercent: number | null } | null
  /** Every union that sold, most tonnes first. */
  marketShare: MarketShare[]
  /** July to June, `month` as `YYYY-MM`. */
  monthly: { month: string; tonnes: number }[]
  /** Admins only. */
  members?: { total: number; joinedThisSeason: number; activityRate: number | null; activeDays: number }
}

/** A sold auction, as a row of Quantity Sold (calculated by the backend). */
export interface UnionSales {
  id: number
  unionName: string
  volumeTonnes: number
  pricePerKg: number
  soldTonnes: number
  totalValueTzs: number
  /** null when the tonnes offered weren't recorded. */
  remainingTonnes: number | null
  saleDate: ISODate
}

export type ProductStatus = 'AVAILABLE' | 'OUT_OF_STOCK'

/** A Sales Catalogue row (`GET /api/catalogue/`); admins add, edit and delete them. */
export interface CatalogueProduct {
  id: number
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

export type NewsCategory = 'TCTA_NEWS' | 'CASHEW_INDUSTRY' | 'MARKET_UPDATE' | 'REGULATORY'
export type NewsStatus = 'DRAFT' | 'PUBLISHED'

/** A News & Updates post: informative only. The public list and members get published posts. */
export interface NewsPost {
  id: number
  title: string
  category: NewsCategory
  /** Shown on the news cards. */
  summary: string
  /** The full article; paragraphs separated by blank lines. */
  body: string
  status: NewsStatus
  publishedOn: ISODate
  /** `/api/news/<id>/image/` (see `fileUrl`), or null. */
  imageUrl: string | null
  attachmentUrl: string | null
  attachmentName: string
}

/** What an admin writes; files travel separately (`NewsFiles`). */
export type NewsChanges = Pick<NewsPost, 'title' | 'category' | 'summary' | 'body' | 'status' | 'publishedOn'>

/** TCTA's official market bulletin: a numbered issue for a period, usually as a PDF. */
export interface MarketBulletin {
  id: number
  /** e.g. "12"; '' if none. */
  issueNumber: string
  title: string
  /** The period it covers, e.g. "September 2026". */
  period: string
  summary: string
  /** The bulletin's text, if it isn't only in the PDF. */
  content: string
  status: NewsStatus
  publishedOn: ISODate
  /** `/api/bulletins/<id>/pdf/` (see `fileUrl`), or null. */
  pdfUrl: string | null
  pdfName: string
}

export type BulletinChanges = Omit<MarketBulletin, 'id' | 'pdfUrl' | 'pdfName'>

/** A bulletin drafted from the auction results, for an admin to edit. */
export type BulletinDraft = Pick<MarketBulletin, 'title' | 'period' | 'summary' | 'content'>

export type ContactSubject = 'MEMBERSHIP' | 'MEMBER_SUPPORT' | 'ONE_STOP_CENTRE' | 'GENERAL' | 'OTHER'

/** What a visitor sends from the Contact page. */
export interface NewContactMessage {
  name: string
  email: string
  phone: string
  subject: ContactSubject
  message: string
}

/** A Contact page message in Admin › Messages. */
export interface ContactMessage extends NewContactMessage {
  id: number
  receivedAt: ISODateTime
  handled: boolean
  handledByName: string
  handledAt: ISODateTime | null
  /** For TCTA only, e.g. how it was answered. */
  note: string
  /** Set while the message is in Deleted (it can be restored). */
  deletedAt: ISODateTime | null
  deletedByName: string
  /** Answers emailed from the dashboard, oldest first. */
  replies: ContactReply[]
}

export interface ContactReply {
  id: number
  body: string
  sentByName: string
  sentAt: ISODateTime
}

/** A saved answer for Admin › Messages; `{name}` in the body becomes the sender's name. */
export interface ReplyTemplate {
  id: number
  title: string
  body: string
}

export type EventType = 'MEMBER_MEETING' | 'TRAINING' | 'INDUSTRY_EVENT' | 'TCTA_MEETING' | 'EXHIBITION'

/** Something that happens on a date: meetings, trainings, industry events and exhibitions. */
export interface EventItem {
  id: number
  title: string
  type: EventType
  location: string
  startDate: ISODate
  /** null for a one-day event. */
  endDate: ISODate | null
  /** false: only the month is shown, with "Date to be confirmed". */
  dateConfirmed: boolean
  description: string
  /** TCTA's booth or stand, for exhibitions. */
  booth: string
  /** Who to contact, or how to register. */
  contact: string
  registrationOpen: boolean
  status: NewsStatus
  /** `/api/events/<id>/image/` (see `eventImage`), or null. */
  imageUrl: string | null
}

export type EventChanges = Omit<EventItem, 'id' | 'imageUrl'>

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

/** A TCTA staff account (Admin › User Management). Every staff account has full access for now. */
export interface StaffUser {
  id: number
  firstName: string
  lastName: string
  name: string
  email: string
  /** A label until TCTA decides what managers and editors may do. */
  staffRole: StaffRole
  status: StaffStatus
  lastLogin: ISODateTime | null
  /** The signed-in admin's own account (can't be revoked). */
  isYou: boolean
}

export type StaffChanges = Pick<StaffUser, 'firstName' | 'lastName' | 'email' | 'staffRole'>
