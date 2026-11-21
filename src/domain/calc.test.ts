import { describe, it, expect } from 'vitest'
import { entryDates, halvesByYear, halvesInYear, yearStatus } from './calc'
import type { Entry } from './types'

const BASE: Entry = {
  id: 'a', type: 'work', startDate: '2026-03-02', endDate: '2026-04-29',
  weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'X',
}

describe('entryDates / halves', () => {
  it('counts weekdays in range', () => {
    expect(entryDates(BASE).length).toBe(43)
    expect(halvesInYear([BASE], 2026)).toBe(86)
  })
  it('splits a year-crossing range', () => {
    const e = { ...BASE, startDate: '2026-12-28', endDate: '2027-01-08' }
    const m = halvesByYear([e])
    expect(m.get(2026)).toBe(8)
    expect(m.get(2027)).toBe(12)
  })
  it('ignores uncounted types', () => {
    const r = { startDate: '2026-12-28', endDate: '2027-01-08' }
    expect(halvesByYear([{ ...BASE, ...r, type: 'mandatory_internship' }]).size).toBe(0)
    expect(halvesByYear([{ ...BASE, ...r, type: 'university_assistant' }]).size).toBe(0)
  })
  it('half-day entry', () => {
    const e = { ...BASE, weekdays: [6], hoursPerDay: 3, startDate: '2026-03-01', endDate: '2026-03-31' }
    expect(halvesInYear([e], 2026)).toBe(4)
  })
  it('upTo is inclusive', () => {
    expect(halvesInYear([BASE], 2026, '2026-03-31')).toBe(44)
  })
  it('no matching day', () => {
    const e = { ...BASE, startDate: '2026-07-04', endDate: '2026-07-05' }
    expect(entryDates(e)).toEqual([])
  })
  it('invalid hours contribute 0', () => {
    expect(halvesInYear([{ ...BASE, hoursPerDay: 0 }], 2026)).toBe(0)
  })
})

describe('yearStatus', () => {
  it('basic', () => {
    expect(yearStatus(86, 280)).toMatchObject({ remainingHalves: 194, percent: 30, level: 'green' })
  })
  it('boundaries', () => {
    expect(yearStatus(195, 280).level).toBe('green')
    expect(yearStatus(196, 280).level).toBe('yellow')
    expect(yearStatus(252, 280).level).toBe('yellow')
    expect(yearStatus(253, 280).level).toBe('red')
  })
  it('at and over limit', () => {
    expect(yearStatus(280, 280)).toMatchObject({ remainingHalves: 0, level: 'red' })
    expect(yearStatus(281, 280).remainingHalves).toBe(-1)
  })
})
