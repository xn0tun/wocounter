import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useAppState } from './useAppState'
import { STORAGE_KEY, parseState } from '../storage/state'
import type { Entry } from '../domain/types'

function memory(init: Record<string, string> = {}, failSet = false): Storage {
  const m = new Map(Object.entries(init))
  return {
    get length() { return m.size },
    clear: () => m.clear(),
    getItem: (k) => (m.has(k) ? m.get(k)! : null),
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => { m.delete(k) },
    setItem: (k, v) => { if (failSet) throw new Error('quota'); m.set(k, v) },
  }
}

const draft: Omit<Entry, 'id'> = {
  type: 'work', startDate: '2026-03-02', endDate: '2026-03-06', weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'A',
}

describe('useAppState', () => {
  it('persists an added entry for a fresh hook', () => {
    const s = memory()
    const a = renderHook(() => useAppState(s))
    act(() => a.result.current.addEntry(draft))
    expect(a.result.current.saveFailed).toBe(false)
    const b = renderHook(() => useAppState(s))
    expect(b.result.current.state.entries).toHaveLength(1)
    expect(b.result.current.state.entries[0]).toMatchObject(draft)
    expect(b.result.current.state.entries[0].id).toBeTruthy()
  })

  it('keeps data in memory and flags saveFailed when saving throws', () => {
    const { result } = renderHook(() => useAppState(memory({}, true)))
    act(() => result.current.addEntry(draft))
    expect(result.current.saveFailed).toBe(true)
    expect(result.current.state.entries).toHaveLength(1)
  })

  it('does not lose data with two mutations in one event', () => {
    const s = memory()
    const { result } = renderHook(() => useAppState(s))
    act(() => {
      result.current.addEntry(draft)
      result.current.addEntry({ ...draft, employer: 'B' })
    })
    expect(result.current.state.entries.map((e) => e.employer)).toEqual(['A', 'B'])
    const saved = parseState(s.getItem(STORAGE_KEY)!)
    expect(saved.ok && saved.state.entries).toHaveLength(2)
  })

  it('updates, deletes, sets the limit and replaces state', () => {
    const s = memory()
    const { result } = renderHook(() => useAppState(s))
    act(() => result.current.addEntry(draft))
    const e = result.current.state.entries[0]
    act(() => result.current.updateEntry({ ...e, employer: 'Z' }))
    expect(result.current.state.entries[0].employer).toBe('Z')
    act(() => result.current.setLimitDays(100))
    expect(result.current.state.settings.limitDays).toBe(100)
    act(() => result.current.deleteEntry(e.id))
    expect(result.current.state.entries).toHaveLength(0)
    act(() => result.current.replaceState({ version: 1, settings: { limitDays: 90 }, entries: [{ ...draft, id: 'x' }] }))
    expect(result.current.state.settings.limitDays).toBe(90)
    const saved = parseState(s.getItem(STORAGE_KEY)!)
    expect(saved.ok && saved.state.entries[0].id).toBe('x')
  })

  it('recovers saveFailed after a later successful save', () => {
    let fail = true
    const base = memory()
    const s = { ...base, setItem: (k: string, v: string) => { if (fail) throw new Error('q'); base.setItem(k, v) } } as Storage
    const { result } = renderHook(() => useAppState(s))
    act(() => result.current.addEntry(draft))
    expect(result.current.saveFailed).toBe(true)
    fail = false
    act(() => result.current.setLimitDays(120))
    expect(result.current.saveFailed).toBe(false)
  })

  it('backs up corrupt stored data on init and does not save', () => {
    const s = memory({ [STORAGE_KEY]: '{broken' })
    const { result } = renderHook(() => useAppState(s))
    expect(s.getItem('wocounter:v1:backup')).toBe('{broken')
    expect(s.getItem(STORAGE_KEY)).toBe('{broken')
    expect(result.current.state.entries).toEqual([])
    expect(result.current.recoveredFromCorrupt).toBe(true)
  })

  it('does not write a backup for valid or missing data', () => {
    const s = memory()
    const { result } = renderHook(() => useAppState(s))
    expect(s.getItem('wocounter:v1:backup')).toBeNull()
    expect(result.current.recoveredFromCorrupt).toBe(false)
  })
})
