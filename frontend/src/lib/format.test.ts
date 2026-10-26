import { describe, expect, it } from 'vitest'
import {
  formatDateTime,
  nowISODateTime,
  todayISO,
  daysBetween,
  formatDateLong,
  formatDateRange,
  formatCompact,
  formatDateShort,
  formatMonthShort,
  formatMonthYear,
  formatNumber,
  formatPricePerKg,
  formatTonnes,
  formatTzs,
  formatWeekday,
} from './format'

describe('dates', () => {
  it('formats short dates with a two-digit day', () => {
    expect(formatDateShort('2026-09-05')).toBe('05 Sep 2026')
    expect(formatDateShort('2025-12-28')).toBe('28 Dec 2025')
  })

  it('formats long dates without padding', () => {
    expect(formatDateLong('2026-10-05')).toBe('5 October 2026')
    expect(formatDateLong('2026-09-28')).toBe('28 September 2026')
  })

  it('formats month and year', () => {
    expect(formatMonthYear('2026-08-01')).toBe('August 2026')
  })

  it('derives the weekday from the date', () => {
    expect(formatWeekday('2026-09-28')).toBe('Monday')
    expect(formatWeekday('2026-10-18')).toBe('Sunday')
  })

  it('formats same-month ranges compactly and others in full', () => {
    expect(formatDateRange('2026-12-05', '2026-12-08')).toBe('05-08 Dec 2026')
    expect(formatDateRange('2026-12-30', '2027-01-02')).toBe('30 Dec 2026 - 02 Jan 2027')
  })

  it('does not shift dates with the timezone', () => {
    expect(formatDateShort('2026-01-01')).toBe('01 Jan 2026')
  })
})

describe('today', () => {
  it('uses the local date, zero-padded', () => {
    expect(todayISO(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
    expect(daysBetween('2026-10-24', '2026-10-27')).toBe(3)
    expect(daysBetween('2026-02-27', '2026-03-01')).toBe(2)
  })

  it('stamps the current time with the local offset', () => {
    expect(nowISODateTime(new Date(2026, 9, 5, 9, 7, 3))).toMatch(/^2026-10-05T09:07:03[+-]\d\d:\d\d$/)
  })

  it('shows a timestamp in the time it was recorded, not shifted to the viewer', () => {
    expect(formatDateTime('2026-09-22T10:15:00+03:00')).toBe('22 Sep 2026, 10:15')
  })
})

describe('numbers and money', () => {
  it('groups thousands', () => {
    expect(formatNumber(2720000)).toBe('2,720,000')
    expect(formatNumber(450)).toBe('450')
  })

  it('adds units', () => {
    expect(formatTonnes(2450)).toBe('2,450 MT')
    expect(formatPricePerKg(11800)).toBe('11,800 TZS/kg')
    expect(formatTzs(2000000)).toBe('TZS 2,000,000')
  })

  it('shortens large totals', () => {
    expect(formatCompact(52_965_000_000)).toBe('52.97B')
    expect(formatCompact(4_500_000)).toBe('4.50M')
    expect(formatCompact(950)).toBe('950')
    expect(formatMonthShort('2025-11')).toBe('Nov')
  })
})
