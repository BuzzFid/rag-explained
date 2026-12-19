/**
 * Small reusable building blocks, so every section looks consistent.
 */
import { motion } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'

/** Page-width wrapper with a 16px side gutter on phones. */
export function Container({ className = '', children }) {
  return <div className={`mx-auto w-full max-w-[1360px] px-4 sm:px-[4%] ${className}`}>{children}</div>
}

/**
 * A page section. `data-section` lets the language switch remember
 * which section the reader is on.
 */
export function Section({ id, className = '', children, light = false, labelledBy }) {
  return (
    <section
      id={id}
      data-section
      aria-labelledby={labelledBy}
      className={`relative overflow-x-clip py-24 md:py-32 ${light ? 'on-light bg-mist text-heading' : ''} ${className}`}
    >
      {children}
    </section>
  )
}

/** Rounded tag, like "The problem". */
export function Pill({ children, light = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border-[0.5px] px-3 py-0.5 text-[13px] leading-6 ${
        light ? 'border-heading/40 text-heading' : 'border-white/60 text-mist'
      } ${className}`}
    >
      {children}
    </span>
  )
}

/** Section heading block: pill + big title + optional intro text. */
export function SectionHeading({ id, pill, title, intro, light = false, center = false, className = '' }) {
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      <Pill light={light}>{pill}</Pill>
      <h2
        id={id}
        className={`mt-5 text-[30px] font-light leading-[1.2] md:text-[38px] xl:text-[44px] ${light ? 'text-heading' : 'text-mist'}`}
      >
        {title}
      </h2>
      {intro && (
        <p className={`mt-5 text-base md:text-lg ${light ? 'text-muted-dark' : 'text-mist/80'}`}>{intro}</p>
      )}
    </Reveal>
  )
}

/** Button styles from the reference: square primary, outlined secondary. */
const BUTTON = {
  primary:
    'bg-primary text-mist border-[0.5px] border-white/20 hover:bg-mist hover:text-ink',
  outline: 'border-[0.5px] border-mist text-mist hover:bg-mist hover:text-ink',
  dark: 'bg-ink text-mist hover:bg-primary',
  light: 'bg-mist text-ink hover:bg-accent hover:text-mist',
  ghostLight: 'border-[0.5px] border-heading/50 text-heading hover:bg-heading hover:text-mist',
}
export function buttonClass(variant = 'primary', extra = '') {
  return `inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[15px] md:text-base transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON[variant]} ${extra}`
}

/** Badge that marks anything that is not real AI output. */
export function SimulatedBadge({ light = false }) {
  const { t } = useI18n()
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
        light ? 'bg-heading/10 text-heading' : 'bg-white/15 text-mist'
      }`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-glow" />
      {t('common.simulated')}
    </span>
  )
}

/**
 * Fade + slide in when scrolled into view.
 * `from="start"` slides in from the reading start: left in English,
 * right in Arabic. Motion respects "reduce motion" (see MotionConfig in App).
 */
export function Reveal({ children, className = '', delay = 0, from = 'up', as = 'div' }) {
  const { dir } = useI18n()
  const sign = dir === 'rtl' ? -1 : 1
  // On phones a sideways slide would push content past the screen edge, so use a fade-up there.
  const wide = window.matchMedia('(min-width: 768px)').matches
  const sideways = wide && (from === 'start' || from === 'end')
  const offset = sideways ? { x: (from === 'start' ? -40 : 40) * sign } : { y: 24 }
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1], delay }}
    >
      {children}
    </Tag>
  )
}

/** Arrow that points in the reading direction (flips in Arabic). */
export function ArrowIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-4 w-4 rtl:-scale-x-100 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * "التضمينات (Embeddings)" -> main: "التضمينات", term: "Embeddings".
 * Lets us show the English term smaller, left-to-right, next to the Arabic.
 */
export function splitTerm(text) {
  const match = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(text)
  return match ? { main: match[1], term: match[2] } : { main: text, term: null }
}

export function TermLabel({ text, termClass = 'text-[0.8em] opacity-75' }) {
  const { main, term } = splitTerm(text)
  return (
    <>
      {main}
      {term && (
        <>
          {' '}
          <span className={termClass}>
            (<bdi dir="ltr">{term}</bdi>)
          </span>
        </>
      )}
    </>
  )
}
