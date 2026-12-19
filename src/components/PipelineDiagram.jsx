/**
 * Clickable pipeline diagram.
 * Seven step buttons in two groups ("done once" and "done for every question").
 * Selecting a step shows what goes IN and what comes OUT in the panel below.
 * Keyboard: Tab to the steps, then arrow keys move between them
 * (arrows follow the reading direction, so they are swapped in Arabic).
 */
import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { ArrowIcon, TermLabel } from './ui'

/** Simple line icons, one per step. */
const ICONS = {
  documents: <path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" />,
  chunking: <path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z" />,
  embeddings: <path d="M4 18l4-6 4 3 4-8 4 5M4 21h16" />,
  vectordb: <path d="M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />,
  retrieval: <path d="M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5" />,
  augment: <path d="M4 5h16v11H9l-5 4zM12 8v5M9.5 10.5h5" />,
  answer: <path d="M4 5h16v11H9l-5 4zM8.5 10.5l2.5 2.5 4.5-4.5" />,
}

function StepIcon({ id }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
      {ICONS[id]}
    </svg>
  )
}

export default function PipelineDiagram() {
  const { t, dir } = useI18n()
  const steps = t('pipeline.steps')
  const [selected, setSelected] = useState(0)
  const [direction, setDirection] = useState(1) // +1 forward, -1 back (for the slide animation)
  const buttons = useRef([])

  const select = (i, focus = false) => {
    const next = (i + steps.length) % steps.length
    setDirection(next >= selected ? 1 : -1)
    setSelected(next)
    if (focus) buttons.current[next]?.focus()
  }

  // Arrow keys: "forward" is right in English and left in Arabic.
  const onKeyDown = (e) => {
    const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    if (e.key === forward || e.key === 'ArrowDown') select(selected + 1, true)
    else if (e.key === back || e.key === 'ArrowUp') select(selected - 1, true)
    else if (e.key === 'Home') select(0, true)
    else if (e.key === 'End') select(steps.length - 1, true)
    else return
    e.preventDefault()
  }

  const step = steps[selected]
  const sign = dir === 'rtl' ? -1 : 1 // slide direction follows reading direction

  const renderStep = (s, i) => {
    const isSelected = i === selected
    const isLast = i === steps.length - 1
    return (
      <li key={s.id} className="relative">
        <button
          ref={(el) => (buttons.current[i] = el)}
          type="button"
          data-testid={`step-${s.id}`}
          aria-pressed={isSelected}
          aria-controls="pipeline-panel"
          tabIndex={isSelected ? 0 : -1}
          onClick={() => select(i)}
          className={`flex h-full w-full flex-col items-start gap-3 p-4 text-start transition-colors duration-300 ${
            isSelected ? 'spin-border bg-card text-mist' : 'glass text-mist/85 hover:bg-white/15'
          }`}
        >
          <span className="flex w-full items-center justify-between">
            <StepIcon id={s.id} />
            <span className="ltr text-xs text-mist/70">{String(i + 1).padStart(2, '0')}</span>
          </span>
          <span className="text-[15px] leading-snug">
            <TermLabel text={s.name} termClass="block text-xs opacity-70" />
          </span>
          <span className="text-xs text-mist/70">{s.short}</span>
        </button>
        {/* Connector arrow to the next step (wide screens only) */}
        {!isLast && (
          <span aria-hidden="true" className="absolute -end-[17px] top-1/2 z-10 hidden -translate-y-1/2 text-glow lg:block">
            <ArrowIcon />
          </span>
        )}
      </li>
    )
  }

  return (
    <div>
      <p className="mb-6 text-sm text-muted">{t('pipeline.hint')}</p>

      {/* Two groups of steps */}
      <div role="group" aria-label={t('pipeline.listLabel')} onKeyDown={onKeyDown} className="grid gap-8 lg:grid-cols-[4fr_3fr] lg:gap-6">
        {[
          [t('pipeline.prepare'), 0, 4],
          [t('pipeline.everyQuestion'), 4, 7],
        ].map(([label, from, to]) => (
          <div key={from}>
            <p className="mb-3 flex items-center gap-3 text-sm text-glow">
              <span>{label}</span>
              <span className="h-px flex-1 bg-glow/40" />
            </p>
            <ol start={from + 1} className={`grid grid-cols-2 gap-4 sm:grid-cols-4 ${to - from === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} lg:gap-6`}>
              {steps.slice(from, to).map((s, k) => renderStep(s, from + k))}
            </ol>
          </div>
        ))}
      </div>

      {/* Detail panel for the selected step */}
      <div id="pipeline-panel" aria-live="polite" className="glass mt-8 overflow-hidden bg-navy/40">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step.id}
            custom={direction}
            variants={{
              enter: (d) => ({ opacity: 0, x: 40 * sign * d }),
              center: { opacity: 1, x: 0 },
              exit: (d) => ({ opacity: 0, x: -40 * sign * d }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: [0.65, 0, 0.35, 1] }}
            className="grid grid-cols-1 gap-8 p-6 md:p-10 lg:grid-cols-[5fr_7fr]"
          >
            <div>
              <p className="text-sm text-glow">{t('pipeline.step', { n: selected + 1 })}</p>
              <h3 className="mt-2 text-2xl font-light md:text-3xl">
                <TermLabel text={step.name} termClass="text-lg opacity-70" />
              </h3>
              <p className="mt-4 text-mist/85">{step.explain}</p>
            </div>

            {/* Input -> Output */}
            <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
              <div className="border-[0.5px] border-white/25 p-4">
                <p className="text-xs tracking-wide text-muted uppercase">{t('pipeline.input')}</p>
                <p className="mt-2 whitespace-pre-line text-[15px]">{step.input}</p>
              </div>
              <div className="flex items-center justify-center text-glow" aria-hidden="true">
                {/* Down arrow when stacked (phones), reading-direction arrow when side by side */}
                <svg viewBox="0 0 24 24" className="h-6 w-6 md:hidden" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M12 4v15M6 13l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <ArrowIcon className="hidden h-6 w-6 md:block" />
              </div>
              <div className="bg-card border-[0.5px] border-white/25 p-4">
                <p className="text-xs tracking-wide text-mist/75 uppercase">{t('pipeline.output')}</p>
                {step.id === 'embeddings' ? (
                  <>
                    <code className="mt-2 block text-[15px]">{step.output}</code>
                    <p className="mt-2 text-xs text-mist/75">{t('pipeline.exampleNote')}</p>
                  </>
                ) : (
                  <p className="mt-2 whitespace-pre-line text-[15px]">{step.output}</p>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
