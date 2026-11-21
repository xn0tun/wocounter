import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SettingsDialog } from './SettingsDialog'
import { emptyState, serializeState } from '../storage/state'
import type { AppState } from '../domain/types'

const STATE: AppState = emptyState()

function setup(state: AppState = STATE) {
  const onSetLimit = vi.fn()
  const onImport = vi.fn()
  const onClose = vi.fn()
  render(<SettingsDialog state={state} onSetLimit={onSetLimit} onImport={onImport} onClose={onClose} />)
  return { onSetLimit, onImport, onClose }
}
const limitInput = () => screen.getByLabelText('Yearly limit (full days)') as HTMLInputElement
const saveLimit = () => fireEvent.click(screen.getByRole('button', { name: 'Save limit' }))
const chooseFile = (content: string) => {
  const file = new File([content], 'data.json', { type: 'application/json' })
  const input = screen.getByLabelText('Import JSON') as HTMLInputElement
  fireEvent.change(input, { target: { files: [file] } })
  return input
}

afterEach(() => vi.restoreAllMocks())

describe('SettingsDialog limit', () => {
  it('starts from the stored limit and shows half-days live', () => {
    setup()
    expect(limitInput().value).toBe('140')
    expect(screen.getByText('= 280 half-days')).toBeTruthy()
    fireEvent.change(limitInput(), { target: { value: '150' } })
    expect(screen.getByText('= 300 half-days')).toBeTruthy()
  })

  it.each(['0', '141.5', '400', ''])('rejects %j', (v) => {
    const { onSetLimit } = setup()
    fireEvent.change(limitInput(), { target: { value: v } })
    saveLimit()
    expect(screen.getByText('Enter a whole number from 1 to 366.')).toBeTruthy()
    expect(onSetLimit).not.toHaveBeenCalled()
  })

  it('saves a valid limit', () => {
    const { onSetLimit } = setup()
    fireEvent.change(limitInput(), { target: { value: '150' } })
    saveLimit()
    expect(onSetLimit).toHaveBeenCalledWith(150)
    expect(screen.queryByText('Enter a whole number from 1 to 366.')).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('Limit saved.')
    fireEvent.change(limitInput(), { target: { value: '151' } })
    expect(screen.queryByRole('status')).toBeNull()
  })
})

describe('SettingsDialog misc', () => {
  it('shows the self-employment hint and closes', () => {
    const { onClose } = setup()
    expect(screen.getByText(/Self-employment and freelance work/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalled()
  })
})

describe('SettingsDialog export', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('downloads from an attached anchor and revokes the object URL later', () => {
    vi.useFakeTimers()
    const create = vi.fn(() => 'blob:x')
    const revoke = vi.fn()
    vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: revoke })
    let name = ''
    let attached = false
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      name = this.download
      attached = document.body.contains(this)
    })
    setup()
    fireEvent.click(screen.getByRole('button', { name: 'Export JSON' }))
    expect(create).toHaveBeenCalledTimes(1)
    expect(name).toMatch(/^wocounter-\d{4}-\d{2}-\d{2}\.json$/)
    expect(attached).toBe(true)
    expect(document.querySelector('a[download]')).toBeNull()
    expect(revoke).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1000)
    expect(revoke).toHaveBeenCalledWith('blob:x')
  })
})

describe('SettingsDialog import', () => {
  it('shows the parse error for invalid JSON and does not import', async () => {
    const confirm = vi.spyOn(window, 'confirm')
    const { onImport } = setup()
    chooseFile('not json')
    expect(await screen.findByText('The file is not valid JSON.')).toBeTruthy()
    expect(confirm).not.toHaveBeenCalled()
    expect(onImport).not.toHaveBeenCalled()
  })

  it('does not import when the user declines', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const { onImport } = setup()
    chooseFile(serializeState(STATE))
    await waitFor(() => expect(confirm).toHaveBeenCalledWith('Replace all current data?'))
    expect(onImport).not.toHaveBeenCalled()
  })

  it('imports the parsed state when confirmed', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const incoming: AppState = { ...STATE, settings: { limitDays: 100 } }
    const { onImport } = setup()
    const input = chooseFile(serializeState(incoming))
    await waitFor(() => expect(onImport).toHaveBeenCalledWith(incoming))
    expect(input.value).toBe('')
    expect((await screen.findByRole('status')).textContent).toBe('Data imported.')
    expect(limitInput().value).toBe('100')
  })
})
