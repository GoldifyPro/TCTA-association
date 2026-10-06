import type { AdminOverview, PublicStats, SeasonStats } from '../api/types'
import { nowISODateTime, seasonOf, todayISO } from '../lib/format'
import { mockApplicationSummaries } from './applications'
import { MOCK_CLAIMS } from './claims'
import { mockCompletedAuctions, mockOngoingAuctions } from './market'
import { MOCK_TRADERS, mockMembersCsv } from './traders'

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

/** The approved design's Statistics figures, for the current season; other seasons have no results. */
export function mockSeasonStats(season: string | null, admin: boolean): SeasonStats {
  const current = seasonOf(todayISO())
  const start = Number(current.slice(0, 4))
  const shown = season ?? current
  const months = ['07', '08', '09', '10', '11', '12', '01', '02', '03', '04', '05', '06'].map((m, i) => `${i < 6 ? start : start + 1}-${m}`)
  const sold: Record<string, number> = { [months[3]]: 800, [months[4]]: 1100, [months[5]]: 1450, [months[6]]: 950, [months[7]]: 1200 }
  const members = admin ? { members: { total: 4270, joinedThisSeason: 557, activityRate: 87, activeDays: 90 } } : {}
  const empty: SeasonStats = {
    season: shown,
    seasons: [current, `${start - 1}/${String(start % 100).padStart(2, '0')}`],
    totals: null,
    previous: null,
    highestPrice: null,
    lowestPrice: null,
    topUnion: null,
    bestDay: null,
    salesTrend: null,
    marketShare: [],
    monthly: months.map(month => ({ month, tonnes: 0 })),
    ...members,
  }
  if (shown !== current) return empty
  const share = (union: string, percent: number) => ({ union, percent, tonnes: Math.round(5500 * percent) / 100 })
  return {
    ...empty,
    totals: { auctionsSold: 24, totalTonnes: 5500, totalValue: 52_965_000_000, averagePrice: 9630, averageTonnes: 229.2, remainingTonnes: 1210 },
    previous: { auctionsSold: 22, totalTonnes: 4911, totalValue: 44_890_000_000, averagePrice: 9171, averageTonnes: 222.5, remainingTonnes: 1315 },
    highestPrice: 8800,
    lowestPrice: 8100,
    topUnion: share('MAMCU', 16),
    bestDay: { date: `${start}-11-22`, tonnes: 420 },
    salesTrend: { month: months[7], previousMonth: months[6], tonnes: 1200, previousTonnes: 950, changePercent: 26.3 },
    marketShare: [share('MAMCU', 16), share('TANECU', 12), share('RUNALI', 10), share('CORECU', 9), share('TAMCU', 8), share('LINDI MWAMBAO', 7)],
    monthly: months.map(month => ({ month, tonnes: sold[month] ?? 0 })),
  }
}

/** Sample reports as CSV (the real ones are Excel workbooks made by the backend). */
export function mockReport(kind: 'members' | 'sales' | 'auctions' | 'claims', season: string): Blob {
  if (kind === 'members') return mockMembersCsv()
  const rows: (string | number | null)[][] =
    kind === 'claims'
      ? [['Claim ID', 'Lodged', 'Member', 'Status'], ...MOCK_CLAIMS.map(c => [c.id, c.submittedAt, c.memberName, c.status])]
      : [
          ['Date', 'Union', 'Auction ID', 'Status', 'Tonnes sold', 'Average (TZS/kg)'],
          ...mockCompletedAuctions()
            .filter(a => kind === 'auctions' || a.status === 'SOLD')
            .map(a => [a.date, a.unionName, a.displayId, a.status, a.soldTonnes, a.averagePrice]),
        ]
  const lines = [`Sample ${kind} report, season ${season}`, ...rows.map(row => row.map(cell => `"${cell ?? ''}"`).join(','))]
  return new Blob([lines.join('\n')], { type: 'text/csv' })
}
