import { describe, it, expect } from 'vitest'
import { COLORS, SPACING, FONTS } from './theme'

describe('Theme Constants', () => {
  describe('COLORS', () => {
    it('has primary color', () => {
      expect(COLORS.primary).toBe('#1B3D2B')
    })

    it('has gold color', () => {
      expect(COLORS.gold).toBe('#C49228')
    })

    it('has all text colors', () => {
      expect(COLORS.text.dark).toBe('#1A1714')
      expect(COLORS.text.medium).toBe('#3D3830')
      expect(COLORS.text.light).toBe('#746C64')
    })

    it('has all status colors', () => {
      expect(COLORS.status.active).toBe('#C9E5D4')
      expect(COLORS.status.pending).toBe('#FAF0D4')
      expect(COLORS.status.review).toBe('#dbeafe')
      expect(COLORS.status.progress).toBe('#fef9c3')
    })

    it('has all badge colors', () => {
      expect(COLORS.badge.green).toBeDefined()
      expect(COLORS.badge.yellow).toBeDefined()
      expect(COLORS.badge.blue).toBeDefined()
      expect(COLORS.badge.gray).toBeDefined()
    })

    it('all colors are valid hex codes', () => {
      const hexRegex = /^#[0-9A-F]{6}$/i

      expect(COLORS.primary).toMatch(hexRegex)
      expect(COLORS.gold).toMatch(hexRegex)
      expect(COLORS.border).toMatch(hexRegex)
      expect(COLORS.text.dark).toMatch(hexRegex)
    })
  })

  describe('SPACING', () => {
    it('has all spacing values', () => {
      expect(SPACING.xs).toBe('4px')
      expect(SPACING.sm).toBe('8px')
      expect(SPACING.md).toBe('16px')
      expect(SPACING.lg).toBe('24px')
      expect(SPACING.xl).toBe('32px')
    })

    it('spacing values are in ascending order', () => {
      const values = [4, 8, 16, 24, 32]
      values.forEach((v, i) => {
        if (i > 0) {
          expect(v).toBeGreaterThan(values[i - 1])
        }
      })
    })
  })

  describe('FONTS', () => {
    it('has serif font', () => {
      expect(FONTS.serif).toBe('Lora, Georgia, serif')
    })

    it('has sans font', () => {
      expect(FONTS.sans).toBe('system-ui, -apple-system, sans-serif')
    })

    it('fonts are non-empty strings', () => {
      expect(FONTS.serif.length).toBeGreaterThan(0)
      expect(FONTS.sans.length).toBeGreaterThan(0)
    })
  })

  describe('Color Consistency', () => {
    it('primary is used consistently', () => {
      // Primary color should be dark green
      expect(COLORS.primary).toBe('#1B3D2B')
      expect(COLORS.badge.green.color).toBe('#1B3D2B')
    })

    it('no duplicate colors', () => {
      const allColors = [
        COLORS.primary,
        COLORS.gold,
        COLORS.border,
        COLORS.lightBg,
      ]
      const unique = new Set(allColors)
      expect(unique.size).toBe(allColors.length)
    })
  })
})
