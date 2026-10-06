import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import type { SeasonStats } from '../api/types'
import SeasonStatistics, { SeasonStatisticsView } from './SeasonStatistics'

const STATS: SeasonStats = {
  season: '2025/26',
  seasons: ['2025/26'],
  totals: { auctionsSold: 3, totalTonnes: 350, totalValue: 1_046_000_000, averagePrice: 2986, averageTonnes: 116.667, remainingTonnes: 50 },
  previous: { auctionsSold: 1, totalTonnes: 100, totalValue: 200_000_000, averagePrice: 2000, averageTonnes: 100, remainingTonnes: 0 },
  highestPrice: 3300,
  lowestPrice: 2500,
  topUnion: { union: 'MAMCU', tonnes: 250, percent: 71.4 },
  bestDay: { date: '2025-12-05', tonnes: 200 },
  salesTrend: { month: '2025-12', previousMonth: '2025-11', tonnes: 200, previousTonnes: 150, changePercent: 33.3 },
  marketShare: [
    { union: 'MAMCU', tonnes: 250, percent: 71.4 },
    { union: 'TANECU', tonnes: 100, percent: 28.6 },
  ],
  monthly: ['07', '08', '09', '10', '11', '12'].map(m => ({ month: `2025-${m}`, tonnes: m === '11' ? 150 : m === '12' ? 200 : 0 })),
}

const card = (label: string) => screen.getByText(label).parentElement as HTMLElement

describe('Statistics', () => {
  it('shows the season figures with comparisons against last season', () => {
    render(<SeasonStatisticsView stats={STATS} />)
    expect(card('Total Sold (MT)')).toHaveTextContent('350+250%')
    expect(card('Total Value (TZS)')).toHaveTextContent('1.05B+423%')
    expect(card('Sales Trend')).toHaveTextContent('+33%Upward')
    expect(card('Price Range')).toHaveTextContent('2,500-3,300TZS/kg')
    expect(card('Top Association')).toHaveTextContent('MAMCU LTD250 MT')
    expect(card('Best Selling Day')).toHaveTextContent('05 Dec 2025200 MT')
    expect(screen.getByText('TANECU LTD')).toBeInTheDocument()
    expect(screen.getByText('Monthly Sales Trend (2025/26)')).toBeInTheDocument()
    expect(screen.getByText('Nov')).toBeInTheDocument()
    expect(screen.queryByText('Jul')).not.toBeInTheDocument() // before the first sale
    expect(screen.queryByText('Total Members')).not.toBeInTheDocument()
  })

  it('hides badges with nothing to compare and says when a season has no results', () => {
    const { rerender } = render(<SeasonStatisticsView stats={{ ...STATS, previous: null }} />)
    expect(card('Total Sold (MT)')).toHaveTextContent(/^Total Sold \(MT\)350$/)

    rerender(<SeasonStatisticsView stats={{ ...STATS, totals: null, marketShare: [] }} />)
    expect(screen.getByText('No auction results recorded for the 2025/26 season yet.')).toBeInTheDocument()
    expect(screen.queryByText('Market Share by Association')).not.toBeInTheDocument()
  })

  it('shows admins the member figures', () => {
    render(<SeasonStatisticsView stats={{ ...STATS, members: { total: 40, joinedThisSeason: 5, activityRate: 75, activeDays: 90 } }} />)
    expect(card('Total Members')).toHaveTextContent('40+5 new')
    expect(card('Member Activity Rate')).toHaveTextContent('75%90 days')
    expect(card('Remaining Inventory')).toHaveTextContent('50 MT')
  })

  it('switches season', () => {
    render(<SeasonStatistics />)
    expect(screen.getByText('Market Share by Association')).toBeInTheDocument()
    const picker = screen.getByRole('combobox')
    fireEvent.change(picker, { target: { value: (picker as HTMLSelectElement).options[1].value } })
    expect(screen.getByText(/No auction results recorded/)).toBeInTheDocument()
  })
})
