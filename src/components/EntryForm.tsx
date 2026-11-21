import { useState } from 'react'
import { t } from '../i18n'
import type { Entry, EntryType } from '../domain/types'
import { validateEntry, type DraftError } from '../domain/validate'
import { simulate, thresholdsCrossed } from '../domain/whatif'
import { formatDays, hoursToHalves } from '../domain/halves'
import { WeekdayPicker } from './WeekdayPicker'

type Props = {
  initial?: Entry
  entries: Entry[]
  limitHalves: number
  onSave: (e: Omit<Entry, 'id'> & { id?: string }) => void
  onCancel: () => void
}

const TYPES: [EntryType, Parameters<typeof t>[0]][] = [
  ['work', 'typeWork'],
  ['voluntary_internship', 'typeVoluntaryInternship'],
  ['mandatory_internship', 'typeMandatoryInternship'],
  ['university_assistant', 'typeUniversityAssistant'],
]

const ERROR_KEYS: Record<DraftError, Parameters<typeof t>[0]> = {
  'bad-date': 'formErrorBadDate',
  'end-before-start': 'formErrorEndBeforeStart',
  'no-weekdays': 'formErrorNoWeekdays',
  'bad-hours': 'formErrorBadHours',
  'range-too-long': 'formErrorRangeTooLong',
  'no-matching-days': 'formErrorNoMatchingDays',
}

export function EntryForm({ initial, entries, limitHalves, onSave, onCancel }: Props) {
  const [type, setType] = useState<EntryType>(initial?.type ?? 'work')
  const [startDate, setStartDate] = useState(initial?.startDate ?? '')
  const [endDate, setEndDate] = useState(initial?.endDate ?? '')
  const [weekdays, setWeekdays] = useState<number[]>(initial?.weekdays ?? [1, 2, 3, 4, 5])
  const [hours, setHours] = useState(String(initial?.hoursPerDay ?? 8))
  const [employer, setEmployer] = useState(initial?.employer ?? '')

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
    employer: employer.trim(),
  }
  const errors = validateEntry(draft)
  const halves = hoursToHalves(hoursNum)
  const impacts = errors.length === 0 ? simulate(entries, draft, limitHalves, initial?.id) : []
  const multiYear = impacts.length > 1

  const notes = impacts.flatMap((i) => {
    const prefix = multiYear ? t('formImpactYearPrefix', { year: i.year }) : ''
    if (i.overByHalves > 0) {
      return [{ red: true, key: `over-${i.year}`, text: prefix + t('overLimit', { n: formatDays(i.overByHalves) }) }]
    }
    const c = thresholdsCrossed(i.beforeHalves, i.afterHalves, i.limitHalves)
    if (c.warn95) return [{ red: false, key: `95-${i.year}`, text: t('formImpactThreshold95', { year: i.year }) }]
    if (c.warn80) return [{ red: false, key: `80-${i.year}`, text: t('formImpactThreshold80', { year: i.year }) }]
    return []
  })

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (errors.length > 0) return
    onSave(initial ? { ...draft, id: initial.id } : draft)
  }

  return (
    <form className="entry-form" onSubmit={submit}>
      <h2>{t(initial ? 'formEditTitle' : 'formAddTitle')}</h2>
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
      <label>
        {t('formEmployer')}
        <input type="text" value={employer} onChange={(e) => setEmployer(e.target.value)} />
      </label>
      <p className="hint">{t('selfEmploymentHint')}</p>
      {errors.map((e) => (
        <p key={e} className="form-error" role="alert">{t(ERROR_KEYS[e])}</p>
      ))}
      {notes.map((n) => (
        <p key={n.key} className={n.red ? 'impact impact-over' : 'impact impact-warn'}>{n.text}</p>
      ))}
      <div className="form-actions">
        <button type="submit" disabled={errors.length > 0}>{t('formSave')}</button>
        <button type="button" onClick={onCancel}>{t('formCancel')}</button>
      </div>
    </form>
  )
}
