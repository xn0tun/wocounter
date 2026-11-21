import type { ISODate } from './dates'

export type EntryType = 'work' | 'voluntary_internship' | 'mandatory_internship' | 'university_assistant'

export interface Entry {
  id: string
  type: EntryType
  startDate: ISODate
  endDate: ISODate
  weekdays: number[]
  hoursPerDay: number
  employer: string
}

export interface AppState {
  version: 1
  settings: { limitDays: number }
  entries: Entry[]
}

export const COUNTED_TYPES: EntryType[] = ['work', 'voluntary_internship']
export const DEFAULT_LIMIT_DAYS = 140
