import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EntryForm } from './EntryForm'
import type { Entry } from '../domain/types'

const BASE: Entry = {
  id: 'a', type: 'work', startDate: '2026-03-02', endDate: '2026-04-29',
  weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'X',
}

function setup(entries: Entry[] = [], limitHalves = 280, initial?: Entry) {
  const onSave = vi.fn()
  render(<EntryForm entries={entries} limitHalves={limitHalves} initial={initial} onSave={onSave} onCancel={() => {}} />)
  return onSave
}
const set = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const save = () => screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement

describe('EntryForm', () => {
  it('disables save for a Sat-Sun range with Mon-Fri', () => {
    setup()
    set('From', '2026-05-02')
    set('To', '2026-05-03')
    expect(save().disabled).toBe(true)
    expect(screen.getByText('None of the chosen weekdays falls in this period.')).toBeTruthy()
  })

  it('disables save when end is before start', () => {
    setup()
    set('From', '2026-05-05')
    set('To', '2026-05-04')
    expect(save().disabled).toBe(true)
    expect(screen.getByText('The end date is before the start date.')).toBeTruthy()
  })

  it('defaults end date to start', () => {
    setup()
    set('From', '2026-05-05')
    expect((screen.getByLabelText('To') as HTMLInputElement).value).toBe('2026-05-05')
  })

  it('shows half-day / full day hint', () => {
    setup()
    set('Hours per day', '4')
    expect(screen.getByText(/half-day/)).toBeTruthy()
    set('Hours per day', '4.5')
    expect(screen.getByText(/full day/)).toBeTruthy()
  })

  it('shows the self-employment hint', () => {
    setup()
    expect(screen.getByText(/Self-employment and freelance/)).toBeTruthy()
  })

  it('calls onSave with defaults', () => {
    const onSave = setup()
    set('From', '2026-05-04')
    set('Employer (optional)', '  ACME ')
    fireEvent.click(save())
    expect(onSave).toHaveBeenCalledWith({
      type: 'work', startDate: '2026-05-04', endDate: '2026-05-04',
      weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'ACME',
    })
  })

  it('weekday toggles use aria-pressed and sorted output', () => {
    const onSave = setup()
    set('From', '2026-05-04')
    fireEvent.click(screen.getByRole('button', { name: 'Saturday' }))
    fireEvent.click(screen.getByRole('button', { name: 'Monday' }))
    expect(screen.getByRole('button', { name: 'Monday' }).getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(screen.getByRole('button', { name: 'Monday' }))
    fireEvent.click(save())
    expect(onSave.mock.calls[0][0].weekdays).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('includes id when editing and excludes itself from the impact', () => {
    const onSave = setup([BASE], 86, BASE)
    expect(screen.queryByText(/would exceed/)).toBeNull()
    fireEvent.click(save())
    expect(onSave.mock.calls[0][0].id).toBe('a')
  })

  it('warns when the limit is exceeded but keeps save enabled', () => {
    setup([BASE], 280)
    set('From', '2026-05-04')
    set('To', '2026-09-18')
    expect(
      screen.getByText('This would exceed your limit by 3 days. You need consent from the Ausländerbehörde.'),
    ).toBeTruthy()
    expect(save().disabled).toBe(false)
  })

  it('shows a yellow note when 95% is crossed', () => {
    setup([BASE], 100)
    set('From', '2026-06-01')
    set('To', '2026-06-05')
    expect(screen.getByText(/past 95% of your limit for 2026/)).toBeTruthy()
  })

  it('shows the impact per affected year for a range crossing New Year', () => {
    setup()
    set('From', '2026-12-28')
    set('To', '2027-01-08')
    expect(screen.getByText('Impact on 2026: 0 \u2192 4 of 140 days')).toBeTruthy()
    expect(screen.getByText('Impact on 2027: 0 \u2192 6 of 140 days')).toBeTruthy()
  })

  it('shows no validation error while pristine', () => {
    setup()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(save().disabled).toBe(true)
    set('From', '2026-05-05')
    set('To', '2026-05-04')
    expect(screen.getByRole('alert')).toBeTruthy()
  })
})
