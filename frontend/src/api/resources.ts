import * as mocks from '../mocks'
import type {
  Announcement,
  Bulletin,
  CatalogueProduct,
  Claim,
  CompletedAuction,
  CooperativeUnion,
  Exhibition,
  MemberDocument,
  MemberProfile,
  MemberUpdate,
  OngoingAuction,
  Payment,
  StaffUser,
  Trader,
  TraderVerification,
  UnionSales,
  UpcomingAuction,
} from './types'

/** An endpoint (path under `/api`) plus the sample data used in mock mode. `list` endpoints may be paginated. */
export interface Resource<T> {
  path: string
  mock: () => T
  list: boolean
}

const list = <T>(path: string, mock: () => T[]): Resource<T[]> => ({ path, mock, list: true })
const item = <T>(path: string, mock: () => T): Resource<T> => ({ path, mock, list: false })

// Some admin resources share an endpoint with the member one but use the
// approved design's own sample rows in mock mode.
export const RESOURCES = {
  myProfile: item<MemberProfile>('/traders/me/', () => mocks.MOCK_MEMBER_PROFILE),
  traders: list<Trader>('/traders/', () => mocks.MOCK_TRADERS),
  verifications: list<TraderVerification>('/traders/verifications/', () => mocks.MOCK_VERIFICATIONS),
  myDocuments: list<MemberDocument>('/traders/me/documents/', () => mocks.MOCK_MEMBER_DOCUMENTS),

  ongoingAuctions: list<OngoingAuction>('/auctions/ongoing/', () => mocks.MOCK_ONGOING_AUCTIONS),
  upcomingAuctions: list<UpcomingAuction>('/auctions/upcoming/', () => mocks.MOCK_UPCOMING_AUCTIONS),
  completedAuctions: list<CompletedAuction>('/auctions/completed/', () => mocks.MOCK_COMPLETED_AUCTIONS),

  unions: list<CooperativeUnion>('/unions/', () => mocks.MOCK_UNIONS),
  unionSales: list<UnionSales>('/statistics/union-sales/', () => mocks.MOCK_UNION_SALES),
  products: list<CatalogueProduct>('/catalogue/', () => mocks.MOCK_PRODUCTS),
  adminProducts: list<CatalogueProduct>('/catalogue/', () => mocks.MOCK_PRODUCTS.slice(0, 3)),

  claims: list<Claim>('/claims/', () => mocks.MOCK_CLAIMS),
  myClaims: list<Claim>('/claims/mine/', () =>
    mocks.MOCK_CLAIMS.filter(claim => claim.memberId === mocks.CURRENT_MEMBER_ID),
  ),

  bulletins: list<Bulletin>('/bulletins/', () => mocks.MOCK_BULLETINS),
  adminBulletins: list<Bulletin>('/bulletins/?include_drafts=true', () => mocks.MOCK_ADMIN_BULLETINS),
  announcements: list<Announcement>('/announcements/', () => mocks.MOCK_ANNOUNCEMENTS),
  memberUpdates: list<MemberUpdate>('/updates/', () => mocks.MOCK_MEMBER_UPDATES),
  exhibitions: list<Exhibition>('/exhibitions/', () => mocks.MOCK_EXHIBITIONS),
  adminExhibitions: list<Exhibition>('/exhibitions/', () => mocks.MOCK_ADMIN_EXHIBITIONS),

  myPayments: list<Payment>('/payments/mine/', () => mocks.MOCK_MEMBER_PAYMENTS),
  staffUsers: list<StaffUser>('/staff/', () => mocks.MOCK_STAFF_USERS),
}
