import type { Level } from '../domain/calc'
import { formatDays } from '../domain/halves'
import { t } from '../i18n'

const R = 52
const C = 2 * Math.PI * R

export default function Ring({ usedHalves, limitHalves, level }: { usedHalves: number; limitHalves: number; level: Level }) {
  const fraction = limitHalves > 0 ? Math.min(usedHalves / limitHalves, 1) : 1
  const left = formatDays(Math.max(0, limitHalves - usedHalves))
  return (
    <svg
      className="ring"
      viewBox="0 0 120 120"
      role="img"
      aria-label={t('ringLabel', { n: left, limit: formatDays(limitHalves) })}
      data-testid="ring"
      data-level={level}
    >
      <circle className="ring-track" cx="60" cy="60" r={R} fill="none" strokeWidth="10" />
      <circle
        className={`ring-fill ring-${level}`}
        cx="60"
        cy="60"
        r={R}
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={C * (1 - fraction)}
        transform="rotate(-90 60 60)"
      />
      <text className="ring-number" x="60" y="68" textAnchor="middle">
        {left}
      </text>
    </svg>
  )
}
