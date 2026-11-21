import { useState } from 'react'
import { t } from '../i18n'
import type { AppState } from '../domain/types'
import { todayISO } from '../domain/dates'
import { exportFileName, parseState, serializeState } from '../storage/state'

type Props = {
  state: AppState
  onSetLimit: (n: number) => void
  onImport: (s: AppState) => void
  onClose: () => void
}

const isValidLimit = (n: number) => Number.isInteger(n) && n >= 1 && n <= 366

function download(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function SettingsDialog({ state, onSetLimit, onImport, onClose }: Props) {
  const [limit, setLimit] = useState(String(state.settings.limitDays))
  const [limitError, setLimitError] = useState(false)
  const [importError, setImportError] = useState('')
  const [status, setStatus] = useState<'' | 'limit' | 'import'>('')

  const limitNum = limit.trim() === '' ? NaN : Number(limit)
  const valid = isValidLimit(limitNum)

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!valid) {
      setLimitError(true)
      setStatus('')
      return
    }
    setLimitError(false)
    onSetLimit(limitNum)
    setStatus('limit')
  }

  const onFile = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const input = ev.target
    const file = input.files?.[0]
    if (!file) return
    const text = await file.text()
    input.value = ''
    const result = parseState(text)
    if (!result.ok) {
      setImportError(result.error)
      setStatus('')
      return
    }
    setImportError('')
    if (window.confirm(t('settingsImportConfirm'))) {
      onImport(result.state)
      setLimit(String(result.state.settings.limitDays))
      setLimitError(false)
      setStatus('import')
    }
  }

  return (
    <div className="settings" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <h2 id="settings-title">{t('settingsTitle')}</h2>
      <form onSubmit={submit}>
        <label>
          {t('settingsLimit')}
          <input type="number" step="1" value={limit} onChange={(e) => { setLimit(e.target.value); setStatus('') }} />
        </label>
        {valid && <p className="hours-hint">{t('settingsHalfDays', { n: limitNum * 2 })}</p>}
        <p className="hint">{t('settingsLimitHint')}</p>
        {limitError && !valid && <p className="form-error" role="alert">{t('settingsLimitError')}</p>}
        <div className="form-actions">
          <button type="submit">{t('settingsSave')}</button>
        </div>
        {status === 'limit' && <p className="status-ok" role="status">{t('settingsLimitSaved')}</p>}
      </form>
      <div className="settings-data">
        <button type="button" onClick={() => download(serializeState(state), exportFileName(todayISO()))}>
          {t('settingsExport')}
        </button>
        <label>
          {t('settingsImport')}
          <input type="file" accept="application/json,.json" onChange={onFile} />
        </label>
        {status === 'import' && <p className="status-ok" role="status">{t('settingsImportDone')}</p>}
        {importError && <p className="form-error" role="alert">{importError}</p>}
      </div>
      <p className="hint">{t('selfEmploymentHint')}</p>
      <div className="form-actions">
        <button type="button" onClick={onClose}>{t('settingsClose')}</button>
      </div>
    </div>
  )
}
