/**
 * Fixed glass navigation bar: logo, lesson links (with a "Lessons" dropdown),
 * the language toggle, and a quiz button. Collapses into a menu on small screens.
 */
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { handleSectionLink } from '../hooks/useHashRoute'
import { buttonClass } from './ui'

const LESSONS = ['problem', 'what', 'pillars', 'pipeline', 'chunking', 'retrieval', 'terms']

export function Logo() {
  const { t } = useI18n()
  return (
    <a href="#/" className="flex items-center gap-2.5 text-mist" aria-label={t('common.home')}>
      {/* Mark: a document dot feeding an answer dot */}
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" fill="#4038cc" />
        <circle cx="10" cy="16" r="4" fill="#f5f5f5" />
        <path d="M14 16h4" stroke="#f5f5f5" strokeWidth="1.5" />
        <circle cx="22" cy="16" r="4" fill="#9a8cff" />
      </svg>
      <span className="text-lg font-medium tracking-tight whitespace-nowrap">{t('meta.siteName')}</span>
    </a>
  )
}

function LanguageToggle() {
  const { t, lang, setLang } = useI18n()
  const next = lang === 'ar' ? 'en' : 'ar'
  return (
    <button
      type="button"
      data-testid="lang-toggle"
      onClick={() => setLang(next)}
      lang={next}
      aria-label={t('meta.switchLabel')}
      className="rounded-full border-[0.5px] border-white/60 px-3.5 py-1 text-sm text-mist transition-colors duration-300 hover:bg-mist hover:text-ink"
    >
      {t('meta.switchTo')}
    </button>
  )
}

/** "Lessons" dropdown: opens on click, closes on Escape or outside click. */
function LessonsMenu() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  return (
    <div ref={ref} className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="lessons-menu"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        className="flex items-center gap-1.5 font-light text-mist"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" className={`h-3 w-3 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
        {t('nav.lessons')}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id="lessons-menu"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3 }}
            className="glass absolute start-0 top-full mt-3 min-w-56 bg-navy/80 py-2"
          >
            {LESSONS.map((id) => (
              <li key={id}>
                <a
                  href={`#/${id}`}
                  onClick={(e) => {
                    handleSectionLink(e, id)
                    setOpen(false)
                  }}
                  className="block px-5 py-2 text-[15px] text-mist/90 hover:bg-white/10 hover:text-mist"
                >
                  {t(`nav.sections.${id}`)}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Nav({ page }) {
  const { t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const linkClass = 'underline-grow font-light text-mist'
  const quizCurrent = page === 'quiz' ? 'page' : undefined

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-[1%] sm:pt-2.5">
      <nav
        aria-label={t('nav.mainNav')}
        className="glass mx-auto flex max-w-[1400px] items-center justify-between gap-4 bg-navy/55 px-4 py-3 lg:px-6"
      >
        <Logo />

        {/* Desktop links */}
        <div className="hidden items-center gap-8 lg:flex">
          <LessonsMenu />
          <a href="#/pipeline" onClick={(e) => handleSectionLink(e, 'pipeline')} className={linkClass}>
            {t('nav.pipeline')}
          </a>
          <a href="#/chunking" onClick={(e) => handleSectionLink(e, 'chunking')} className={linkClass}>
            {t('nav.tryIt')}
          </a>
          <a href="#/quiz" aria-current={quizCurrent} className={linkClass}>
            {t('nav.quiz')}
          </a>
        </div>

        <div className="flex items-center gap-3">
          <LanguageToggle />
          <a href="#/quiz" className={buttonClass('primary', '!py-2 max-sm:!hidden')}>
            {t('nav.takeQuiz')}
          </a>
          {/* Mobile menu button */}
          <button
            type="button"
            className="p-2 text-mist lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="glass mx-auto mt-2 max-w-[1400px] bg-navy/90 p-4 lg:hidden"
          >
            <p className="px-2 pb-2 text-sm text-muted">{t('nav.lessons')}</p>
            <ul className="grid gap-1">
              {LESSONS.map((id) => (
                <li key={id}>
                  <a
                    href={`#/${id}`}
                    onClick={(e) => {
                      handleSectionLink(e, id)
                      setMenuOpen(false)
                    }}
                    className="block px-2 py-2 text-lg font-light text-mist hover:bg-white/10"
                  >
                    {t(`nav.sections.${id}`)}
                  </a>
                </li>
              ))}
            </ul>
            <a href="#/quiz" onClick={() => setMenuOpen(false)} className={buttonClass('primary', 'mt-4 w-full')}>
              {t('nav.takeQuiz')}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
