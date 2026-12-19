/**
 * App shell: navigation, the current page, and the footer.
 * Routing is done with the URL hash (see hooks/useHashRoute.js).
 */
import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { useI18n } from './i18n/I18nContext'
import { scrollToSection, useHashRoute } from './hooks/useHashRoute'
import Nav from './components/Nav'
import Footer from './components/Footer'
import LearnPage from './pages/LearnPage'
import QuizPage from './pages/QuizPage'

export default function App() {
  const { t } = useI18n()
  const { page, section } = useHashRoute()

  // Page title follows the page and the language.
  useEffect(() => {
    document.title = t(page === 'quiz' ? 'meta.quizTitle' : 'meta.learnTitle')
  }, [page, t])

  // When the route changes, scroll to the requested section (or the top).
  useEffect(() => {
    if (page === 'quiz') window.scrollTo({ top: 0 })
    else requestAnimationFrame(() => scrollToSection(section))
  }, [page, section])

  return (
    // reducedMotion="user": animations turn off for people who ask for less motion.
    <MotionConfig reducedMotion="user">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only z-[100] bg-mist p-3 text-ink focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
        {t('common.skip')}
      </a>
      <Nav page={page} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {page === 'quiz' ? <QuizPage /> : <LearnPage />}
      </main>
      <Footer />
    </MotionConfig>
  )
}
