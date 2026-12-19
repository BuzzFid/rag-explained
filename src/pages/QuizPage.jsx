/**
 * Page 2: Quiz. Five questions, one at a time.
 * Choosing an option locks the question and shows feedback for that option
 * (plus the right answer if it was wrong). At the end: score + review.
 * Answers are kept in state, so switching language keeps your progress.
 */
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { Container, Pill, ArrowIcon, buttonClass } from '../components/ui'

export default function QuizPage() {
  const { t, dir } = useI18n()
  const questions = t('quiz.questions')
  const total = questions.length

  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState(() => Array(total).fill(null)) // chosen option per question
  const [finished, setFinished] = useState(false)
  const headingRef = useRef(null)

  // Move keyboard/screen-reader focus to the new question or the results,
  // and scroll it into view if it is hidden above the screen.
  const firstRender = useRef(true)
  useEffect(() => {
    const el = headingRef.current
    if (!el) return
    if (firstRender.current) {
      firstRender.current = false // don't steal focus when the page first opens
      return
    }
    el.focus({ preventScroll: true })
    if (el.getBoundingClientRect().top < 100) el.scrollIntoView({ block: 'start' })
  }, [current, finished])

  const q = questions[current]
  const chosen = answers[current]
  const answered = chosen !== null
  const isCorrect = answered && chosen === q.answer
  const score = answers.filter((a, i) => a === questions[i].answer).length
  const sign = dir === 'rtl' ? -1 : 1

  const choose = (optionIndex) => {
    if (answered) return
    setAnswers((prev) => prev.map((a, i) => (i === current ? optionIndex : a)))
  }

  const next = () => {
    if (current < total - 1) setCurrent((c) => c + 1)
    else setFinished(true)
  }

  const restart = () => {
    setAnswers(Array(total).fill(null))
    setCurrent(0)
    setFinished(false)
  }

  const message = score === total ? 'high' : score >= 3 ? 'mid' : 'low'

  return (
    <div className="bg-hero relative min-h-[100svh] overflow-hidden pt-32 pb-24">
      <div aria-hidden="true" className="aurora -top-20 end-[-10%] h-[480px] w-[480px] bg-glow" />
      <Container className="relative max-w-3xl">
        <Pill className="bg-white/10">{t('quiz.pill')}</Pill>
        <h1 className="mt-5 text-[36px] font-light md:text-[48px]">{t('quiz.title')}</h1>
        <p className="mt-3 text-lg text-mist/85">{t('quiz.intro')}</p>

        <div className="glass glass-strong mt-10 bg-navy/40 p-6 md:p-10">
          <AnimatePresence mode="wait" initial={false}>
            {!finished ? (
              <motion.div
                key={`q-${current}`}
                initial={{ opacity: 0, x: 40 * sign }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 * sign }}
                transition={{ duration: 0.35, ease: [0.65, 0, 0.35, 1] }}
              >
                {/* Progress */}
                <p className="text-sm text-glow">{t('quiz.progress', { n: current + 1, total })}</p>
                <div className="mt-2 h-1 bg-white/15" aria-hidden="true">
                  <div className="h-full bg-glow transition-all duration-500" style={{ width: `${((current + (answered ? 1 : 0)) / total) * 100}%` }} />
                </div>

                <h2 ref={headingRef} tabIndex={-1} id="quiz-question" className="mt-6 scroll-mt-40 text-2xl font-light focus:outline-none md:text-[28px]">
                  {q.q}
                </h2>

                {/* Options: buttons, so arrow keys never answer by accident */}
                <div role="group" aria-labelledby="quiz-question" className="mt-6 grid gap-3">
                  {q.options.map((opt, i) => {
                    const state = !answered ? 'idle' : i === q.answer ? 'right' : i === chosen ? 'wrong' : 'dim'
                    return (
                      <button
                        key={i}
                        type="button"
                        data-testid={`option-${i}`}
                        onClick={() => choose(i)}
                        aria-disabled={answered}
                        aria-pressed={chosen === i}
                        className={`flex items-start gap-3 border-[0.5px] p-4 text-start transition-colors duration-300 ${
                          state === 'idle'
                            ? 'border-white/30 hover:bg-white/10'
                            : state === 'right'
                              ? 'border-good bg-good/15'
                              : state === 'wrong'
                                ? 'border-bad bg-bad/15'
                                : 'border-white/15 opacity-60'
                        } ${answered ? 'cursor-default' : ''}`}
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-[0.5px] border-white/50 text-xs">
                          {state === 'right' ? '✓' : state === 'wrong' ? '✕' : t('quiz.letters')[i]}
                        </span>
                        <span>{opt.text}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Feedback for the chosen option */}
                <div aria-live="polite">
                  {answered && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mt-6 border-s-2 p-4 ${isCorrect ? 'border-good bg-good/10' : 'border-bad bg-bad/10'}`}
                    >
                      <p className="font-medium">{isCorrect ? t('quiz.correct') : t('quiz.incorrect')}</p>
                      <p className="mt-1 text-mist/90">{q.options[chosen].feedback}</p>
                      {!isCorrect && (
                        <p className="mt-3 text-mist/90">
                          {t('quiz.rightAnswer', { answer: q.options[q.answer].text })}
                          <br />
                          <span className="text-mist/75">{q.options[q.answer].feedback}</span>
                        </p>
                      )}
                    </motion.div>
                  )}
                </div>

                <div className="mt-8 flex justify-end">
                  <button type="button" data-testid="quiz-next" onClick={next} disabled={!answered} className={buttonClass('primary', '!px-6 !py-3')}>
                    {current < total - 1 ? t('quiz.next') : t('quiz.finish')} <ArrowIcon />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-40 text-sm text-glow focus:outline-none">
                  {t('quiz.resultTitle')}
                </h2>
                <p className="ltr mt-2 text-6xl font-light">{t('quiz.score', { score, total })}</p>
                <p className="mt-4 text-lg">{t(`quiz.${message}`)}</p>

                <h3 className="mt-10 text-lg font-medium">{t('quiz.review')}</h3>
                <ol className="mt-4 grid gap-3">
                  {questions.map((item, i) => {
                    const ok = answers[i] === item.answer
                    return (
                      <li key={i} className={`border-s-2 p-4 ${ok ? 'border-good bg-good/10' : 'border-bad bg-bad/10'}`}>
                        <p className="font-medium">
                          <span aria-hidden="true">{ok ? '✓ ' : '✕ '}</span>
                          {item.q}
                        </p>
                        <p className="mt-1 text-sm text-mist/85">{t('quiz.yourAnswer', { answer: item.options[answers[i]].text })}</p>
                        {!ok && (
                          <>
                            <p className="mt-1 text-sm text-mist/85">{t('quiz.rightAnswer', { answer: item.options[item.answer].text })}</p>
                            <a href={`#/${item.section}`} className="underline-grow mt-2 inline-flex items-center gap-1.5 text-sm text-glow">
                              {t('quiz.reread')} <ArrowIcon className="h-3.5 w-3.5" />
                            </a>
                          </>
                        )}
                      </li>
                    )
                  })}
                </ol>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button type="button" onClick={restart} className={buttonClass('primary', '!px-6 !py-3')}>
                    {t('quiz.retry')}
                  </button>
                  <a href="#/" className={buttonClass('outline', '!px-6 !py-3')}>
                    {t('quiz.back')}
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Container>
    </div>
  )
}
