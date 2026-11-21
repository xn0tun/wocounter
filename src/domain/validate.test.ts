import { describe, it, expect } from 'vitest'
import { validateEntry } from './validate'
import type { Entry } from './types'

const GOOD: Omit<Entry, 'id'> = {
  type: 'work', startDate: '2026-03-02', endDate: '2026-04-29',
  weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'X',
}

describe('validateEntry', () => {
  it('accepts a good entry', () => expect(validateEntry(GOOD)).toEqual([]))
  it('end before start', () =>
    expect(validateEntry({ ...GOOD, startDate: '2026-04-29', endDate: '2026-03-02' })).toEqual(['end-before-start']))
  it('no weekdays', () => expect(validateEntry({ ...GOOD, weekdays: [] })).toContain('no-weekdays'))
  it('out-of-range weekday', () => expect(validateEntry({ ...GOOD, weekdays: [1, 8] })).toContain('no-weekdays'))
  it('non-integer weekday', () => expect(validateEntry({ ...GOOD, weekdays: [1.5] })).toContain('no-weekdays'))
  it('bad hours', () => {
    expect(validateEntry({ ...GOOD, hoursPerDay: 0 })).toContain('bad-hours')
    expect(validateEntry({ ...GOOD, hoursPerDay: 25 })).toContain('bad-hours')
  })
  it('no matching days', () =>
    expect(validateEntry({ ...GOOD, startDate: '2026-07-04', endDate: '2026-07-05' })).toEqual(['no-matching-days']))
  it('bad date', () => {
    const r = validateEntry({ ...GOOD, startDate: '2026-02-30' })
    expect(r).toContain('bad-date')
    expect(r).not.toContain('end-before-start')
  })
  it('bad date outside 2000-2100', () => {
    expect(validateEntry({ ...GOOD, startDate: '1999-12-31', endDate: '2000-01-03' })).toContain('bad-date')
    expect(validateEntry({ ...GOOD, startDate: '2101-01-01', endDate: '2101-01-05' })).toContain('bad-date')
    expect(validateEntry({ ...GOOD, startDate: '2100-12-27', endDate: '2101-01-05' })).toContain('bad-date')
  })
  it('accepts exactly 3 years, rejects 3 years + 1 day', () => {
    expect(validateEntry({ ...GOOD, startDate: '2026-03-02', endDate: '2029-03-02' })).toEqual([])
    expect(validateEntry({ ...GOOD, startDate: '2026-03-02', endDate: '2029-03-03' })).toEqual(['range-too-long'])
  })
})
