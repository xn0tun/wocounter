import type { ISODate } from '../domain/dates'
import { validateEntry, type DraftError } from '../domain/validate'
import { DEFAULT_LIMIT_DAYS, type AppState, type Entry, type EntryType } from '../domain/types'

export const STORAGE_KEY = 'wocounter:v1'

export type ParseResult = { ok: true; state: AppState } | { ok: false; error: string }

const ENTRY_TYPES: readonly EntryType[] = ['work', 'voluntary_internship', 'mandatory_internship', 'university_assistant']

export const ERRORS = {
  notJson: 'The file is not valid JSON.',
  notObject: 'The file is not a wocounter export.',
  version: 'Unsupported data version.',
  settings: 'Settings are missing or invalid.',
  limitDays: 'The day limit must be a whole number from 1 to 366.',
  entries: 'The entry list is missing or invalid.',
  entry: (n: number) => `Entry ${n} is malformed.`,
  duplicateId: (n: number) => `Entry ${n} has a duplicate id.`,
  draft: (n: number, code: DraftError) => {
    switch (code) {
      case 'bad-date':
        return `Entry ${n} has an invalid date.`
      case 'end-before-start':
        return `Entry ${n} has an invalid date range.`
      case 'no-weekdays':
        return `Entry ${n} has invalid weekdays.`
      case 'bad-hours':
        return `Entry ${n} has invalid hours per day.`
      case 'no-matching-days':
        return `Entry ${n} has no matching days.`
    }
  },
}

export function emptyState(): AppState {
  return { version: 1, settings: { limitDays: DEFAULT_LIMIT_DAYS }, entries: [] }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function toEntry(raw: unknown): Entry | null {
  if (!isObject(raw)) return null
  const { id, type, startDate, endDate, weekdays, hoursPerDay, employer } = raw
  if (typeof id !== 'string' || id === '') return null
  if (typeof type !== 'string' || !ENTRY_TYPES.includes(type as EntryType)) return null
  if (typeof startDate !== 'string' || typeof endDate !== 'string') return null
  if (!Array.isArray(weekdays) || weekdays.some((w) => !Number.isInteger(w) || w < 1 || w > 7)) return null
  if (new Set(weekdays).size !== weekdays.length) return null
  if (typeof hoursPerDay !== 'number' || !Number.isFinite(hoursPerDay)) return null
  if (typeof employer !== 'string') return null
  return {
    id,
    type: type as EntryType,
    startDate: startDate as ISODate,
    endDate: endDate as ISODate,
    weekdays: [...(weekdays as number[])],
    hoursPerDay,
    employer,
  }
}

export function parseState(text: string): ParseResult {
  try {
    let raw: unknown
    try {
      raw = JSON.parse(text)
    } catch {
      return { ok: false, error: ERRORS.notJson }
    }
    if (!isObject(raw)) return { ok: false, error: ERRORS.notObject }
    if (raw.version !== 1) return { ok: false, error: ERRORS.version }
    if (!isObject(raw.settings)) return { ok: false, error: ERRORS.settings }
    const limitDays = raw.settings.limitDays
    if (typeof limitDays !== 'number' || !Number.isInteger(limitDays) || limitDays < 1 || limitDays > 366) {
      return { ok: false, error: ERRORS.limitDays }
    }
    if (!Array.isArray(raw.entries)) return { ok: false, error: ERRORS.entries }
    const entries: Entry[] = []
    const ids = new Set<string>()
    for (let i = 0; i < raw.entries.length; i++) {
      const n = i + 1
      const entry = toEntry(raw.entries[i])
      if (!entry) return { ok: false, error: ERRORS.entry(n) }
      if (ids.has(entry.id)) return { ok: false, error: ERRORS.duplicateId(n) }
      ids.add(entry.id)
      const [code] = validateEntry(entry)
      if (code) return { ok: false, error: ERRORS.draft(n, code) }
      entries.push(entry)
    }
    return { ok: true, state: { version: 1, settings: { limitDays }, entries } }
  } catch {
    return { ok: false, error: ERRORS.notObject }
  }
}

export function loadState(storage: Pick<Storage, 'getItem'>): AppState {
  try {
    const text = storage.getItem(STORAGE_KEY)
    if (text === null) return emptyState()
    const r = parseState(text)
    return r.ok ? r.state : emptyState()
  } catch {
    return emptyState()
  }
}

export function saveState(storage: Pick<Storage, 'setItem'>, state: AppState): boolean {
  try {
    storage.setItem(STORAGE_KEY, serializeState(state))
    return true
  } catch {
    return false
  }
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state, null, 2)
}

export function exportFileName(today: ISODate): string {
  return `wocounter-${today}.json`
}
