/**
 * Chunking demo: paste text, change chunk size / overlap / unit,
 * and watch the chunks update instantly. Overlap is highlighted.
 * All logic is in src/lib/chunking.js; this file only draws the UI.
 */
import { useId, useMemo, useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { chunkText, MAX_CHUNKS } from '../lib/chunking'
import { buttonClass } from './ui'

// Slider ranges and starting values for each unit.
const SETTINGS = {
  chars: { size: [40, 600, 10, 180], overlap: [0, 200, 5, 30] },
  words: { size: [5, 120, 1, 30], overlap: [0, 40, 1, 5] },
}

function Slider({ label, value, onChange, range }) {
  const id = useId()
  const [min, max, step] = range
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <output htmlFor={id} className="ltr text-sm text-primary">
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full"
      />
    </div>
  )
}

export default function ChunkingDemo() {
  const { t, lang } = useI18n()
  const textId = useId()

  // null = "show the sample text in the current language".
  // That way the sample switches language with the page, until the user edits it.
  const [custom, setCustom] = useState(null)
  const text = custom ?? t('chunking.sampleText')

  const [unit, setUnit] = useState('words')
  const [size, setSize] = useState(SETTINGS.words.size[3])
  const [overlap, setOverlap] = useState(SETTINGS.words.overlap[3])

  const changeUnit = (next) => {
    setUnit(next)
    setSize(SETTINGS[next].size[3])
    setOverlap(SETTINGS[next].overlap[3])
  }

  // Re-chunk only when an input changes.
  const result = useMemo(() => chunkText(text, { size, overlap, unit, lang }), [text, size, overlap, unit, lang])
  const unitWord = t(`chunking.unitShort.${unit}`)

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[5fr_7fr]">
      {/* ---------- Controls ---------- */}
      <div className="bg-paper border-[0.5px] border-heading/10 p-5 shadow-[0_4px_24px_#0000000a] md:p-7">
        <label htmlFor={textId} className="text-sm font-medium">
          {t('chunking.textLabel')}
        </label>
        <textarea
          id={textId}
          dir="auto"
          value={text}
          onChange={(e) => setCustom(e.target.value)}
          rows={9}
          className="mt-2 w-full resize-y border-[0.5px] border-heading/30 bg-white p-3 text-[15px] leading-relaxed text-heading focus:border-primary focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setCustom(null)} className={buttonClass('ghostLight', '!px-3 !py-1.5 text-sm')}>
            {t('chunking.sample')}
          </button>
          <button type="button" onClick={() => setCustom('')} className={buttonClass('ghostLight', '!px-3 !py-1.5 text-sm')}>
            {t('chunking.clear')}
          </button>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-medium">{t('chunking.unitLabel')}</legend>
          <div className="mt-2 inline-flex border-[0.5px] border-heading/30">
            {['words', 'chars'].map((u) => (
              <label
                key={u}
                className={`cursor-pointer px-4 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                  unit === u ? 'bg-primary text-mist' : 'text-heading hover:bg-heading/5'
                }`}
              >
                <input type="radio" name="chunk-unit" value={u} checked={unit === u} onChange={() => changeUnit(u)} className="sr-only" />
                {t(`chunking.units.${u}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 grid gap-5">
          <Slider label={t('chunking.sizeLabel')} value={size} onChange={setSize} range={SETTINGS[unit].size} />
          <Slider label={t('chunking.overlapLabel')} value={overlap} onChange={setOverlap} range={SETTINGS[unit].overlap} />
        </div>
        <p className="mt-6 text-sm text-muted-dark">{t('chunking.tip')}</p>
      </div>

      {/* ---------- Result (sticky on wide screens, so it stays in view while you drag the sliders) ---------- */}
      <div className="self-start lg:sticky lg:top-28">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xl font-light" aria-live="polite">
            {t('chunking.count', { count: result.chunks.length })}
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-dark">
            <span aria-hidden="true" className="inline-block h-3 w-6 bg-glow/45" />
            {t('chunking.legend')}
          </p>
        </div>

        {/* Error messages */}
        {result.error && (
          <p role="alert" className="mt-4 border-s-2 border-bad-dark bg-bad-dark/5 p-4 text-bad-dark">
            {t(`chunking.errors.${result.error}`)}
          </p>
        )}
        {result.truncated && (
          <p role="status" className="mt-4 border-s-2 border-primary bg-primary/5 p-4 text-primary">
            {t('chunking.errors.truncated', { max: MAX_CHUNKS })}
          </p>
        )}

        <ol className="mt-4 grid max-h-[640px] gap-3 overflow-y-auto pe-1 sm:grid-cols-2 lg:max-h-[calc(100svh-14rem)]">
          {result.chunks.map((c) => (
            <li key={c.index} className="border-[0.5px] border-heading/15 bg-white p-4">
              <div className="flex items-center justify-between text-xs text-muted-dark">
                <span className="font-medium text-primary">{t('chunking.chunk', { n: c.index + 1 })}</span>
                <span>{t('chunking.length', { n: c.length, unit: unitWord })}</span>
              </div>
              <p dir="auto" className="mt-2 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-heading">
                {c.overlapText && <mark className="bg-glow/45 text-heading">{c.overlapText}</mark>}
                {c.newText}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
