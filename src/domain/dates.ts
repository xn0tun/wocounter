export type ISODate = string

const pad = (n: number, w = 2) => String(n).padStart(w, '0')
const DAY_MS = 86_400_000

const toISO = (ms: number): ISODate => {
  const d = new Date(ms)
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

// Helpers below assume a valid ISO date; callers validate with parseISO first.
const toMs = (iso: ISODate): number => {
  const p = parseISO(iso)
  return p ? Date.UTC(p.y, p.m - 1, p.d) : NaN
}

export function parseISO(s: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!match) return null
  const y = Number(match[1])
  const m = Number(match[2])
  const d = Number(match[3])
  const dt = new Date(Date.UTC(y, m - 1, d))
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null
  return { y, m, d }
}

export function addDays(iso: ISODate, n: number): ISODate {
  return toISO(toMs(iso) + n * DAY_MS)
}

export function isoWeekday(iso: ISODate): number {
  const wd = new Date(toMs(iso)).getUTCDay()
  return wd === 0 ? 7 : wd
}

export function eachDate(start: ISODate, end: ISODate): ISODate[] {
  const out: ISODate[] = []
  const last = toMs(end)
  for (let ms = toMs(start); ms <= last; ms += DAY_MS) out.push(toISO(ms))
  return out
}

export function yearOf(iso: ISODate): number {
  return Number(iso.slice(0, 4))
}

export function dayOfYear(iso: ISODate): number {
  return Math.round((toMs(iso) - Date.UTC(yearOf(iso), 0, 1)) / DAY_MS) + 1
}

export function todayISO(): ISODate {
  const n = new Date()
  return `${pad(n.getFullYear(), 4)}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`
}
