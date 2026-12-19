/**
 * Language system (no library needed).
 *
 * - All text lives in two files: src/locales/en.json and src/locales/ar.json.
 * - Components call t('section.key') to get text in the current language.
 * - t() also fills placeholders: t('quiz.progress', { n: 2, total: 5 }) -> "Question 2 of 5".
 * - The chosen language is saved in localStorage, so it is remembered next visit.
 * - Switching language keeps the reader on the same section of the page.
 */
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react'
import en from '../locales/en.json'
import ar from '../locales/ar.json'

const DICTIONARIES = { en, ar }
const DEFAULT_LANG = 'en'
const STORAGE_KEY = 'rag-explained-lang'

const I18nContext = createContext(null)

/** Read the saved language. localStorage can throw (private mode, blocked storage). */
function readSavedLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'ar' || saved === 'en' ? saved : DEFAULT_LANG
  } catch {
    return DEFAULT_LANG
  }
}

/** Follow a dotted path like "hero.title" inside a dictionary object. */
function lookup(dict, key) {
  return key.split('.').reduce((obj, part) => (obj == null ? undefined : obj[part]), dict)
}

/** Which page section is the reader looking at right now? */
function findVisibleSection() {
  const line = window.innerHeight * 0.3 // a line 30% down the screen
  let current = null
  for (const el of document.querySelectorAll('[data-section]')) {
    if (el.getBoundingClientRect().top <= line) current = el.id
  }
  return current
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(readSavedLang)
  const sectionToRestore = useRef(null)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  // Runs after React updates the page but before the browser paints it.
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir

    // After a language switch, jump back to the section the reader was on.
    const id = sectionToRestore.current
    if (id) {
      sectionToRestore.current = null
      document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [lang, dir])

  const t = useCallback(
    (key, params) => {
      let value = lookup(DICTIONARIES[lang], key)
      if (value === undefined) {
        console.warn(`Missing translation: ${lang}.${key}`)
        value = lookup(en, key) ?? key
      }
      if (typeof value === 'string' && params) {
        value = value.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
      }
      return value
    },
    [lang],
  )

  const setLang = useCallback((next) => {
    sectionToRestore.current = findVisibleSection()
    // Keep the section in the URL too, so a refresh lands in the same place.
    if (sectionToRestore.current && !location.hash.startsWith('#/quiz')) {
      history.replaceState(null, '', `#/${sectionToRestore.current}`)
    }
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* storage blocked: the choice still works for this visit */
    }
    setLangState(next)
  }, [])

  const value = useMemo(() => ({ lang, dir, t, setLang }), [lang, dir, t, setLang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

/** Use inside any component: const { t, lang, dir, setLang } = useI18n() */
export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}
