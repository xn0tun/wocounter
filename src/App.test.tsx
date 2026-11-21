import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import App from './App'
import { todayISO } from './domain/dates'

function memStorage(failSet = false): Storage {
  const m = new Map<string, string>()
  return {
    get length() { return m.size },
    clear: () => m.clear(),
    getItem: (k) => (m.has(k) ? m.get(k)! : null),
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => { m.delete(k) },
    setItem: (k, v) => {
      if (failSet) throw new Error('quota')
      m.set(k, v)
    },
  }
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('App', () => {
  it('shows the empty state with 140 full days left', () => {
    render(<App storage={memStorage()} />)
    expect(screen.getByText('140 full days left')).toBeTruthy()
    expect(screen.getByText('(280 half-days)')).toBeTruthy()
    expect(screen.getByText('No entries yet.')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('adding an entry updates the number and deleting restores it', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const year = todayISO().slice(0, 4)
    render(<App storage={memStorage()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add entry' }))
    expect(screen.getByRole('dialog')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('From'), { target: { value: `${year}-01-05` } })
    fireEvent.click(screen.getByRole('button', { name: 'Saturday' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sunday' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('139 full days left')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Delete/ }))
    expect(screen.getByText('140 full days left')).toBeTruthy()
  })

  it('closes the entry sheet with Escape', () => {
    render(<App storage={memStorage()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add entry' }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the banner when saving fails', () => {
    render(<App storage={memStorage(true)} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add entry' }))
    fireEvent.change(screen.getByLabelText('From'), { target: { value: `${todayISO().slice(0, 4)}-01-05` } })
    for (const day of ['Saturday', 'Sunday']) fireEvent.click(screen.getByRole('button', { name: day }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('alert').textContent).toBe('Could not save to this browser. Export your data.')
  })

  it('names the entry sheet by its heading', () => {
    render(<App storage={memStorage()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add entry' }))
    expect(screen.getByRole('dialog', { name: 'Add entry' })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('tells the user when stored data was unreadable', () => {
    const s = memStorage()
    s.setItem('wocounter:v1', '{broken')
    render(<App storage={s} />)
    expect(screen.getByRole('status').textContent).toBe(
      'Your saved data could not be read. A copy was kept in this browser; your list starts empty.',
    )
  })

  it('shows no recovery notice for a clean start', () => {
    render(<App storage={memStorage()} />)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('shows a History heading', () => {
    render(<App storage={memStorage()} />)
    fireEvent.click(screen.getAllByRole('button', { name: 'History' })[0])
    expect(screen.getByRole('heading', { name: 'History' })).toBeTruthy()
  })

  it('opens settings from the gear button', () => {
    render(<App storage={memStorage()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    expect(screen.getByText('Yearly limit (full days)')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByText('Yearly limit (full days)')).toBeNull()
  })
})
