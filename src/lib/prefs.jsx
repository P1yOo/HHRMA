import { createContext, useContext, useEffect, useState } from 'react'
import { LANGS } from './i18n'

const readJson = (key, fallback) => {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}
const readStr = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback } catch { return fallback }
}
const saveJson = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
}

const PrefsCtx = createContext(null)

export function PrefsProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = readStr('hhrma_theme', '')
    if (saved === 'dark' || saved === 'light') return saved
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [lang, setLang] = useState(() => {
    const saved = readStr('hhrma_lang', 'id')
    return saved === 'en' ? 'en' : 'id'
  })
  const [savedIds, setSavedIds] = useState(() => readJson('hhrma_saved', []))
  const [hiddenIds, setHiddenIds] = useState(() => readJson('hhrma_hidden', []))
  const [lastHidden, setLastHidden] = useState(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('hhrma_theme', theme) } catch {}
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem('hhrma_lang', lang) } catch {}
  }, [lang])

  useEffect(() => { saveJson('hhrma_saved', savedIds) }, [savedIds])
  useEffect(() => { saveJson('hhrma_hidden', hiddenIds) }, [hiddenIds])

  const toggleTheme = () => setTheme(p => (p === 'dark' ? 'light' : 'dark'))
  const toggleLang = () => setLang(p => (p === 'id' ? 'en' : 'id'))

  const toggleSave = id => {
    setSavedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
    setHiddenIds(prev => prev.filter(x => x !== id))
  }

  const hideJob = (id, title = '') => {
    setHiddenIds(prev => (prev.includes(id) ? prev : [...prev, id]))
    setSavedIds(prev => prev.filter(x => x !== id))
    setLastHidden({ id, title })
  }

  const unhideJob = id => {
    setHiddenIds(prev => prev.filter(x => x !== id))
    setLastHidden(prev => (prev?.id === id ? null : prev))
  }

  const clearHidden = () => {
    setHiddenIds([])
    setLastHidden(null)
  }

  const dismissNotice = () => setLastHidden(null)

  const value = {
    theme,
    toggleTheme,
    lang,
    toggleLang,
    t: LANGS[lang],
    savedIds,
    hiddenIds,
    lastHidden,
    toggleSave,
    hideJob,
    unhideJob,
    clearHidden,
    dismissNotice,
  }

  return <PrefsCtx.Provider value={value}>{children}</PrefsCtx.Provider>
}

export const usePrefs = () => useContext(PrefsCtx)
