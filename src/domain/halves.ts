/** Hours worked in a day -> half-days counted (null if invalid). */
export function hoursToHalves(hours: number): 1 | 2 | null {
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24) return null
  return hours <= 4 ? 1 : 2
}

/** Half-days -> display string in days, e.g. 195 -> "97.5". */
export function formatDays(halves: number): string {
  const sign = halves < 0 ? '-' : ''
  const abs = Math.abs(halves)
  const whole = Math.floor(abs / 2)
  return `${sign}${whole}${abs % 2 ? '.5' : ''}`
}
