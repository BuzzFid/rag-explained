// Run with: npm test   (uses Node's built-in test runner, no extra packages)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chunkText, splitUnits } from '../src/lib/chunking.js'
import { rankChunks, tokenize } from '../src/lib/similarity.js'

const load = (lang) => JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), 'utf8'))
const en = load('en')
const ar = load('ar')

// ---------- Translations: both files must have exactly the same keys ----------
function shape(value, path = '') {
  if (Array.isArray(value)) return value.flatMap((v, i) => shape(v, `${path}[${i}]`))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k))
  return [path]
}

test('en.json and ar.json have the same keys', () => {
  assert.deepEqual(shape(ar).sort(), shape(en).sort())
})

test('no Arabic string is empty or left in English only', () => {
  const walk = (v, path) => {
    if (typeof v === 'string') {
      assert.ok(v.trim().length > 0, `empty string at ${path}`)
      // Every Arabic UI string must contain Arabic letters, except a few that are
      // intentionally language-neutral (letters, number formats, the language switch).
      const neutral = /(^meta\.switchTo$|^meta\.switchLabel$|\.letter$|^quiz\.score$|^retrieval\.rank$|\.id$|\.section$|\.output$|^chunking\.length$)/
      if (!neutral.test(path)) assert.match(v, /[؀-ۿ]/, `no Arabic text at ${path}: "${v}"`)
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`))
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k)
  }
  walk(ar, '')
})

test('quiz has 5 questions with a valid answer index', () => {
  for (const L of [en, ar]) {
    assert.equal(L.quiz.questions.length, 5)
    for (const q of L.quiz.questions) assert.ok(q.answer >= 0 && q.answer < q.options.length)
  }
})

// ---------- Chunking ----------
test('word units rebuild the exact text (English and Arabic)', () => {
  for (const L of [en, ar]) {
    const t = L.chunking.sampleText
    assert.equal(splitUnits(t, 'words').join(''), t)
    assert.equal(splitUnits(t, 'chars').join(''), t)
  }
})

test('Arabic diacritics stay attached to their letter', () => {
  const units = splitUnits('يُحرَم', 'chars', 'ar')
  assert.deepEqual(units, ['يُ', 'ح', 'رَ', 'م'])
})

test('chunks respect size and overlap', () => {
  for (const [L, lang] of [[en, 'en'], [ar, 'ar']]) {
    const { chunks, error } = chunkText(L.chunking.sampleText, { size: 20, overlap: 5, unit: 'words', lang })
    assert.equal(error, null)
    assert.ok(chunks.length > 1)
    chunks.forEach((c, i) => {
      assert.ok(c.length <= 20)
      if (i > 0) assert.ok(chunks[i - 1].newText.endsWith(c.overlapText) || (chunks[i - 1].overlapText + chunks[i - 1].newText).endsWith(c.overlapText))
    })
  }
})

test('chunking errors', () => {
  assert.equal(chunkText('   ', { size: 10, overlap: 0, unit: 'chars' }).error, 'empty')
  assert.equal(chunkText('hello', { size: 10, overlap: 10, unit: 'chars' }).error, 'overlap')
})

// ---------- Retrieval: the right handbook chunk must rank first ----------
const expectedTop = [0, 1, 2, 3, 7] // question index -> chunk index

for (const [L, lang] of [[en, 'en'], [ar, 'ar']]) {
  test(`retrieval ranks the correct chunk first (${lang})`, () => {
    const texts = L.retrieval.chunks.map((c) => `${c.title}. ${c.text}`)
    L.retrieval.questions.forEach((q, i) => {
      const ranked = rankChunks(q.q, texts, lang)
      console.log(lang, i, ranked.slice(0, 3).map((r) => `${r.index}:${r.score.toFixed(2)}`).join('  '), '|', tokenize(q.q, lang).join(','))
      assert.equal(ranked[0].index, expectedTop[i], `question ${i}: ${q.q}`)
      assert.ok(ranked[0].score > ranked[1].score)
    })
  })
}
