# RAG Explained · RAG ببساطة

University project for the course **CPIS-360**, by **Abdalmalek Alsebaee**.

A beginner-friendly, bilingual (English / Arabic) website that teaches what
Retrieval-Augmented Generation (RAG) is, followed by a 5-question quiz.

- **Learn page** (`#/`): the problem → what RAG is (open-book exam) → R, A, G →
  clickable 7-step pipeline → chunking demo → retrieval demo → key words.
- **Quiz page** (`#/quiz`): 5 questions with feedback on every answer.

Everything runs in the browser. No API key, no server. Demo scores and answers
are simulated and labelled as such.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install        # once
npm run dev        # development server with hot reload -> http://localhost:5173
npm test           # logic + translation checks (Node's built-in test runner)
npm run build      # production build into dist/
npm run preview    # serve the production build -> http://localhost:4173
```

## Deploy

`npm run build` creates a static `dist/` folder. URLs use the hash
(`#/quiz`), so no server rewrite rules are needed, and `base: './'` in
`vite.config.js` makes it work from any sub-folder.

- **Netlify:** drag the `dist/` folder onto <https://app.netlify.com/drop>,
  or connect the repo with build command `npm run build` and publish directory `dist`.
- **Vercel:** import the repo; Vercel detects Vite (build `npm run build`, output `dist`).
- **GitHub Pages:** push `dist/` to a `gh-pages` branch (for example with
  `npx gh-pages -d dist`), then enable Pages for that branch in the repo settings.

## Project structure

```
src/
  locales/en.json, ar.json   ALL text (UI, lessons, demo data, quiz, glossary, errors)
  i18n/I18nContext.jsx       t() lookup, language toggle, remembers choice, keeps section
  hooks/useHashRoute.js      tiny hash router (#/, #/<section>, #/quiz)
  lib/chunking.js            text -> chunks (size, overlap, characters or words)
  lib/similarity.js          simulated retrieval: tokenize + TF-IDF + cosine similarity
  components/                Nav, Footer, HeroPipeline, PipelineDiagram,
                             ChunkingDemo, RetrievalDemo, ui (shared pieces)
  pages/LearnPage.jsx        the lesson sections
  pages/QuizPage.jsx         the quiz
  index.css                  design tokens (colors, fonts), glass, gradients, RTL, reduced motion
tests/logic.test.js          checks both language files match, demos rank correctly, chunking is lossless
```

## How the parts work (for a presentation)

- **Languages:** components never contain text; they call `t('hero.title')`.
  Switching language sets `<html lang dir>`, so the whole layout mirrors
  (Tailwind logical classes like `ms-`, `ps-`, `start-`, `text-start`).
  The choice is saved in `localStorage`; before switching we note which
  section is on screen and scroll back to it afterwards.
- **Chunking demo:** `Intl.Segmenter` splits text into characters or words.
  It keeps Arabic letters and their diacritics together. Chunks are built with
  `step = size − overlap`; the repeated part is highlighted.
- **Retrieval demo:** real systems compare embeddings. We simulate this with
  TF-IDF (word counts weighted by rarity) and cosine similarity. Arabic words
  are normalized (أ/إ/آ → ا, ة → ه, diacritics removed) and lightly stemmed
  (ال، ـات، ـون…) so matching works in both languages.
- **Accessibility:** keyboard-operable everything (arrow keys in the pipeline,
  following reading direction), visible focus, `aria-live` feedback, a skip
  link, and `prefers-reduced-motion` turns animation off (the hero starts paused).

Example University and its handbook are fictional.
