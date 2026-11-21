import { describe, expect, it } from 'vitest'
import { addDays, dayOfYear, eachDate, isoWeekday, parseISO, yearOf } from './dates'

describe('parseISO', () => {
  it('rejects non-existent dates', () => {
    expect(parseISO('2026-02-29')).toBeNull()
    expect(parseISO('2026-13-01')).toBeNull()
    expect(parseISO('2026-04-31')).toBeNull()
  })
  it('accepts leap days', () => {
    expect(parseISO('2028-02-29')).toEqual({ y: 2028, m: 2, d: 29 })
  })
  it('rejects malformed text', () => {
    expect(parseISO('2026-7-1')).toBeNull()
    expect(parseISO('')).toBeNull()
    expect(parseISO('2026-07-01x')).toBeNull()
  })
})

describe('addDays', () => {
  it('crosses year and leap boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
  })
})

describe('isoWeekday', () => {
  it('returns 1 for Monday to 7 for Sunday', () => {
    expect(isoWeekday('2026-07-01')).toBe(3)
    expect(isoWeekday('2026-07-05')).toBe(7)
  })
})

describe('eachDate', () => {
  it('is inclusive and crosses years', () => {
    const r = eachDate('2026-12-30', '2027-01-02')
    expect(r).toHaveLength(4)
    expect(r[0]).toBe('2026-12-30')
    expect(r[3]).toBe('2027-01-02')
  })
  it('is empty when end is before start', () => {
    expect(eachDate('2026-05-02', '2026-05-01')).toEqual([])
  })
})

describe('yearOf / dayOfYear', () => {
  it('yearOf', () => expect(yearOf('2026-07-01')).toBe(2026))
  it('dayOfYear respects leap years', () => {
    expect(dayOfYear('2026-03-01')).toBe(60)
    expect(dayOfYear('2028-03-01')).toBe(61)
  })
})
