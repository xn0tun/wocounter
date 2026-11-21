import { halvesInYear, yearStatus } from '../domain/calc'
import { parseISO, yearOf, type ISODate } from '../domain/dates'
import { forecast, type Forecast } from '../domain/forecast'
import { formatDays } from '../domain/halves'
import type { Entry } from '../domain/types'
import { t } from '../i18n'
import ProgressBar from './ProgressBar'
import Ring from './Ring'

function formatDate(iso: ISODate): string {
  const p = parseISO(iso)
  if (!p) return iso
  return `${p.d} ${t('monthNames').split(',')[p.m - 1]} ${p.y}`
}

function forecastText(f: Forecast, usedThisYear: number): string {
  switch (f.kind) {
    case 'exhausted': return t('forecastExhausted')
    case 'insufficient': return t('forecastInsufficient')
    case 'none': return t(usedThisYear > 0 ? 'forecastNoneYet' : 'forecastNone')
    case 'beyond-year': return t('forecastBeyondYear')
    case 'date': return t('forecastDate', { date: formatDate(f.date) })
  }
}

export default function HomePanel({
  entries,
  limitDays,
  today,
  onAdd,
}: {
  entries: Entry[]
  limitDays: number
  today: ISODate
  onAdd: () => void
}) {
  const year = yearOf(today)
  const used = halvesInYear(entries, year)
  const status = yearStatus(used, limitDays * 2)
  const over = status.remainingHalves < 0
  const leftHalves = Math.max(0, status.remainingHalves)
  const overDays = formatDays(-status.remainingHalves)
  const f = forecast(halvesInYear(entries, year, today), status.remainingHalves, today)

  return (
    <section className="home">
      <h2>{t('homeYearTitle', { year })}</h2>
      <Ring usedHalves={used} limitHalves={status.limitHalves} level={status.level} />
      <p className={`headline${over ? ' headline-over' : ''}`}>
        {over
          ? t(overDays === '1' ? 'homeOverLimitDay' : 'homeOverLimitDays', { n: overDays })
          : t('homeRemainingFull', { n: formatDays(leftHalves) })}
      </p>
      <p className="muted">{t('homeRemainingHalves', { n: leftHalves })}</p>
      <ProgressBar usedHalves={used} limitHalves={status.limitHalves} />
      <div className="tiles">
        <div className="tile" data-testid="tile-used">
          <span className="tile-value">{formatDays(used)}</span>
          <span className="tile-label">{t('homeUsed')}</span>
        </div>
        <div className="tile" data-testid="tile-left">
          <span className="tile-value">{formatDays(leftHalves)}</span>
          <span className="tile-label">{t('homeLeft')}</span>
        </div>
        <div className="tile" data-testid="tile-limit">
          <span className="tile-value">{limitDays}</span>
          <span className="tile-label">{t('homeLimit')}</span>
        </div>
      </div>
      <p className="forecast">
        <strong>{t('forecastTitle')}: </strong>
        {forecastText(f, used)}
      </p>
      <button type="button" className="primary" onClick={onAdd}>
        {t('homeAddEntry')}
      </button>
    </section>
  )
}
