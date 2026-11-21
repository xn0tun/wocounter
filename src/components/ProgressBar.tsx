import { t } from '../i18n'

const pct = (halves: number, limit: number) => Math.min(100, Math.max(0, (halves / limit) * 100))

export default function ProgressBar({
  usedHalves,
  addedHalves = 0,
  limitHalves,
}: {
  usedHalves: number
  addedHalves?: number
  limitHalves: number
}) {
  const usedW = pct(usedHalves, limitHalves)
  const addedW = Math.max(0, pct(usedHalves + addedHalves, limitHalves) - usedW)
  // the part of the added segment beyond the limit is red; flex shrinking fits it into the bar
  const overW = pct(Math.max(0, usedHalves + addedHalves - Math.max(limitHalves, usedHalves)), limitHalves)
  return (
    <div className="progress" role="img" aria-label={t('progressLabel')}>
      <div className="progress-used" data-testid="bar-used" style={{ width: `${usedW}%` }} />
      {addedW > 0 && <div className="progress-added" data-testid="bar-added" style={{ width: `${addedW}%` }} />}
      {overW > 0 && <div className="progress-over" data-testid="bar-over" style={{ width: `${overW}%` }} />}
      <span className="progress-marker" data-testid="marker-80" style={{ left: '80%' }} />
      <span className="progress-marker" data-testid="marker-95" style={{ left: '95%' }} />
    </div>
  )
}
