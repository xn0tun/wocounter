import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import HomePanel from './HomePanel'
import Disclaimer from './Disclaimer'
import ProgressBar from './ProgressBar'
import { en } from '../i18n'
import type { Entry } from '../domain/types'

const BASE: Entry = {
  id: 'a', type: 'work', startDate: '2026-03-02', endDate: '2026-04-29',
  weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'X',
}
// 140 calendar days from 2026-01-01 to 2026-05-20, all weekdays, full days = 280 halves
const FULL140: Entry = { ...BASE, id: 'f', startDate: '2026-01-01', endDate: '2026-05-20', weekdays: [1, 2, 3, 4, 5, 6, 7] }
const EXTRA_DAY: Entry = { ...BASE, id: 'g', startDate: '2026-06-01', endDate: '2026-06-01', weekdays: [1, 2, 3, 4, 5, 6, 7] }

function renderHome(entries: Entry[], limitDays = 140, today = '2026-06-15', onAdd = vi.fn()) {
  render(<HomePanel entries={entries} limitDays={limitDays} today={today} onAdd={onAdd} />)
  return onAdd
}

describe('HomePanel', () => {
  it('shows remaining days, half-days and tiles', () => {
    renderHome([BASE])
    expect(screen.getByText('97 full days left')).toBeInTheDocument()
    expect(screen.getByText('(194 half-days)')).toBeInTheDocument()
    expect(within(screen.getByTestId('tile-used')).getByText('43')).toBeInTheDocument()
    expect(within(screen.getByTestId('tile-left')).getByText('97')).toBeInTheDocument()
    expect(within(screen.getByTestId('tile-limit')).getByText('140')).toBeInTheDocument()
  })

  it('exactly at the limit is 0 left, not over', () => {
    renderHome([FULL140])
    expect(screen.getByText('0 full days left')).toBeInTheDocument()
    expect(screen.queryByText(/Over the limit/)).toBeNull()
    expect(within(screen.getByTestId('tile-left')).getByText('0')).toBeInTheDocument()
  })

  it('one day over shows singular over-limit state', () => {
    renderHome([FULL140, EXTRA_DAY])
    expect(screen.getByText('Over the limit by 1 day')).toBeInTheDocument()
    expect(within(screen.getByTestId('tile-left')).getByText('0')).toBeInTheDocument()
    expect(screen.getByTestId('ring')).toHaveAttribute('data-level', 'red')
  })

  it('lowered limit puts BASE over the limit (plural)', () => {
    renderHome([BASE], 30)
    expect(screen.getByText('Over the limit by 13 days')).toBeInTheDocument()
  })

  it('early year shows insufficient forecast', () => {
    renderHome([BASE], 140, '2026-02-10')
    expect(screen.getByText('Not enough data for a forecast')).toBeInTheDocument()
  })

  it('shows a date forecast without time-zone effects', () => {
    // 86 halves by day 166, 14 left: ceil(14 * 166 / 86) = 28 days after 15 Jun
    renderHome([BASE], 50)
    expect(screen.getByText('At this pace the limit runs out around 13 Jul 2026')).toBeInTheDocument()
  })

  it('shows beyond-year forecast', () => {
    renderHome([BASE])
    expect(screen.getByText('The limit should last until the end of the year')).toBeInTheDocument()
  })

  it('shows none forecast', () => {
    renderHome([], 140, '2026-06-15')
    expect(screen.getByText('No work logged yet')).toBeInTheDocument()
  })

  it('says no work done yet when only future entries exist', () => {
    renderHome([EXTRA_DAY], 140, '2026-05-15')
    expect(screen.getByText('No work done yet this year')).toBeInTheDocument()
    expect(screen.queryByText('No work logged yet')).toBeNull()
  })

  it('calls onAdd', () => {
    const onAdd = renderHome([BASE])
    fireEvent.click(screen.getByRole('button', { name: 'Add entry' }))
    expect(onAdd).toHaveBeenCalledTimes(1)
  })
})

describe('Disclaimer', () => {
  it('keeps the full fixed text in the document and toggles', () => {
    const { container } = render(<Disclaimer />)
    expect(container.textContent).toContain(en.disclaimer)
    const btn = screen.getByRole('button', { name: 'Read more' })
    fireEvent.click(btn)
    expect(screen.getByRole('button', { name: 'Show less' })).toBeInTheDocument()
    expect(container.textContent).toContain(en.disclaimer)
  })
})

describe('ProgressBar', () => {
  it('renders markers at 80% and 95%', () => {
    render(<ProgressBar usedHalves={100} limitHalves={280} />)
    expect(screen.getByTestId('marker-80')).toHaveStyle({ left: '80%' })
    expect(screen.getByTestId('marker-95')).toHaveStyle({ left: '95%' })
    expect(screen.getByTestId('bar-used')).toHaveStyle({ width: `${(100 / 280) * 100}%` })
    expect(screen.queryByTestId('bar-added')).toBeNull()
  })

  const w = (id: string) => parseFloat(screen.getByTestId(id).style.width)

  it('added within the limit is yellow only', () => {
    render(<ProgressBar usedHalves={100} addedHalves={40} limitHalves={280} />)
    expect(w('bar-used')).toBeCloseTo((100 / 280) * 100)
    expect(w('bar-added')).toBeCloseTo((40 / 280) * 100)
    expect(screen.queryByTestId('bar-over')).toBeNull()
  })

  it('added crossing the limit ends in red and never exceeds 100%', () => {
    render(<ProgressBar usedHalves={260} addedHalves={40} limitHalves={280} />)
    expect(w('bar-used')).toBeCloseTo((260 / 280) * 100)
    expect(w('bar-over')).toBeCloseTo((20 / 280) * 100)
    expect(screen.queryByTestId('bar-added')).toBeNull()
    expect(w('bar-used') + w('bar-over')).toBeLessThanOrEqual(100 + 1e-9)
  })

  it('keeps some yellow before the red tail when room allows', () => {
    render(<ProgressBar usedHalves={200} addedHalves={100} limitHalves={280} />)
    expect(w('bar-used') + w('bar-added') + w('bar-over')).toBeCloseTo(100)
    expect(w('bar-over')).toBeCloseTo((20 / 280) * 100)
    expect(w('bar-added')).toBeCloseTo((60 / 280) * 100) // red takes its width from yellow: 80 - 20
  })

  it('used already over the limit fills the bar without overflow', () => {
    render(<ProgressBar usedHalves={300} addedHalves={10} limitHalves={280} />)
    expect(w('bar-used')).toBe(100)
    expect(screen.queryByTestId('bar-added')).toBeNull()
    expect(screen.queryByTestId('bar-over')).toBeNull()
  })

  it('colours the used fill red once usage is over the limit', () => {
    const { rerender } = render(<ProgressBar usedHalves={280} limitHalves={280} />)
    expect(screen.getByTestId('bar-used').className).not.toContain('progress-used-over')
    rerender(<ProgressBar usedHalves={300} limitHalves={280} />)
    expect(screen.getByTestId('bar-used').className).toContain('progress-used-over')
  })
})
