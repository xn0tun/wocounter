import { describe, expect, it } from 'vitest'
import { formatDays, hoursToHalves } from './halves'

describe('hoursToHalves', () => {
  it('maps up to 4 hours to one half-day', () => {
    expect(hoursToHalves(4)).toBe(1)
    expect(hoursToHalves(0.5)).toBe(1)
  })
  it('maps more than 4 hours to two half-days', () => {
    expect(hoursToHalves(4.5)).toBe(2)
    expect(hoursToHalves(8)).toBe(2)
    expect(hoursToHalves(24)).toBe(2)
  })
  it('rejects invalid hours', () => {
    for (const h of [0, -1, 24.5, NaN, Infinity]) expect(hoursToHalves(h)).toBeNull()
  })
})

describe('formatDays', () => {
  it('formats halves as days', () => {
    expect(formatDays(194)).toBe('97')
    expect(formatDays(195)).toBe('97.5')
    expect(formatDays(0)).toBe('0')
    expect(formatDays(1)).toBe('0.5')
  })
  it('handles negatives', () => {
    expect(formatDays(-3)).toBe('-1.5')
    expect(formatDays(-4)).toBe('-2')
  })
})
