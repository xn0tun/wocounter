import { addDays, dayOfYear, parseISO, yearOf, type ISODate } from './dates'

export type Forecast =
  | { kind: 'exhausted' }
  | { kind: 'insufficient' }
  | { kind: 'none' }
  | { kind: 'beyond-year' }
  | { kind: 'date'; date: ISODate }

export function forecast(usedToDateHalves: number, remainingHalves: number, today: ISODate): Forecast {
  if (remainingHalves <= 0) return { kind: 'exhausted' }
  const parsed = parseISO(today)
  if (!parsed || parsed.m < 3) return { kind: 'insufficient' }
  if (usedToDateHalves === 0) return { kind: 'none' }
  // pace = used / dayOfYear; daysLeft = ceil(remaining / pace), kept in integer maths
  const daysLeft = Math.ceil((remainingHalves * dayOfYear(today)) / usedToDateHalves)
  const date = addDays(today, daysLeft)
  if (yearOf(date) > yearOf(today)) return { kind: 'beyond-year' }
  return { kind: 'date', date }
}
