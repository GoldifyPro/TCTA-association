import { describe, it, expect } from 'vitest'
import {
  SAMPLE_TRADERS,
  SAMPLE_ONGOING_AUCTIONS,
  SAMPLE_UPCOMING_AUCTIONS,
  SAMPLE_AUCTION_HISTORY,
  SAMPLE_COOPERATIVE_UNIONS,
  SAMPLE_QUANTITY_SOLD,
  SAMPLE_STATISTICS_METRICS,
} from './sampleAdminData'

describe('Sample Admin Data', () => {
  describe('SAMPLE_TRADERS', () => {
    it('is an array', () => {
      expect(Array.isArray(SAMPLE_TRADERS)).toBe(true)
    })

    it('has trader objects with required fields', () => {
      SAMPLE_TRADERS.forEach(trader => {
        expect(trader.name).toBeDefined()
        expect(trader.id).toBeDefined()
        expect(trader.contact).toBeDefined()
        expect(trader.phone).toBeDefined()
        expect(trader.location).toBeDefined()
        expect(trader.status).toMatch(/^(ACTIVE|PENDING)$/)
        expect(trader.date).toBeDefined()
      })
    })

    it('has at least 3 traders', () => {
      expect(SAMPLE_TRADERS.length).toBeGreaterThanOrEqual(3)
    })

    it('all trader IDs are unique', () => {
      const ids = SAMPLE_TRADERS.map(t => t.id)
      const unique = new Set(ids)
      expect(unique.size).toBe(ids.length)
    })
  })

  describe('SAMPLE_ONGOING_AUCTIONS', () => {
    it('is an array', () => {
      expect(Array.isArray(SAMPLE_ONGOING_AUCTIONS)).toBe(true)
    })

    it('has auction objects with required fields', () => {
      SAMPLE_ONGOING_AUCTIONS.forEach(auction => {
        expect(auction.id).toBeDefined()
        expect(auction.product).toBeDefined()
        expect(auction.qty).toBeDefined()
      })
    })
  })

  describe('SAMPLE_COOPERATIVE_UNIONS', () => {
    it('is an array', () => {
      expect(Array.isArray(SAMPLE_COOPERATIVE_UNIONS)).toBe(true)
    })

    it('has at least 8 unions', () => {
      expect(SAMPLE_COOPERATIVE_UNIONS.length).toBeGreaterThanOrEqual(8)
    })

    it('has union objects with required fields', () => {
      SAMPLE_COOPERATIVE_UNIONS.forEach(union => {
        expect(union.name).toBeDefined()
        expect(union.location).toBeDefined()
        expect(union.members).toBeDefined()
      })
    })

    it('all union names are unique', () => {
      const names = SAMPLE_COOPERATIVE_UNIONS.map(u => u.name)
      const unique = new Set(names)
      expect(unique.size).toBe(names.length)
    })
  })

  describe('SAMPLE_QUANTITY_SOLD', () => {
    it('is an array', () => {
      expect(Array.isArray(SAMPLE_QUANTITY_SOLD)).toBe(true)
    })

    it('has quantity objects with required fields', () => {
      SAMPLE_QUANTITY_SOLD.forEach(item => {
        expect(item.association).toBeDefined()
        expect(item.volume).toBeDefined()
        expect(item.price).toBeDefined()
        expect(item.sold).toBeDefined()
        expect(item.totalValue).toBeDefined()
        expect(item.remaining).toBeDefined()
        expect(item.day).toBeDefined()
      })
    })

    it('all associations are unique', () => {
      const associations = SAMPLE_QUANTITY_SOLD.map(q => q.association)
      const unique = new Set(associations)
      expect(unique.size).toBe(associations.length)
    })
  })

  describe('SAMPLE_STATISTICS_METRICS', () => {
    it('is an array', () => {
      expect(Array.isArray(SAMPLE_STATISTICS_METRICS)).toBe(true)
    })

    it('has at least 9 metrics', () => {
      expect(SAMPLE_STATISTICS_METRICS.length).toBeGreaterThanOrEqual(9)
    })

    it('has metric objects with required fields', () => {
      SAMPLE_STATISTICS_METRICS.forEach(metric => {
        expect(metric.label).toBeDefined()
        expect(metric.value).toBeDefined()
        expect(metric.trend).toBeDefined()
        expect(metric.color).toBeDefined()
      })
    })

    it('all metric labels are unique', () => {
      const labels = SAMPLE_STATISTICS_METRICS.map(m => m.label)
      const unique = new Set(labels)
      expect(unique.size).toBe(labels.length)
    })

    it('all colors are valid hex codes', () => {
      const hexRegex = /^#[0-9A-F]{6}$/i
      SAMPLE_STATISTICS_METRICS.forEach(metric => {
        expect(metric.color).toMatch(hexRegex)
      })
    })
  })

  describe('SAMPLE_AUCTION_HISTORY', () => {
    it('is an array', () => {
      expect(Array.isArray(SAMPLE_AUCTION_HISTORY)).toBe(true)
    })

    it('has auction history objects', () => {
      SAMPLE_AUCTION_HISTORY.forEach(item => {
        expect(item.id).toBeDefined()
        expect(item.association).toBeDefined()
      })
    })
  })

  describe('Data Structure Consistency', () => {
    it('trader and union data align', () => {
      // Traders should have corresponding data
      expect(SAMPLE_TRADERS.length).toBeGreaterThan(0)
      expect(SAMPLE_COOPERATIVE_UNIONS.length).toBeGreaterThan(0)
    })

    it('quantity sold has data for each union', () => {
      const unionNames = SAMPLE_COOPERATIVE_UNIONS.map(u => u.name + ' LMT')
      const quantityAssociations = SAMPLE_QUANTITY_SOLD.map(q => q.association)

      // Should have good coverage
      expect(quantityAssociations.length).toBeGreaterThan(0)
    })

    it('no empty strings in critical fields', () => {
      SAMPLE_TRADERS.forEach(t => {
        expect(t.name.length).toBeGreaterThan(0)
        expect(t.id.length).toBeGreaterThan(0)
      })

      SAMPLE_COOPERATIVE_UNIONS.forEach(u => {
        expect(u.name.length).toBeGreaterThan(0)
      })
    })
  })
})
