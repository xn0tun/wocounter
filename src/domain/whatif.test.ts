import { describe, expect, it } from 'vitest'
import { simulate, thresholdsCrossed } from './whatif'
import type { Entry } from './types'

const BASE: Entry = {
  id: 'a', type: 'work', startDate: '2026-03-02', endDate: '2026-04-29',
  weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'X',
}
const draft: Omit<Entry, 'id'> = {
  type: 'work', startDate: '2026-07-01', endDate: '2026-09-30',
  weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'Y',
}

describe('simulate', () => {
  it('computes impact within limit', () => {
    expect(simulate([BASE], draft, 280)).toEqual([
      { year: 2026, beforeHalves: 86, addedHalves: 132, afterHalves: 218, limitHalves: 280, remainingAfterHalves: 62, overByHalves: 0 },
    ])
  })
  it('reports overage', () => {
    const [r] = simulate([BASE], draft, 200)
    expect(r.overByHalves).toBe(18)
    expect(r.remainingAfterHalves).toBe(-18)
  })
  it('exactly at limit is not over', () => {
    const [r] = simulate([BASE], draft, 218)
    expect(r.overByHalves).toBe(0)
    expect(r.remainingAfterHalves).toBe(0)
  })
  it('returns [] for non-counted types', () => {
    expect(simulate([BASE], { ...draft, type: 'mandatory_internship' }, 280)).toEqual([])
  })
  it('splits year-crossing drafts', () => {
    const r = simulate([], { ...draft, startDate: '2026-12-28', endDate: '2027-01-08' }, 280)
    expect(r.map((i) => i.year)).toEqual([2026, 2027])
  })
  it('excludeId removes the existing entry', () => {
    expect(simulate([BASE], draft, 280, 'a')[0].beforeHalves).toBe(0)
  })
})

describe('thresholdsCrossed', () => {
  it('detects 80%', () => {
    expect(thresholdsCrossed(200, 230, 280)).toEqual({ warn80: true, warn95: false, exceeded: false })
  })
  it('detects 95%', () => {
    expect(thresholdsCrossed(260, 270, 280)).toEqual({ warn80: false, warn95: true, exceeded: false })
  })
  it('detects exceeded only above limit', () => {
    expect(thresholdsCrossed(270, 281, 280).exceeded).toBe(true)
    expect(thresholdsCrossed(280, 280, 280).exceeded).toBe(false)
  })
})
