import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HistoryList } from './HistoryList'
import type { Entry } from '../domain/types'

const A: Entry = {
  id: 'a', type: 'work', startDate: '2026-03-02', endDate: '2026-03-06',
  weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'Acme',
}
const B: Entry = { ...A, id: 'b', type: 'university_assistant', startDate: '2026-04-06', endDate: '2026-04-10', employer: 'Uni' }

afterEach(() => vi.restoreAllMocks())

describe('HistoryList', () => {
  it('groups by month, newest first', () => {
    render(<HistoryList entries={[A, B]} onEdit={() => {}} onDelete={() => {}} />)
    const heads = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(heads).toEqual(['April 2026', 'March 2026'])
  })

  it('shows not counted with 0 days, and cost for counted', () => {
    render(<HistoryList entries={[B]} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getAllByText(/not counted/i).length).toBeGreaterThan(0)
    expect(screen.getByText('0 days')).toBeTruthy()
    expect(screen.getByText('Mon–Fri')).toBeTruthy()
  })

  it('shows cost in full days for counted entries', () => {
    render(<HistoryList entries={[A]} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('5 days')).toBeTruthy()
  })

  it('shows the empty state', () => {
    render(<HistoryList entries={[]} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('No entries yet.')).toBeTruthy()
  })

  it('does not delete when confirm is declined; deletes when accepted', () => {
    const onDelete = vi.fn()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<HistoryList entries={[A]} onEdit={() => {}} onDelete={onDelete} />)
    const btn = screen.getByRole('button', { name: /Delete/ })
    fireEvent.click(btn)
    expect(onDelete).not.toHaveBeenCalled()
    confirm.mockReturnValue(true)
    fireEvent.click(btn)
    expect(onDelete).toHaveBeenCalledWith('a')
  })

  it('calls onEdit', () => {
    const onEdit = vi.fn()
    render(<HistoryList entries={[A]} onEdit={onEdit} onDelete={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /Edit/ }))
    expect(onEdit).toHaveBeenCalledWith('a')
  })
})
