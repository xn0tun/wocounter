import { useEffect, useState, type ReactNode } from 'react'
import Disclaimer from './components/Disclaimer'
import { EntryForm } from './components/EntryForm'
import { HistoryList } from './components/HistoryList'
import HomePanel from './components/HomePanel'
import { SettingsDialog } from './components/SettingsDialog'
import { WhatIfPanel } from './components/WhatIfPanel'
import { todayISO } from './domain/dates'
import type { Entry } from './domain/types'
import { useAppState } from './hooks/useAppState'
import { t } from './i18n'

type View = 'home' | 'history' | 'whatif'
type Editing = null | { mode: 'add' } | { mode: 'edit'; entry: Entry }

function Modal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {children}
    </div>
  )
}

export default function App({ storage }: { storage?: Storage } = {}) {
  const { state, saveFailed, recoveredFromCorrupt, addEntry, updateEntry, deleteEntry, setLimitDays, replaceState } = useAppState(storage)
  const [view, setView] = useState<View>('home')
  const [editing, setEditing] = useState<Editing>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const limitDays = state.settings.limitDays
  const closeEditing = () => setEditing(null)
  const closeSettings = () => setSettingsOpen(false)
  const rightIsWhatIf = view === 'whatif'

  const navItems: [View, string][] = [
    ['home', t('navHome')],
    ['history', t('navHistory')],
    ['whatif', t('navWhatIf')],
  ]

  return (
    <div className={`app app--view-${view}`}>
      <header className="app-header">
        <h1>{t('appName')}</h1>
        <button type="button" className="gear" aria-label={t('navSettings')} onClick={() => setSettingsOpen(true)}>
          {'⚙'}
        </button>
      </header>
      {saveFailed && (
        <p className="banner" role="alert">
          {t('saveFailed')}
        </p>
      )}
      {recoveredFromCorrupt && (
        <p className="notice" role="status">
          {t('recoveredNotice')}
        </p>
      )}
      <main className="app-main">
        <div className="col-left">
          <HomePanel entries={state.entries} limitDays={limitDays} today={todayISO()} onAdd={() => setEditing({ mode: 'add' })} />
        </div>
        <div className="col-right">
          <div className="tabs" role="group" aria-label={t('navSections')}>
            <button type="button" aria-pressed={!rightIsWhatIf} onClick={() => setView('history')}>
              {t('navHistory')}
            </button>
            <button type="button" aria-pressed={rightIsWhatIf} onClick={() => setView('whatif')}>
              {t('navWhatIf')}
            </button>
          </div>
          {rightIsWhatIf ? (
            <WhatIfPanel
              entries={state.entries}
              limitHalves={limitDays * 2}
              onSaveAsEntry={(draft) => {
                addEntry(draft)
                setView('history')
              }}
            />
          ) : (
            <HistoryList
              entries={state.entries}
              onEdit={(id) => {
                const entry = state.entries.find((e) => e.id === id)
                if (entry) setEditing({ mode: 'edit', entry })
              }}
              onDelete={deleteEntry}
            />
          )}
        </div>
      </main>
      <Disclaimer />
      <nav className="bottom-nav" aria-label={t('navMain')}>
        {navItems.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
            {label}
          </button>
        ))}
      </nav>
      {editing && (
        <Modal onClose={closeEditing}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="entry-form-title">
            <EntryForm
              initial={editing.mode === 'edit' ? editing.entry : undefined}
              entries={state.entries}
              limitHalves={limitDays * 2}
              onSave={(e) => {
                if (e.id) updateEntry(e as Entry)
                else addEntry(e)
                closeEditing()
              }}
              onCancel={closeEditing}
            />
          </div>
        </Modal>
      )}
      {settingsOpen && (
        <Modal onClose={closeSettings}>
          <SettingsDialog
            state={state}
            onSetLimit={setLimitDays}
            onImport={replaceState}
            onClose={closeSettings}
          />
        </Modal>
      )}
    </div>
  )
}
