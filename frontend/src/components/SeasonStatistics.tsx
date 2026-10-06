import { useState } from 'react'
import { useSeasonStats } from '../api/statistics'
import type { MarketShare, SeasonStats, SeasonTotals } from '../api/types'
import { formatCompact, formatDateShort, formatMonthShort, formatNumber } from '../lib/format'
import { ResourceStatus } from './Loaded'

interface Metric {
  label: string
  value: string
  /** The small badge; hidden when there is nothing real to show. */
  trend?: string
  color: string
}

/** `+12%` against the same stretch of the previous season, or nothing when there is no previous figure. */
function change(stats: SeasonStats, pick: (totals: SeasonTotals) => number): string | undefined {
  if (!stats.totals || !stats.previous || !pick(stats.previous)) return undefined
  const percent = Math.round(((pick(stats.totals) - pick(stats.previous)) * 100) / pick(stats.previous))
  return `${percent > 0 ? '+' : ''}${percent}%`
}

function salesMetrics(stats: SeasonStats): Metric[] {
  const { totals, salesTrend } = stats
  if (!totals) return []
  const trendPercent = salesTrend?.changePercent
  return [
    { label: 'Total Sold (MT)', value: formatNumber(Math.round(totals.totalTonnes)), trend: change(stats, t => t.totalTonnes), color: '#C9E5D4' },
    { label: 'Total Value (TZS)', value: formatCompact(totals.totalValue), trend: change(stats, t => t.totalValue), color: '#dbeafe' },
    { label: 'Avg Price/kg', value: formatNumber(totals.averagePrice), trend: change(stats, t => t.averagePrice), color: '#FEE2E2' },
    { label: 'Transactions', value: formatNumber(totals.auctionsSold), trend: change(stats, t => t.auctionsSold), color: '#FEF3C7' },
    {
      label: 'Top Association',
      value: stats.topUnion ? `${stats.topUnion.union} LTD` : '—',
      trend: stats.topUnion ? `${formatNumber(Math.round(stats.topUnion.tonnes))} MT` : undefined,
      color: '#C9E5D4',
    },
    {
      label: 'Sales Trend',
      value: trendPercent == null ? '—' : `${trendPercent > 0 ? '+' : ''}${Math.round(trendPercent)}%`,
      trend: trendPercent == null ? undefined : trendPercent > 0 ? 'Upward' : trendPercent < 0 ? 'Downward' : 'Steady',
      color: '#D1F4E8',
    },
    {
      label: 'Price Range',
      value: stats.lowestPrice == null || stats.highestPrice == null ? '—' : `${formatNumber(stats.lowestPrice)}-${formatNumber(stats.highestPrice)}`,
      trend: 'TZS/kg',
      color: '#FCE7D9',
    },
    { label: 'Avg Qty/Transaction', value: `${formatNumber(Math.round(totals.averageTonnes))} MT`, trend: change(stats, t => t.averageTonnes), color: '#E8D7F1' },
    {
      label: 'Best Selling Day',
      value: stats.bestDay ? formatDateShort(stats.bestDay.date) : '—',
      trend: stats.bestDay ? `${formatNumber(Math.round(stats.bestDay.tonnes))} MT` : undefined,
      color: '#D0E8F2',
    },
  ]
}

function memberMetrics(stats: SeasonStats): Metric[] {
  const { members, totals } = stats
  if (!members) return []
  return [
    { label: 'Total Members', value: formatNumber(members.total), trend: members.joinedThisSeason ? `+${formatNumber(members.joinedThisSeason)} new` : undefined, color: '#dbeafe' },
    {
      label: 'Member Activity Rate',
      value: members.activityRate == null ? '—' : `${members.activityRate}%`,
      trend: `${members.activeDays} days`,
      color: '#FEF3C7',
    },
    {
      label: 'Remaining Inventory',
      value: totals ? `${formatNumber(Math.round(totals.remainingTonnes))} MT` : '—',
      trend: change(stats, t => t.remainingTonnes),
      color: '#FEE2E2',
    },
  ]
}

function MetricCard({ metric }: { metric: Metric }) {
  return (
    <div className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E5E0D8' }}>
      <p className="text-xs mb-2" style={{ color: '#746C64' }}>{metric.label}</p>
      <div className="flex items-end justify-between">
        <p className="font-bold text-sm" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{metric.value}</p>
        {metric.trend && (
          <span className="text-xs font-semibold px-2 py-1 rounded" style={{ backgroundColor: metric.color, color: '#1B3D2B' }}>
            {metric.trend}
          </span>
        )}
      </div>
    </div>
  )
}

const SHARE_COLORS = ['#1B3D2B', '#C49228', '#746C64', '#A09890', '#E5D0C0']
const CIRCUMFERENCE = 2 * Math.PI * 70

/** The four unions that sold the most, then everyone else as "Others". */
function shareSlices(shares: MarketShare[]) {
  const top = shares.length <= 5 ? shares : shares.slice(0, 4)
  const slices = top.map(share => ({ label: `${share.union} LTD`, percent: share.percent }))
  if (shares.length > 5) {
    const rest = shares.slice(4).reduce((sum, share) => sum + share.percent, 0)
    slices.push({ label: 'Others', percent: Math.round(rest * 10) / 10 })
  }
  return slices.map((slice, i) => ({
    ...slice,
    color: SHARE_COLORS[i],
    length: (slice.percent / 100) * CIRCUMFERENCE,
    // Each slice starts where the ones before it end.
    offset: (slices.slice(0, i).reduce((sum, before) => sum + before.percent, 0) / 100) * CIRCUMFERENCE,
  }))
}

function MarketShareChart({ shares }: { shares: MarketShare[] }) {
  const slices = shareSlices(shares)
  return (
    <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
      <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>Market Share by Association</h3>
      <div className="flex items-center justify-center mb-6">
        <svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Share of tonnes sold by union">
          {slices.map(slice => (
              <circle
                key={slice.label}
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke={slice.color}
                strokeWidth="14"
                strokeDasharray={`${slice.length.toFixed(1)} ${CIRCUMFERENCE.toFixed(1)}`}
                strokeDashoffset={(-slice.offset).toFixed(1)}
              />
          ))}
        </svg>
      </div>
      <div className="space-y-2">
        {slices.map(slice => (
          <div key={slice.label} className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: slice.color }} />
            <span style={{ color: '#1A1714' }}>{slice.label}</span>
            <span className="ml-auto font-bold" style={{ color: slice.color }}>{formatNumber(slice.percent)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** A round top for the y axis: 1,450 → 1,600 (four steps of 400). */
function axisTop(max: number): number {
  if (max <= 0) return 4
  const rough = max / 4
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map(m => m * magnitude).find(s => s >= rough) ?? rough
  return step * 4
}

function MonthlyTrendChart({ season, monthly }: { season: string; monthly: SeasonStats['monthly'] }) {
  // From the first month with sales to the last, like the season's selling period.
  const selling = monthly.map((row, i) => (row.tonnes > 0 ? i : -1)).filter(i => i >= 0)
  const months = selling.length ? monthly.slice(selling[0], selling[selling.length - 1] + 1) : []
  const top = axisTop(Math.max(0, ...months.map(m => m.tonnes)))
  const x = (i: number) => (months.length === 1 ? 320 : 90 + (i * 490) / (months.length - 1))
  const y = (tonnes: number) => 250 - (tonnes / top) * 200
  return (
    <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
      <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>Monthly Sales Trend ({season})</h3>
      <div style={{ width: '100%', height: '300px', position: 'relative' }}>
        <svg width="100%" height="100%" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Tonnes sold each month">
          {[0, 1, 2, 3, 4].map(i => (
            <line key={`h-${i}`} x1="60" y1={50 + i * 50} x2="580" y2={50 + i * 50} stroke="#E5E0D8" strokeWidth="1" />
          ))}
          {[0, 1, 2, 3, 4].map(i => (
            <line key={`v-${i}`} x1={60 + i * 130} y1="50" x2={60 + i * 130} y2="250" stroke="#E5E0D8" strokeWidth="1" />
          ))}

          <polyline points={months.map((m, i) => `${x(i)},${y(m.tonnes)}`).join(' ')} fill="none" stroke="#1B3D2B" strokeWidth="3" />

          {months.map((point, i) => (
            <g key={point.month}>
              <circle cx={x(i)} cy={y(point.tonnes)} r="5" fill="#1B3D2B" />
              <text x={x(i)} y={y(point.tonnes) - 15} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1B3D2B">
                {formatNumber(Math.round(point.tonnes))}
              </text>
              <text x={x(i)} y="280" textAnchor="middle" fontSize="11" fill="#746C64">{formatMonthShort(point.month)}</text>
            </g>
          ))}

          {[0, 1, 2, 3, 4].map(i => (
            <text key={`y-${i}`} x="40" y={245 - i * 50} textAnchor="end" fontSize="11" fill="#746C64">
              {formatNumber((top / 4) * i)}
            </text>
          ))}
        </svg>
      </div>
      <p className="text-xs text-center mt-4" style={{ color: '#746C64' }}>Sales Volume in MT</p>
    </div>
  )
}

export function SeasonStatisticsView({ stats }: { stats: SeasonStats }) {
  const metrics = [...salesMetrics(stats), ...memberMetrics(stats)]
  return (
    <>
      {!stats.totals && (
        <p className="rounded-lg p-5 mb-8 bg-white text-sm" style={{ border: '1px solid #E5E0D8', color: '#746C64' }}>
          No auction results recorded for the {stats.season} season yet.
        </p>
      )}
      {metrics.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
          {metrics.map(metric => (
            <MetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      )}
      {stats.totals && (
        <>
          <div className="grid grid-cols-1 gap-8 mb-8">
            <MarketShareChart shares={stats.marketShare} />
          </div>
          <MonthlyTrendChart season={stats.season} monthly={stats.monthly} />
        </>
      )}
    </>
  )
}

/** Statistics for both dashboards, worked out from auction results; admins also see the member figures. */
export default function SeasonStatistics({ admin = false }: { admin?: boolean }) {
  const [season, setSeason] = useState<string | null>(null)
  const state = useSeasonStats(season, admin)
  const Heading = admin ? 'h2' : 'h1'
  // Kept while another season loads, so the picker doesn't disappear.
  const [seasons, setSeasons] = useState<string[]>([])
  if (state.status === 'success' && state.data.seasons.join() !== seasons.join()) setSeasons(state.data.seasons)
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Heading className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Statistics
        </Heading>
        {seasons.length > 1 && (
          <label className="flex items-center gap-2 text-xs" style={{ color: '#746C64' }}>
            Season
            <select
              value={season ?? seasons[0]}
              onChange={e => setSeason(e.target.value)}
              className="px-3 py-1.5 rounded text-sm bg-white"
              style={{ border: '1px solid #E0D8CE', color: '#1B3D2B' }}
            >
              {seasons.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <ResourceStatus state={state} onRetry={state.reload}>
        {stats => <SeasonStatisticsView stats={stats} />}
      </ResourceStatus>
    </div>
  )
}
