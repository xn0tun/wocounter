import { t } from '../i18n'
import { formatDays } from '../domain/halves'
import { thresholdsCrossed, type YearImpact } from '../domain/whatif'

/** The over-limit or 80%/95% note for one year of a simulated entry, or null when there is nothing to warn about. */
export function impactNote(i: YearImpact, multiYear: boolean): { red: boolean; text: string } | null {
  if (i.overByHalves > 0) {
    const prefix = multiYear ? t('formImpactYearPrefix', { year: i.year }) : ''
    return { red: true, text: prefix + t('overLimit', { n: formatDays(i.overByHalves) }) }
  }
  const c = thresholdsCrossed(i.beforeHalves, i.afterHalves, i.limitHalves)
  if (c.warn95) return { red: false, text: t('formImpactThreshold95', { year: i.year }) }
  if (c.warn80) return { red: false, text: t('formImpactThreshold80', { year: i.year }) }
  return null
}
