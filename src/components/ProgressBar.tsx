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
  const total = usedHalves + addedHalves
  const usedW = pct(usedHalves, limitHalves)
  const room = 100 - usedW // space left in the bar after the used fill
  // red: the part of the added span past the limit; it is drawn as the tail of the
  // added span, taking width from the yellow, so the three widths never exceed 100%
  const overW = Math.min(pct(total - Math.max(limitHalves, usedHalves), limitHalves), room)
  const addedW = Math.max(0, Math.min(pct(Math.min(total, limitHalves), limitHalves) - usedW, room - overW))
  return (
    <div className="progress" role="img" aria-label={t('progressLabel')}>
      <div className={usedHalves > limitHalves ? 'progress-used progress-used-over' : 'progress-used'} data-testid="bar-used" style={{ width: `${usedW}%` }} />
      {addedW > 0 && <div className="progress-added" data-testid="bar-added" style={{ width: `${addedW}%` }} />}
      {overW > 0 && <div className="progress-over" data-testid="bar-over" style={{ width: `${overW}%` }} />}
      <span className="progress-marker" data-testid="marker-80" style={{ left: '80%' }} />
      <span className="progress-marker" data-testid="marker-95" style={{ left: '95%' }} />
    </div>
  )
}
