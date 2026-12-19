/**
 * Hero visual: the seven RAG steps on a wave-shaped line.
 * Every 2.2 seconds the line "flows" to the next step and its name appears
 * in the caption below. In Arabic the whole line runs right to left.
 * Has a pause button, and starts paused for people who prefer reduced motion.
 */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { TermLabel } from './ui'

const WIDTH = 700
const STEP_MS = 2200

/** x/y position of each of the 7 nodes, zig-zagging up and down. */
function nodePositions(rtl) {
  return Array.from({ length: 7 }, (_, i) => {
    const x = 50 + i * 100
    return { x: rtl ? WIDTH - x : x, y: i % 2 === 0 ? 85 : 175 }
  })
}

/** Smooth curve through all nodes (each segment is the same shape). */
function wavePath(points) {
  return points
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`
      const prev = points[i - 1]
      const midX = (prev.x + p.x) / 2
      return `C ${midX} ${prev.y}, ${midX} ${p.y}, ${p.x} ${p.y}`
    })
    .join(' ')
}

export default function HeroPipeline() {
  const { t, dir } = useI18n()
  const reduceMotion = useReducedMotion()
  const steps = t('pipeline.steps')
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(!reduceMotion)

  // Move to the next step on a timer while playing.
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setActive((i) => (i + 1) % steps.length), STEP_MS)
    return () => clearInterval(timer)
  }, [playing, steps.length])

  const points = nodePositions(dir === 'rtl')
  const d = wavePath(points)
  const progress = active / (points.length - 1) // how much of the line is lit

  return (
    <figure className="glass glass-strong relative w-full bg-white/5 p-5 sm:p-7" aria-label={t('hero.visualLabel')}>
      <svg viewBox={`0 0 ${WIDTH} 260`} className="w-full" aria-hidden="true">
        <defs>
          <linearGradient id="flow" x1={dir === 'rtl' ? '1' : '0'} x2={dir === 'rtl' ? '0' : '1'} y1="0" y2="0">
            <stop offset="0%" stopColor="#f5f5f5" />
            <stop offset="100%" stopColor="#9a8cff" />
          </linearGradient>
        </defs>
        {/* Faint full path */}
        <path d={d} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="4 6" />
        {/* Lit part of the path, growing step by step */}
        <motion.path
          d={d}
          fill="none"
          stroke="url(#flow)"
          strokeWidth="3"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: Math.max(progress, 0.001) }}
          transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.65, 0, 0.35, 1] }}
        />
        {points.map((p, i) => {
          const done = i <= active
          return (
            <g key={i}>
              {i === active && (
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r="30"
                  fill="rgba(154,140,255,0.35)"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: reduceMotion ? 0 : 0.5 }}
                  style={{ transformOrigin: `${p.x}px ${p.y}px` }}
                />
              )}
              <circle cx={p.x} cy={p.y} r="19" fill={done ? '#4038cc' : '#1a154a'} stroke={done ? '#f5f5f5' : 'rgba(255,255,255,0.35)'} strokeWidth="1" />
              <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="15" fill="#f5f5f5" fontFamily="IBM Plex Mono, monospace">
                {i + 1}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Caption: which step is lit now (also read by screen readers when it changes) */}
      <figcaption className="mt-3 flex items-center justify-between gap-4 border-t-[0.5px] border-white/20 pt-4">
        <div className="min-h-[3.5rem] overflow-hidden" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
            >
              <p className="text-sm text-mist/70">
                {t('hero.now')} · <span className="ltr">{active + 1}/7</span>
              </p>
              <p className="text-lg text-mist md:text-xl">
                <TermLabel text={steps[active].name} /> <span className="text-mist/70">— {steps[active].short}</span>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? t('hero.pause') : t('hero.play')}
          className="shrink-0 rounded-full border-[0.5px] border-white/50 p-2.5 text-mist transition-colors hover:bg-mist hover:text-ink"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" fill="currentColor">
            {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4 2.5v11l9-5.5z" />}
          </svg>
        </button>
      </figcaption>
    </figure>
  )
}
