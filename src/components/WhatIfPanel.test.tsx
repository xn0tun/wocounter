import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { WhatIfPanel } from './WhatIfPanel'
import type { Entry } from '../domain/types'

const BASE: Entry = {
  id: 'a', type: 'work', startDate: '2026-03-02', endDate: '2026-04-29',
  weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'X',
}

function setup(limitHalves = 280) {
  const onSave = vi.fn()
  render(<WhatIfPanel entries={[BASE]} limitHalves={limitHalves} onSaveAsEntry={onSave} />)
  return onSave
}
const set = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const saveBtn = () => screen.getByRole('button', { name: 'Save as entry' }) as HTMLButtonElement

describe('WhatIfPanel', () => {
  it('shows a fitting result', () => {
    setup()
    set('From', '2026-07-01')
    set('To', '2026-09-30')
    expect(screen.getByText(/66 working days/)).toBeTruthy()
    expect(screen.getByText(/Fits/)).toBeTruthy()
    expect(screen.getByText(/31 full days left/)).toBeTruthy()
  })

  it('shows the over-limit message', () => {
    setup(200)
    set('From', '2026-07-01')
    set('To', '2026-09-30')
    expect(screen.getByText(/exceed your limit by 9 days/)).toBeTruthy()
    expect(screen.queryByText(/Fits/)).toBeNull()
  })

  it('exactly at the limit fits with 0 left', () => {
    setup(218)
    set('From', '2026-07-01')
    set('To', '2026-09-30')
    expect(screen.getByText(/Fits.*0 full days left/)).toBeTruthy()
    expect(screen.queryByText(/exceed/)).toBeNull()
  })

  it('shows two year sections across New Year', () => {
    setup()
    set('From', '2026-12-28')
    set('To', '2027-01-08')
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual(['2026', '2027'])
  })

  it('shows no result and disables save without a valid range', () => {
    setup()
    expect(screen.queryByRole('region')).toBeNull()
    expect(screen.queryByText(/Fits/)).toBeNull()
    expect(saveBtn().disabled).toBe(true)
    set('From', '2026-05-02')
    set('To', '2026-05-03')
    expect(screen.queryByRole('region')).toBeNull()
    expect(screen.getByText('None of the chosen weekdays falls in this period.')).toBeTruthy()
    expect(saveBtn().disabled).toBe(true)
  })

  it('offers only work and voluntary internship', () => {
    setup()
    const opts = Array.from((screen.getByLabelText('Type') as HTMLSelectElement).options).map((o) => o.value)
    expect(opts).toEqual(['work', 'voluntary_internship'])
  })

  it('save as entry passes the entered values', () => {
    const onSave = setup()
    set('Type', 'voluntary_internship')
    set('From', '2026-07-01')
    set('To', '2026-07-10')
    set('Hours per day', '4')
    fireEvent.click(saveBtn())
    expect(onSave).toHaveBeenCalledWith({
      type: 'voluntary_internship', startDate: '2026-07-01', endDate: '2026-07-10',
      weekdays: [1, 2, 3, 4, 5], hoursPerDay: 4, employer: '',
    })
  })

  it('warns at 95% but still shows Fits in yellow', () => {
    setup(100)
    set('From', '2026-06-01')
    set('To', '2026-06-05')
    expect(screen.getByText(/Fits/).className).toContain('whatif-result-yellow')
    expect(screen.getByText(/past 95% of your limit for 2026/)).toBeTruthy()
  })

  it('has no warning note when far below the thresholds', () => {
    setup()
    set('From', '2026-07-01')
    set('To', '2026-07-03')
    expect(screen.queryByText(/past \d+% of your limit/)).toBeNull()
    expect(screen.getByText(/Fits/).className).toContain('whatif-result-green')
  })

  it('shows no validation error while pristine', () => {
    setup()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
