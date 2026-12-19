/**
 * Retrieval demo: pick a question -> score every handbook chunk ->
 * show the top 3 -> build the augmented prompt -> compare answers.
 * Scores come from src/lib/similarity.js (TF-IDF, a simulation of embeddings).
 * Answers are pre-written and clearly labelled "Simulated".
 */
import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { rankChunks } from '../lib/similarity'
import { SimulatedBadge } from './ui'

const TOP_K = 3

export default function RetrievalDemo() {
  const { t, lang } = useI18n()
  const chunks = t('retrieval.chunks')
  const questions = t('retrieval.questions')
  const [picked, setPicked] = useState(0)
  const question = questions[picked]

  // Rank chunks by similarity to the question (title + text are both searched).
  const top = useMemo(() => {
    const texts = chunks.map((c) => `${c.title}. ${c.text}`)
    return rankChunks(question.q, texts, lang).slice(0, TOP_K)
  }, [chunks, question.q, lang])
  const nothingFound = top[0].score === 0

  // The augmented prompt = instructions + numbered sources + question.
  const prompt = [
    t('retrieval.promptIntro'),
    '',
    t('retrieval.promptSources'),
    ...top.map((r, i) => `[${i + 1}] ${chunks[r.index].text}`),
    '',
    `${t('retrieval.promptQuestion')} ${question.q}`,
  ].join('\n')

  return (
    <div className="grid gap-10">
      {/* Honest label: this is a simulation */}
      <div className="glass flex flex-col gap-3 bg-white/5 p-4 sm:flex-row sm:items-start">
        <SimulatedBadge />
        <p className="text-sm text-mist/85">{t('retrieval.simNote')}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[5fr_7fr]">
        {/* ---------- 1. Pick a question ---------- */}
        <fieldset>
          <legend className="mb-3 text-lg font-light">{t('retrieval.pick')}</legend>
          <div className="grid gap-2">
            {questions.map((q, i) => (
              <label
                key={i}
                className={`flex cursor-pointer items-start gap-3 border-[0.5px] p-4 transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-glow ${
                  picked === i ? 'bg-card border-white/40' : 'border-white/20 hover:bg-white/10'
                }`}
              >
                <input type="radio" name="question" data-testid={`question-${i}`} checked={picked === i} onChange={() => setPicked(i)} className="mt-1.5 accent-glow" />
                <span>{q.q}</span>
              </label>
            ))}
          </div>

          <details className="mt-6 border-[0.5px] border-white/20 p-4 text-sm">
            <summary className="cursor-pointer text-mist/90">
              {t('retrieval.kbShow')} · {t('retrieval.kbTitle', { count: chunks.length })}
            </summary>
            <p className="mt-3 text-muted">{t('retrieval.handbookName')}</p>
            <ol className="mt-3 grid gap-3">
              {chunks.map((c, i) => (
                <li key={i} className="border-s border-white/20 ps-3">
                  <p className="font-medium text-mist">{c.title}</p>
                  <p className="text-mist/75">{c.text}</p>
                </li>
              ))}
            </ol>
          </details>
        </fieldset>

        {/* ---------- 2. Top 3 chunks with scores ---------- */}
        <div>
          <h3 className="mb-3 text-lg font-light">{t('retrieval.top')}</h3>
          {nothingFound ? (
            <p role="alert" className="border-s-2 border-bad p-4 text-bad">
              {t('retrieval.noMatch')}
            </p>
          ) : (
            <ol className="grid gap-3" aria-live="polite">
              {top.map((r, rank) => (
                <motion.li
                  key={`${picked}-${r.index}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: rank * 0.08 }}
                  className="glass bg-white/5 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">
                      <span className="ltr me-2 text-glow">{t('retrieval.rank', { n: rank + 1 })}</span>
                      {chunks[r.index].title}
                    </p>
                    <SimulatedBadge />
                  </div>
                  <p className="mt-2 text-sm text-mist/80">{chunks[r.index].text}</p>
                  {/* Score bar grows from the reading start */}
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-xs text-muted">{t('retrieval.score')}</span>
                    <div className="h-1.5 flex-1 bg-white/10">
                      <motion.div
                        className="h-full bg-glow"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.round(r.score * 100)}%` }}
                        transition={{ duration: 0.6, delay: 0.15 + rank * 0.08 }}
                      />
                    </div>
                    {/* Shown as a percentage, which is easier to read than 0.61 */}
                    <span className="ltr w-12 text-end text-sm">{Math.round(r.score * 100)}%</span>
                  </div>
                </motion.li>
              ))}
            </ol>
          )}

          <details className="mt-4 border-[0.5px] border-white/20 p-4">
            <summary className="cursor-pointer text-sm text-mist/90">{t('retrieval.promptShow')}</summary>
            <pre dir="auto" className="mt-3 overflow-x-auto bg-ink/70 p-4 font-[inherit] text-sm leading-relaxed whitespace-pre-wrap text-mist/90">
              {prompt}
            </pre>
          </details>
        </div>
      </div>

      {/* ---------- 3. Compare answers ---------- */}
      <div className="grid gap-4 md:grid-cols-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={`without-${picked}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="border-[0.5px] border-white/25 bg-ink/60 p-6"
          >
            <header className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-light"><span aria-hidden="true" className="text-bad">✕ </span>{t('retrieval.withoutTitle')}</h3>
                <p className="text-sm text-muted">{t('retrieval.withoutSub')}</p>
              </div>
              <SimulatedBadge />
            </header>
            <p className="mt-4 text-mist/90">{question.without}</p>
          </motion.article>
        </AnimatePresence>
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={`with-${picked}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-card glass-strong border-[0.5px] border-white/30 p-6"
          >
            <header className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-light"><span aria-hidden="true" className="me-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-good text-sm text-ink">✓</span> {t('retrieval.withTitle')}</h3>
                <p className="text-sm text-mist/75">{t('retrieval.withSub')}</p>
              </div>
              <SimulatedBadge />
            </header>
            <p className="mt-4 text-mist">{question.with}</p>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  )
}
