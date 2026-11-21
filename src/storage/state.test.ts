import { describe, expect, it } from 'vitest'
import { emptyState, exportFileName, loadState, parseState, saveState, serializeState } from './state'
import type { AppState } from '../domain/types'

const sample = (): AppState => ({
  version: 1,
  settings: { limitDays: 120 },
  entries: [
    { id: 'a', type: 'work', startDate: '2026-03-02', endDate: '2026-03-13', weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'Acme' },
    { id: 'b', type: 'university_assistant', startDate: '2026-04-01', endDate: '2026-04-30', weekdays: [2], hoursPerDay: 4, employer: '' },
  ],
})

const withEntry = (patch: Record<string, unknown>) => {
  const s = sample() as unknown as { entries: Record<string, unknown>[] }
  Object.assign(s.entries[0], patch)
  return JSON.stringify(s)
}
const failing = (text: string) => {
  const r = parseState(text)
  expect(r.ok).toBe(false)
  return r.ok ? '' : r.error
}

describe('state storage', () => {
  it('round trips', () => {
    const s = sample()
    const r = parseState(serializeState(s))
    expect(r).toEqual({ ok: true, state: s })
    if (r.ok) expect(r.state).not.toBe(s)
  })

  it('emptyState is fresh each call', () => {
    expect(emptyState()).toEqual({ version: 1, settings: { limitDays: 140 }, entries: [] })
    expect(emptyState()).not.toBe(emptyState())
    expect(emptyState().entries).not.toBe(emptyState().entries)
  })

  it('loadState falls back to empty', () => {
    for (const v of ['{not json', null, '{"version":2}']) {
      expect(loadState({ getItem: () => v })).toEqual(emptyState())
    }
    expect(loadState({ getItem: () => { throw new Error('x') } })).toEqual(emptyState())
  })

  it('loadState reads valid state', () => {
    expect(loadState({ getItem: () => serializeState(sample()) })).toEqual(sample())
  })

  it('saveState reports storage failure', () => {
    expect(saveState({ setItem: () => { throw new Error('quota') } }, sample())).toBe(false)
    const m: Record<string, string> = {}
    expect(saveState({ setItem: (k, v) => { m[k] = v } }, sample())).toBe(true)
    expect(m['wocounter:v1']).toBe(serializeState(sample()))
  })

  it('rejects bad documents', () => {
    failing('[]')
    failing('null')
    failing('42')
    failing(JSON.stringify({ ...sample(), version: 2 }))
    failing(JSON.stringify({ ...sample(), settings: { limitDays: 0 } }))
    failing(JSON.stringify({ ...sample(), settings: { limitDays: 1.5 } }))
    failing(JSON.stringify({ ...sample(), settings: { limitDays: 367 } }))
    failing(JSON.stringify({ version: 1, entries: [] }))
    failing(JSON.stringify({ version: 1, settings: { limitDays: 140 } }))
    failing(JSON.stringify({ version: 1, settings: { limitDays: 140 }, entries: {} }))
  })

  it('rejects bad entries', () => {
    failing(withEntry({ startDate: '2026-03-20' }))
    failing(withEntry({ id: 'b' }))
    failing(withEntry({ id: '' }))
    failing(withEntry({ type: 'holiday' }))
    failing(withEntry({ weekdays: [1, 8] }))
    failing(withEntry({ weekdays: [1, 1] }))
    failing(withEntry({ weekdays: 'mon' }))
    failing(withEntry({ hoursPerDay: '8' }))
    failing(withEntry({ hoursPerDay: null }))
    failing(withEntry({ startDate: 20260302 }))
    failing(withEntry({ employer: 5 }))
    failing(withEntry({ startDate: 'nope' }))
  })

  it('rejects non-object entries', () => {
    for (const bad of [null, 5, 'x', [], undefined]) {
      const s = { ...sample(), entries: [bad] }
      expect(failing(JSON.stringify(s))).toMatch(/Entry 1/)
    }
  })

  it('names the offending entry', () => {
    const s = sample()
    s.entries.push({ ...s.entries[0], id: 'c', endDate: '2026-01-01' })
    expect(failing(JSON.stringify(s))).toBe('Entry 3 has an invalid date range.')
  })

  it('rejects an entry spanning more than 3 years', () => {
    expect(failing(withEntry({ startDate: '2020-01-01', endDate: '2023-01-02' }))).toBe('Entry 1 spans more than 3 years.')
  })

  it('ignores unknown fields and builds fresh objects', () => {
    const raw = { ...sample(), extra: 1, settings: { limitDays: 100, x: 2 }, entries: sample().entries.map((e) => ({ ...e, junk: true })) }
    const r = parseState(JSON.stringify(raw))
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.state).toEqual({ ...sample(), settings: { limitDays: 100 } })
      expect(Object.keys(r.state.entries[0]).sort()).toEqual(['employer', 'endDate', 'hoursPerDay', 'id', 'startDate', 'type', 'weekdays'])
    }
  })

  it('failed import leaves held state untouched', () => {
    const held = sample()
    const before = JSON.stringify(held)
    expect(parseState('{"version":1,"settings":{"limitDays":0},"entries":[]}').ok).toBe(false)
    expect(JSON.stringify(held)).toBe(before)
  })

  it('exportFileName', () => {
    expect(exportFileName('2026-11-21')).toBe('wocounter-2026-11-21.json')
  })
})
