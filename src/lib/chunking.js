/**
 * Chunking = cutting a long text into small pieces ("chunks").
 *
 * We first split the text into "units" (characters or words), then group
 * units into chunks of a fixed size. "Overlap" repeats the last few units of
 * one chunk at the start of the next one, so an idea cut at the border still
 * appears whole in at least one chunk.
 *
 * We use Intl.Segmenter (built into modern browsers and Node) instead of
 * text.split(''), because it understands Arabic: a letter and its
 * diacritics (harakat) stay together, and words are split correctly.
 */

/** Safety limit so a huge text with a tiny chunk size can't freeze the page. */
export const MAX_CHUNKS = 200

/**
 * Split text into units. Joining the units back together gives the exact
 * original text, so no character is ever lost.
 * @param {string} text
 * @param {'chars'|'words'} unit
 * @param {string} lang  'en' or 'ar' (helps the segmenter)
 * @returns {string[]}
 */
export function splitUnits(text, unit, lang = 'en') {
  if (unit === 'chars') {
    // "grapheme" = what a reader sees as one character (letter + its marks).
    const seg = new Intl.Segmenter(lang, { granularity: 'grapheme' })
    return Array.from(seg.segment(text), (s) => s.segment)
  }

  // Words: each unit is one word plus the spaces/punctuation that follow it.
  const seg = new Intl.Segmenter(lang, { granularity: 'word' })
  const units = []
  let current = null // the word we are building
  let prefix = '' // spaces/punctuation before the very first word

  for (const s of seg.segment(text)) {
    if (s.isWordLike) {
      if (current !== null) units.push(current)
      current = prefix + s.segment
      prefix = ''
    } else if (current === null) {
      prefix += s.segment
    } else {
      current += s.segment
    }
  }
  if (current !== null) units.push(current)
  else if (prefix) units.push(prefix) // text had no real words (only symbols)
  return units
}

/**
 * Cut text into chunks.
 * @returns {{ chunks: Array<{index:number, overlapText:string, newText:string, length:number}>,
 *             error: null|'empty'|'overlap', truncated: boolean }}
 *   overlapText = the part repeated from the previous chunk
 *   newText     = the rest of the chunk
 */
export function chunkText(text, { size, overlap, unit, lang }) {
  if (!text || !text.trim()) return { chunks: [], error: 'empty', truncated: false }
  if (overlap >= size) return { chunks: [], error: 'overlap', truncated: false }

  const units = splitUnits(text, unit, lang)
  const step = size - overlap // how far we move forward for each new chunk
  const chunks = []
  let truncated = false

  for (let start = 0; start < units.length; start += step) {
    if (chunks.length === MAX_CHUNKS) {
      truncated = true
      break
    }
    const end = Math.min(start + size, units.length)
    // The first chunk has nothing before it, so it has no overlap.
    const overlapCount = chunks.length === 0 ? 0 : Math.min(overlap, end - start)

    chunks.push({
      index: chunks.length,
      overlapText: units.slice(start, start + overlapCount).join(''),
      newText: units.slice(start + overlapCount, end).join(''),
      length: end - start,
    })

    if (end === units.length) break // reached the end of the text
  }

  return { chunks, error: null, truncated }
}
