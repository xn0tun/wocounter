import { parseISO } from './dates'
import { entryDates } from './calc'
import { hoursToHalves } from './halves'
import type { Entry } from './types'

export type DraftError = 'bad-date' | 'end-before-start' | 'no-weekdays' | 'bad-hours' | 'no-matching-days'

export function validateEntry(e: Omit<Entry, 'id'>): DraftError[] {
  const errors: DraftError[] = []
  const datesOk = parseISO(e.startDate) !== null && parseISO(e.endDate) !== null
  if (!datesOk) errors.push('bad-date')
  else if (e.endDate < e.startDate) errors.push('end-before-start')
  if (e.weekdays.length === 0 || e.weekdays.some((w) => !Number.isInteger(w) || w < 1 || w > 7)) {
    errors.push('no-weekdays')
  }
  if (hoursToHalves(e.hoursPerDay) === null) errors.push('bad-hours')
  if (errors.length === 0 && entryDates({ ...e, id: '' }).length === 0) errors.push('no-matching-days')
  return errors
}
