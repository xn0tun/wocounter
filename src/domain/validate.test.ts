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
})
