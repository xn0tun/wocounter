import { describe, expect, it } from 'vitest'
import { forecast } from './forecast'

describe('forecast', () => {
  it('projects the date the limit runs out at the current pace', () => {
    expect(forecast(150, 130, '2026-05-01')).toEqual({ kind: 'date', date: '2026-08-14' })
  })
  it('returns beyond-year when the date falls in next year', () => {
    expect(forecast(100, 180, '2026-07-01')).toEqual({ kind: 'beyond-year' })
  })
  it('is insufficient before 1 March', () => {
    expect(forecast(10, 270, '2026-02-28')).toEqual({ kind: 'insufficient' })
    expect(forecast(10, 270, '2026-03-01').kind).not.toBe('insufficient')
  })
  it('is none when nothing used yet', () => {
    expect(forecast(0, 280, '2026-06-01')).toEqual({ kind: 'none' })
  })
  it('is exhausted before the insufficient check', () => {
    expect(forecast(280, 0, '2026-02-10')).toEqual({ kind: 'exhausted' })
  })
  it('uses month, not day-of-year, for the early-year rule in leap years', () => {
    expect(forecast(10, 270, '2028-03-01').kind).not.toBe('insufficient')
  })
})
