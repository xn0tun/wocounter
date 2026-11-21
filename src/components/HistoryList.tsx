import { t } from '../i18n'
import type { Entry, EntryType } from '../domain/types'
import { COUNTED_TYPES } from '../domain/types'
import { halvesByYear } from '../domain/calc'
import { formatDays } from '../domain/halves'

const MONTHS = t('monthNamesFull').split(',')
const SHORT = [t('weekdayMon'), t('weekdayTue'), t('weekdayWed'), t('weekdayThu'), t('weekdayFri'), t('weekdaySat'), t('weekdaySun')]
const TYPE_LABELS: Record<EntryType, Parameters<typeof t>[0]> = {
  work: 'typeWork',
  voluntary_internship: 'typeVoluntaryInternship',
  mandatory_internship: 'typeMandatoryInternship',
  university_assistant: 'typeUniversityAssistant',
}

function weekdaysText(days: number[]): string {
  const d = [...days].sort((a, b) => a - b)
  if (d.length > 1 && d.every((x, i) => x === d[0] + i)) return `${SHORT[d[0] - 1]}–${SHORT[d[d.length - 1] - 1]}`
  return d.map((x) => SHORT[x - 1]).join(', ')
}

function monthHeading(startDate: string): string {
  const [y, m] = startDate.split('-')
  return `${MONTHS[Number(m) - 1]} ${y}`
}

function costHalves(e: Entry): number {
  let sum = 0
  for (const v of halvesByYear([e]).values()) sum += v
  return sum
}

type Props = { entries: Entry[]; onEdit: (id: string) => void; onDelete: (id: string) => void }

export function HistoryList({ entries, onEdit, onDelete }: Props) {
  if (entries.length === 0) {
    return (
      <div className="history">
        <h2>{t('historyTitle')}</h2>
        <p className="history-empty">{t('historyEmpty')}</p>
      </div>
    )
  }

  const sorted = [...entries].sort((a, b) => (a.startDate < b.startDate ? 1 : a.startDate > b.startDate ? -1 : 0))
  const groups: { key: string; heading: string; rows: Entry[] }[] = []
  for (const e of sorted) {
    const key = e.startDate.slice(0, 7)
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.rows.push(e)
    else groups.push({ key, heading: monthHeading(e.startDate), rows: [e] })
  }

  return (
    <div className="history">
      <h2>{t('historyTitle')}</h2>
      {groups.map((g) => (
        <section key={g.key} className="history-group">
          <h3>{g.heading}</h3>
          <ul>
            {g.rows.map((e) => {
              const counted = COUNTED_TYPES.includes(e.type)
              const range = t('historyDateRange', { start: e.startDate, end: e.endDate })
              return (
                <li key={e.id} className="history-row">
                  <div className="history-main">
                    <strong>{t(TYPE_LABELS[e.type])}</strong>
                    <span className={counted ? 'tag tag-counts' : 'tag tag-not'}>
                      {t(counted ? 'historyTagCounts' : 'historyNotCounted')}
                    </span>
                    {e.employer && <span className="history-employer">{e.employer}</span>}
                  </div>
                  <div className="history-meta">
                    <span>{range}</span>
                    <span>{weekdaysText(e.weekdays)}</span>
                    <span>{t('historyHours', { n: e.hoursPerDay })}</span>
                    <span className="history-cost">
                      {t('historyCost', { n: counted ? formatDays(costHalves(e)) : 0 })}
                    </span>
                  </div>
                  <div className="history-actions">
                    <button type="button" aria-label={`${t('historyEdit')} ${range}`} onClick={() => onEdit(e.id)}>
                      {t('historyEdit')}
                    </button>
                    <button
                      type="button"
                      aria-label={`${t('historyDelete')} ${range}`}
                      onClick={() => {
                        if (window.confirm(t('historyDeleteConfirm'))) onDelete(e.id)
                      }}
                    >
                      {t('historyDelete')}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
