/**
 * A tiny, in-browser stand-in for "retrieval".
 *
 * Real RAG systems turn text into embeddings with an AI model and compare
 * those vectors. We have no model and no API key, so we SIMULATE the idea
 * with a classic keyword method called TF-IDF:
 *
 *   1. Tokenize: split text into words, normalize them, drop filler words.
 *   2. Each chunk becomes a vector: one number per word.
 *      TF  (term frequency)          = how often the word appears in the chunk
 *      IDF (inverse document freq.)  = rare words count more than common ones
 *   3. Cosine similarity compares the question vector with each chunk vector:
 *      1.0 = same direction (very similar), 0 = nothing in common.
 *
 * It works for English and Arabic because each language gets its own
 * normalization and light stemming (cutting common prefixes/suffixes).
 */

const ARABIC_LETTER = /[؀-ۿ]/

// Common words that carry little meaning. They are written in their
// normalized form (see normalizeArabic), because we filter after normalizing.
const STOP_WORDS = new Set([
  // English
  'a', 'an', 'the', 'is', 'are', 'am', 'was', 'be', 'i', 'me', 'my', 'you', 'your',
  'can', 'do', 'does', 'did', 'to', 'of', 'in', 'on', 'for', 'and', 'or', 'it', 'at',
  'by', 'with', 'from', 'as', 'if', 'this', 'that', 'there', 'what', 'how', 'when',
  'where', 'who', 'which', 'any', 'many', 'much', 'will', 'should', 'get', 'have', 'has',
  // Arabic
  'في', 'من', 'علي', 'الي', 'عن', 'هل', 'ما', 'ماذا', 'كيف', 'متي', 'اين', 'كم', 'هو',
  'هي', 'ان', 'او', 'ثم', 'مع', 'هذا', 'هذه', 'ذلك', 'التي', 'الذي', 'لا', 'لم', 'قد',
  'يمكن', 'يمكنني', 'عند', 'بعد', 'كل', 'انا', 'لي', 'به', 'بها', 'فيه', 'فيها', 'اذا',
])

/** Remove Arabic diacritics and unify letters that are often written differently. */
export function normalizeArabic(word) {
  return word
    .replace(/[ً-ٰٟۖ-ۭ]/g, '') // harakat (diacritics)
    .replace(/ـ/g, '') // tatweel (ـ)
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
}

/** Light Arabic stemmer: strip one common prefix and one common suffix. */
function stemArabic(word) {
  let w = word
  for (const p of ['وال', 'بال', 'كال', 'فال', 'لل', 'ال']) {
    if (w.startsWith(p) && w.length - p.length >= 2) {
      w = w.slice(p.length)
      break
    }
  }
  for (const s of ['ات', 'ون', 'ين', 'ان', 'ها', 'هم', 'ه', 'ي']) {
    if (w.endsWith(s) && w.length - s.length >= 3) {
      w = w.slice(0, -s.length)
      break
    }
  }
  return w
}

/** Light English stemmer: "courses" -> "course", "dropped" / "dropping" -> "drop". */
function stemEnglish(word) {
  let w = word.replace(/['’]s$/, '')
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  const cut = w.length > 5 && w.endsWith('ing') ? 3 : w.length > 4 && w.endsWith('ed') ? 2 : 0
  if (cut) {
    w = w.slice(0, -cut)
    // "dropp" -> "drop": undo the doubled last letter ("dropped", "dropping")
    if (/([b-df-hj-np-tv-z])\1$/.test(w) && !/(ll|ss|zz)$/.test(w)) w = w.slice(0, -1)
  }
  return w
}

/**
 * Text -> list of normalized word "tokens".
 * Mixed English/Arabic text is fine: each word is handled by its own script.
 */
export function tokenize(text, lang = 'en') {
  const seg = new Intl.Segmenter(lang, { granularity: 'word' })
  const tokens = []
  for (const s of seg.segment(text)) {
    if (!s.isWordLike) continue
    let w = s.segment.toLowerCase()
    const isArabic = ARABIC_LETTER.test(w)
    if (isArabic) w = normalizeArabic(w)
    if (STOP_WORDS.has(w)) continue
    w = isArabic ? stemArabic(w) : stemEnglish(w)
    if (w.length > 1 || /\d/.test(w)) tokens.push(w)
  }
  return tokens
}

/** Count how many times each token appears. */
function countTokens(tokens) {
  const counts = new Map()
  for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1)
  return counts
}

/** Cosine similarity between two sparse vectors stored as Maps. */
function cosine(a, b) {
  let dot = 0
  let normA = 0
  let normB = 0
  for (const [k, v] of a) {
    normA += v * v
    if (b.has(k)) dot += v * b.get(k)
  }
  for (const v of b.values()) normB += v * v
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

/**
 * Score every chunk against the question and sort best-first.
 * @param {string} question
 * @param {string[]} chunks  plain text of each chunk
 * @param {string} lang
 * @returns {Array<{index:number, score:number}>}  score between 0 and 1
 */
export function rankChunks(question, chunks, lang = 'en') {
  const docs = chunks.map((c) => countTokens(tokenize(c, lang)))

  // IDF: words that appear in fewer chunks are more useful for telling chunks apart.
  const docFreq = new Map()
  for (const doc of docs) for (const term of doc.keys()) docFreq.set(term, (docFreq.get(term) || 0) + 1)
  const n = docs.length
  const idf = (term) => Math.log((n + 1) / ((docFreq.get(term) || 0) + 1)) + 1

  // TF-IDF weight = count x idf
  const weigh = (counts) => new Map([...counts].map(([t, c]) => [t, c * idf(t)]))

  const queryVector = weigh(countTokens(tokenize(question, lang)))
  return docs
    .map((doc, index) => ({ index, score: cosine(queryVector, weigh(doc)) }))
    .sort((a, b) => b.score - a.score)
}
