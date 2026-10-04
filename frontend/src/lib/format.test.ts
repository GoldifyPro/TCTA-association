import { describe, expect, it } from 'vitest'
import {
  formatDateTime,
  nowISODateTime,
  todayISO,
  formatDateLong,
  formatDateRange,
  formatDateShort,
  formatMonthYear,
  formatNumber,
  formatPricePerKg,
  formatTimeLeft,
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
  })

  it('stamps the current time with the local offset', () => {
    expect(nowISODateTime(new Date(2026, 9, 5, 9, 7, 3))).toMatch(/^2026-10-05T09:07:03[+-]\d\d:\d\d$/)
  })

  it('shows a timestamp in the time it was recorded, not shifted to the viewer', () => {
    expect(formatDateTime('2026-09-22T10:15:00+03:00')).toBe('22 Sep 2026, 10:15')
  })
})

describe('time left', () => {
  const now = Date.parse('2026-09-20T10:00:00Z')

  it('rounds up to the next minute', () => {
    expect(formatTimeLeft('2026-09-20T12:44:30Z', now)).toBe('2h 45m')
    expect(formatTimeLeft('2026-09-20T15:30:00Z', now)).toBe('5h 30m')
  })

  it('never goes negative', () => {
    expect(formatTimeLeft('2026-09-20T09:00:00Z', now)).toBe('0h 0m')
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
})
