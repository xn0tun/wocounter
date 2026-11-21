import { halvesByYear } from './calc'
import type { Entry } from './types'

export interface YearImpact {
  year: number
  beforeHalves: number
  addedHalves: number
  afterHalves: number
  limitHalves: number
  remainingAfterHalves: number
  overByHalves: number
}

/** Per-year effect of adding `draft`; `excludeId` drops an existing entry first (editing). */
export function simulate(
  entries: Entry[],
  draft: Omit<Entry, 'id'>,
  limitHalves: number,
  excludeId?: string,
): YearImpact[] {
  const base = entries.filter((e) => e.id !== excludeId)
  const before = halvesByYear(base)
  const added = halvesByYear([{ ...draft, id: '__draft__' }])
  return [...added.entries()]
    .filter(([, add]) => add > 0)
    .sort(([a], [b]) => a - b)
    .map(([year, addedHalves]) => {
      const beforeHalves = before.get(year) ?? 0
      const afterHalves = beforeHalves + addedHalves
      return {
        year,
        beforeHalves,
        addedHalves,
        afterHalves,
        limitHalves,
        remainingAfterHalves: limitHalves - afterHalves,
        overByHalves: Math.max(0, afterHalves - limitHalves),
      }
    })
}

export function thresholdsCrossed(
  before: number,
  after: number,
  limit: number,
): { warn80: boolean; warn95: boolean; exceeded: boolean } {
  const crossed = (pct: number) => before * 100 < pct * limit && after * 100 >= pct * limit
  return { warn80: crossed(80), warn95: crossed(95), exceeded: after > limit }
}
