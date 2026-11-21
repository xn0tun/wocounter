import { t } from '../i18n'

const LETTERS = t('weekdayLetters').split(',')
const NAMES = t('weekdayNamesFull').split(',')

export function WeekdayPicker({ value, onChange }: { value: number[]; onChange: (v: number[]) => void }) {
  const toggle = (d: number) =>
    onChange(value.includes(d) ? value.filter((x) => x !== d) : [...value, d].sort((a, b) => a - b))
  return (
    <div className="weekday-picker" role="group" aria-label={t('formWeekdays')}>
      {LETTERS.map((letter, i) => {
        const d = i + 1
        const on = value.includes(d)
        return (
          <button
            key={d}
            type="button"
            className={on ? 'weekday on' : 'weekday'}
            aria-pressed={on}
            aria-label={NAMES[i]}
            onClick={() => toggle(d)}
          >
            {letter}
          </button>
        )
      })}
    </div>
  )
}
