import { useCallback, useRef, useState } from 'react'
import type { AppState, Entry } from '../domain/types'
import { STORAGE_KEY, loadState, parseState, saveState } from '../storage/state'

export const BACKUP_KEY = 'wocounter:v1:backup'

function memoryStorage(): Storage {
  const m = new Map<string, string>()
  return {
    get length() {
      return m.size
    },
    clear: () => m.clear(),
    getItem: (k) => (m.has(k) ? m.get(k)! : null),
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => {
      m.delete(k)
    },
    setItem: (k, v) => {
      m.set(k, v)
    },
  }
}

function defaultStorage(): Storage {
  try {
    return window.localStorage
  } catch {
    return memoryStorage()
  }
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

// Keep a corrupt record out of harm's way before the first save can overwrite it.
// Returns true when stored data was unreadable.
function backupIfCorrupt(storage: Storage): boolean {
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return false
  }
  if (raw === null || parseState(raw).ok) return false
  try {
    storage.setItem(BACKUP_KEY, raw)
  } catch {
    // ignore: backup is best effort
  }
  return true
}

export function useAppState(storage?: Storage) {
  const storageRef = useRef<Storage | null>(null)
  const stateRef = useRef<AppState | null>(null)
  const [, setVersion] = useState(0)
  const recoveredRef = useRef(false)
  const [saveFailed, setSaveFailed] = useState(false)

  if (storageRef.current === null) {
    const s = storage ?? defaultStorage()
    storageRef.current = s
    recoveredRef.current = backupIfCorrupt(s)
    stateRef.current = loadState(s)
  }

  const commit = useCallback((next: AppState) => {
    stateRef.current = next
    setSaveFailed(!saveState(storageRef.current!, next))
    setVersion((v) => v + 1)
  }, [])

  const update = useCallback(
    (fn: (s: AppState) => AppState) => commit(fn(stateRef.current!)),
    [commit],
  )

  const addEntry = useCallback(
    (e: Omit<Entry, 'id'>) => update((s) => ({ ...s, entries: [...s.entries, { ...e, id: newId() }] })),
    [update],
  )
  const updateEntry = useCallback(
    (e: Entry) => update((s) => ({ ...s, entries: s.entries.map((x) => (x.id === e.id ? e : x)) })),
    [update],
  )
  const deleteEntry = useCallback(
    (id: string) => update((s) => ({ ...s, entries: s.entries.filter((x) => x.id !== id) })),
    [update],
  )
  const setLimitDays = useCallback(
    (n: number) => update((s) => ({ ...s, settings: { ...s.settings, limitDays: n } })),
    [update],
  )
  const replaceState = useCallback((s: AppState) => commit(s), [commit])

  return { state: stateRef.current!, saveFailed, recoveredFromCorrupt: recoveredRef.current, addEntry, updateEntry, deleteEntry, setLimitDays, replaceState }
}
