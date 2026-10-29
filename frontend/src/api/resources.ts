import * as mocks from '../mocks'
import type {
  ContactMessage,
  ReplyTemplate,
  NewsPost,
  AdminOverview,
  PublicStats,
  Auction,
  AuctionTimetable,
  AdminClaim,
  ApplicationSummary,
  MarketBulletin,
  CatalogueProduct,
  Certificate,
  TeamMember,
  Claim,
  CooperativeUnion,
  EventItem,
  MemberDocument,
  MemberProfile,
  RenewalStatus,
  Payment,
  StaffUser,
  Trader,
  UnionSales,
} from './types'

/**
 * An endpoint (path under `/api`) plus the sample data used while it isn't live.
 * `key` is the name used in VITE_LIVE_FEATURES. `list` endpoints may be paginated.
 */
export interface Resource<T> {
  key: string
  path: string
  mock: () => T
  list: boolean
}

type Definition<T> = Omit<Resource<T>, 'key'>

const list = <T>(path: string, mock: () => T[]): Definition<T[]> => ({ path, mock, list: true })
const item = <T>(path: string, mock: () => T): Definition<T> => ({ path, mock, list: false })

// Some admin resources share an endpoint with the member one but use the
// approved design's own sample rows in mock mode.
const DEFINITIONS = {
  myProfile: item<MemberProfile>('/traders/me/', () => mocks.MOCK_MEMBER_PROFILE),
  certificates: list<Certificate>('/certificates/mine/', mocks.mockCertificates),
  team: list<TeamMember>('/team/', () => mocks.mockTeam().filter(member => member.isVisible)),
  adminTeam: list<TeamMember>('/team/manage/', mocks.mockTeam),
  adminOverview: item<AdminOverview>('/statistics/overview/', mocks.mockAdminOverview),
  publicStats: item<PublicStats>('/statistics/public/', () => mocks.MOCK_PUBLIC_STATS),
  traders: list<Trader>('/traders/', () => mocks.MOCK_TRADERS),
  applications: list<ApplicationSummary>('/traders/applications/', mocks.mockApplicationSummaries),
  myDocuments: list<MemberDocument>('/traders/me/documents/', () => mocks.MOCK_MEMBER_DOCUMENTS),

  ongoingAuctions: list<Auction>('/auctions/ongoing/', mocks.mockOngoingAuctions),
  upcomingAuctions: list<Auction>('/auctions/upcoming/', mocks.mockUpcomingAuctions),
  completedAuctions: list<Auction>('/auctions/completed/', mocks.mockCompletedAuctions),
  auctionTimetables: list<AuctionTimetable>('/auctions/timetables/', mocks.mockAuctionTimetables),

  unions: list<CooperativeUnion>('/unions/', () => mocks.MOCK_UNIONS),
  unionSales: list<UnionSales>('/statistics/union-sales/', mocks.mockUnionSales),
  products: list<CatalogueProduct>('/catalogue/', mocks.mockProducts),
  adminProducts: list<CatalogueProduct>('/catalogue/', mocks.mockProducts),

  claims: list<AdminClaim>('/claims/', () => mocks.MOCK_CLAIMS),
  myClaims: list<Claim>('/claims/mine/', mocks.mockMyClaims),

  bulletins: list<MarketBulletin>('/bulletins/', mocks.mockBulletins),
  adminBulletins: list<MarketBulletin>('/bulletins/manage/', mocks.mockAllBulletins),
  news: list<NewsPost>('/news/', mocks.mockNews),
  adminNews: list<NewsPost>('/news/manage/', mocks.mockAllNews),
  events: list<EventItem>('/events/', mocks.mockEvents),
  adminEvents: list<EventItem>('/events/manage/', mocks.mockAllEvents),
  adminMessages: list<ContactMessage>('/contact/manage/', mocks.mockMessages),

  myPayments: list<Payment>('/payments/mine/', () => mocks.MOCK_MEMBER_PAYMENTS),
  myRenewal: item<RenewalStatus>('/payments/renewal/', () =>
    mocks.mockRenewalStatus(mocks.MOCK_MEMBER_PROFILE.memberId, mocks.MOCK_MEMBER_PROFILE.validUntil),
  ),
  staffUsers: list<StaffUser>('/staff/', mocks.mockStaffUsers),
}

export type ResourceKey = keyof typeof DEFINITIONS

type Resources = { [K in ResourceKey]: (typeof DEFINITIONS)[K] & { key: K } }

export const RESOURCES = Object.fromEntries(
  Object.entries(DEFINITIONS).map(([key, definition]) => [key, { ...definition, key }]),
) as Resources

/** Saved replies for Admin › Messages. Not a feature of their own: they follow `adminMessages`. */
export const REPLY_TEMPLATES: Resource<ReplyTemplate[]> = {
  key: 'adminMessages',
  ...list<ReplyTemplate>('/contact/templates/', mocks.mockReplyTemplates),
}
