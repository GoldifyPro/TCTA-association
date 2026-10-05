import type { AdminOverview, PublicStats } from '../api/types'
import { nowISODateTime, todayISO } from '../lib/format'
import { mockApplicationSummaries } from './applications'
import { MOCK_CLAIMS } from './claims'
import { mockOngoingAuctions } from './market'
import { MOCK_TRADERS } from './traders'

/** Counted from the other sample data, so the demo's numbers match its lists. */
export function mockAdminOverview(): AdminOverview {
  return {
    totalMembers: MOCK_TRADERS.filter(t => t.status === 'ACTIVE').length,
    activeAuctions: mockOngoingAuctions().filter(a => a.date === todayISO()).length,
    pendingClaims: MOCK_CLAIMS.filter(c => c.status !== 'RESOLVED').length,
    newApplications: mockApplicationSummaries().filter(a => a.status === 'SUBMITTED').length,
    checkedAt: nowISODateTime(),
  }
}

/** The approved design's figures for the Home page. */
export const MOCK_PUBLIC_STATS: PublicStats = { activeMembers: 1245, countriesReached: 32, issuesResolved: 2847 }
