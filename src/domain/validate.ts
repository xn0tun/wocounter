import { parseISO } from './dates'
import { entryDates } from './calc'
import { hoursToHalves } from './halves'
import type { Entry } from './types'

const MIN_YEAR = 2000
const MAX_YEAR = 2100

export type DraftError = 'bad-date' | 'end-before-start' | 'no-weekdays' | 'bad-hours' | 'no-matching-days' | 'range-too-long'

export function validateEntry(e: Omit<Entry, 'id'>): DraftError[] {
  const errors: DraftError[] = []
  const start = parseISO(e.startDate)
  const end = parseISO(e.endDate)
  const inRange = (y: number) => y >= MIN_YEAR && y <= MAX_YEAR
  if (!start || !end || !inRange(start.y) || !inRange(end.y)) errors.push('bad-date')
  else if (e.endDate < e.startDate) errors.push('end-before-start')
  else {
    // same month-day three years later; ISO strings compare chronologically
    const limit = `${start.y + 3}${e.startDate.slice(4)}`
    if (e.endDate > limit) errors.push('range-too-long')
  }
  if (e.weekdays.length === 0 || e.weekdays.some((w) => !Number.isInteger(w) || w < 1 || w > 7)) {
    errors.push('no-weekdays')
  }
  if (hoursToHalves(e.hoursPerDay) === null) errors.push('bad-hours')
  if (errors.length === 0 && entryDates({ ...e, id: '' }).length === 0) errors.push('no-matching-days')
  return errors
}
