import { eachDate, isoWeekday, yearOf, type ISODate } from './dates'
import { hoursToHalves } from './halves'
import { COUNTED_TYPES, type Entry } from './types'

export function entryDates(e: Entry): ISODate[] {
  return eachDate(e.startDate, e.endDate).filter((d) => e.weekdays.includes(isoWeekday(d)))
}

export function halvesByYear(entries: Entry[]): Map<number, number> {
  const out = new Map<number, number>()
  for (const e of entries) {
    if (!COUNTED_TYPES.includes(e.type)) continue
    const per = hoursToHalves(e.hoursPerDay)
    if (per === null) continue
    for (const d of entryDates(e)) {
      const y = yearOf(d)
      out.set(y, (out.get(y) ?? 0) + per)
    }
  }
  return out
}

/** Half-days in a calendar year; `upTo` (inclusive) limits counting to dates <= upTo. */
export function halvesInYear(entries: Entry[], year: number, upTo?: ISODate): number {
  let total = 0
  for (const e of entries) {
    if (!COUNTED_TYPES.includes(e.type)) continue
    const per = hoursToHalves(e.hoursPerDay)
    if (per === null) continue
    for (const d of entryDates(e)) {
      if (yearOf(d) === year && (upTo === undefined || d <= upTo)) total += per
    }
  }
  return total
}

export type Level = 'green' | 'yellow' | 'red'

export function yearStatus(usedHalves: number, limitHalves: number): {
  usedHalves: number
  limitHalves: number
  remainingHalves: number
  percent: number
  level: Level
} {
  const scaled = usedHalves * 100
  const level: Level = scaled < 70 * limitHalves ? 'green' : scaled <= 90 * limitHalves ? 'yellow' : 'red'
  return {
    usedHalves,
    limitHalves,
    remainingHalves: limitHalves - usedHalves,
    percent: Math.floor(scaled / limitHalves),
    level,
  }
}
