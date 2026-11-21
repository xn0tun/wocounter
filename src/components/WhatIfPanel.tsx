import { useState } from 'react'
import { t } from '../i18n'
import type { Entry, EntryType } from '../domain/types'
import { validateEntry, type DraftError } from '../domain/validate'
import { simulate } from '../domain/whatif'
import { yearStatus } from '../domain/calc'
import { formatDays, hoursToHalves } from '../domain/halves'
import { WeekdayPicker } from './WeekdayPicker'
import { impactNote } from './impactNote'
import ProgressBar from './ProgressBar'

type Props = {
  entries: Entry[]
  limitHalves: number
  onSaveAsEntry: (draft: Omit<Entry, 'id'>) => void
}

const TYPES: [EntryType, Parameters<typeof t>[0]][] = [
  ['work', 'typeWork'],
  ['voluntary_internship', 'typeVoluntaryInternship'],
]

const ERROR_KEYS: Record<DraftError, Parameters<typeof t>[0]> = {
  'bad-date': 'formErrorBadDate',
  'end-before-start': 'formErrorEndBeforeStart',
  'no-weekdays': 'formErrorNoWeekdays',
  'bad-hours': 'formErrorBadHours',
  'range-too-long': 'formErrorRangeTooLong',
  'no-matching-days': 'formErrorNoMatchingDays',
}

export function WhatIfPanel({ entries, limitHalves, onSaveAsEntry }: Props) {
  const [type, setType] = useState<EntryType>('work')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5])
  const [hours, setHours] = useState('8')

  const onStart = (v: string) => {
    if (endDate === '' || endDate === startDate) setEndDate(v)
    setStartDate(v)
  }

  const hoursNum = hours.trim() === '' ? NaN : Number(hours)
  const draft: Omit<Entry, 'id'> = {
    type,
    startDate,
    endDate,
    weekdays: [...weekdays].sort((a, b) => a - b),
    hoursPerDay: hoursNum,
    employer: '',
  }
  const errors = validateEntry(draft)
  const shownErrors = startDate === '' && endDate === '' ? errors.filter((e) => e !== 'bad-date') : errors
  const impacts = errors.length === 0 ? simulate(entries, draft, limitHalves) : []
  const perDay = hoursToHalves(hoursNum) ?? 1
  const halves = hoursToHalves(hoursNum)

  return (
    <section className="whatif">
      <h2>{t('whatIfTitle')}</h2>
      <p className="hint">{t('whatIfIntro')}</p>
      <label>
        {t('formType')}
        <select value={type} onChange={(e) => setType(e.target.value as EntryType)}>
          {TYPES.map(([v, k]) => (
            <option key={v} value={v}>{t(k)}</option>
          ))}
        </select>
      </label>
      <label>
        {t('formStartDate')}
        <input type="date" value={startDate} onChange={(e) => onStart(e.target.value)} />
      </label>
      <label>
        {t('formEndDate')}
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </label>
      <div className="field">
        <span>{t('formWeekdays')}</span>
        <WeekdayPicker value={weekdays} onChange={setWeekdays} />
      </div>
      <label>
        {t('formHours')}
        <input type="number" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} />
      </label>
      {halves !== null && (
        <p className="hours-hint">{t(halves === 1 ? 'formHoursHalfDay' : 'formHoursFullDay')}</p>
      )}
      {shownErrors.map((e) => (
        <p key={e} className="form-error" role="alert">{t(ERROR_KEYS[e])}</p>
      ))}
      {impacts.map((i) => {
        const over = i.overByHalves > 0
        const level = yearStatus(i.afterHalves, i.limitHalves).level
        const note = impactNote(i, false)
        const cls = over ? 'red' : note || level !== 'green' ? 'yellow' : 'green'
        return (
          <section key={i.year} className="whatif-year" aria-label={String(i.year)}>
            <h3>{i.year}</h3>
            <ProgressBar usedHalves={i.beforeHalves} addedHalves={i.addedHalves} limitHalves={i.limitHalves} />
            <p className="hint">
              {t('whatIfNowAfter', {
                a: formatDays(i.beforeHalves),
                b: formatDays(i.afterHalves),
                limit: formatDays(i.limitHalves),
              })}
            </p>
            <p>{t('whatIfDaysAdded', { n: i.addedHalves / perDay })}</p>
            <p className={`whatif-result whatif-result-${cls}`}>
              {over
                ? t('overLimit', { n: formatDays(i.overByHalves) })
                : t('whatIfFitsResult', { m: formatDays(i.remainingAfterHalves) })}
            </p>
            {note && !over && <p className="impact-warn">{note.text}</p>}
          </section>
        )
      })}
      <div className="form-actions">
        <button type="button" disabled={errors.length > 0} onClick={() => onSaveAsEntry(draft)}>
          {t('whatIfSaveAsEntry')}
        </button>
      </div>
    </section>
  )
}
