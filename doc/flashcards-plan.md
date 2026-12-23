# Scorr.ai — Flashcards & Programmatic SEO Plan

> **Goal:** Turn `scorr.ai` into a fast, zero-login, **100% free** flashcard + cheat-sheet study hub to build an audience first (capturing Quizlet paywall frustration), then monetize with downloadable PDF/Anki packs (Gumroad, Etsy, Teachers Pay Teachers) and ads—while keeping the existing `/learn` AI Tutor & FRQ Grader intact for later upsell.

---

## Why This Pivot
- **Already built in this repo:** Next.js 16.2, React 19, Tailwind v4, KaTeX (`remark-math` + `rehype-katex`), Supabase, Anthropic SDK, and AP Physics 1 Unit 1 lessons.
- **Lower maintenance than full SaaS:** Static JSON-backed flashcard pages cost **$0/visitor** (no live Claude API call, no mandatory login, fast SEO load).
- **Reddit insight:** Students hate Quizlet's paywalled Learn/Test modes and love free, bite-sized decks (30–50 cards/unit) and printable formula/cram sheets.

---

## Phase 1 — Run Locally & Build Core Flashcards (Free Audience MVP)
- [ ] Open `/Users/sankarsundaram/projects/scorr-ai/scorr-web` in Antigravity IDE
- [ ] Install dependencies & verify local dev server:
  ```bash
  npm install
  npm run dev
  ```
- [ ] Note: Check whether landing page / `/flashcards` runs cleanly locally **without** needing Supabase or Anthropic API keys in `.env.local`
- [ ] Define JSON schema at `content/flashcards/<exam>/<topic>.json`:
  - `exam`, `topic`, `slug`, `title`, `description`, `cards[]` (`id`, `front`, `back`, `mnemonic`, `difficulty`, `exam_tip`)
- [ ] Create public, zero-login Next.js routes:
  - [ ] `/flashcards` — Exam hub directory
  - [ ] `/flashcards/[exam]` — Exam overview, unit links, printable cheat-sheet preview
  - [ ] `/flashcards/[exam]/[topic]` — Interactive flashcard widget (flip, keyboard shortcuts `Space`/`←`/`→`, shuffle, "Know it / Review again", progress saved in `localStorage`, KaTeX support)
- [ ] Add navigation link to **Flashcards** from the home page header (`src/app/page.tsx`)
- [ ] Seed first decks (100% free, no paywall):
  - [ ] **AP Physics 1 — Unit 1: Kinematics** (reuse existing content from `doc/ap-physics-1/unit-1/`)
  - [ ] **Second AP subject** (pick 1: `AP Calc AB` formula cards *since Calc has no exam-day sheet*, `AP Biology`, `AP Psychology`, or `APUSH`)
- [ ] Test on desktop & mobile viewport locally

---

## Phase 2 — SEO, GEO & Audience Growth (Still 100% Free)
- [ ] Add `src/app/sitemap.ts` and `src/app/robots.ts` for automatic indexing of all `/flashcards/**` routes
- [ ] Add dynamic `generateMetadata` (title, description, OpenGraph) per exam & topic page
- [ ] Add `schema.org` JSON-LD markup (`LearningResource` / `FAQPage`)
- [ ] Add **free printable view** (`@media print` CSS or one-click PDF print) on each cheat-sheet page
- [ ] Expand to 3–5 high-demand AP subjects (unit-by-unit decks, 25–40 cards per unit)
- [ ] Deploy to Vercel (`scorr.ai`) and submit sitemap to Google Search Console
- [ ] Share genuinely helpful free decks on `r/APStudents`, Discord study servers, and teacher forums (zero spam)

---

## Phase 3 — Export Pipeline & Monetization (After Audience Grows)
- [ ] Build export script (`scripts/export-decks.py` or `.mjs`) reading the same `content/flashcards/*.json` source:
  - [ ] Printable PDF flashcard decks (cut-out front/back)
  - [ ] 2-page visual exam cram/formula sheets
  - [ ] Anki `.apkg` decks + CSV exports
- [ ] Cross-list polished digital packs ($7–$15 one-time) on:
  - [ ] **Gumroad** (linked subtly under the free web widget as "Download printable PDF + Anki pack")
  - [ ] **Etsy** (targets parents & nursing/adult exam buyers)
  - [ ] **Teachers Pay Teachers** (targets AP/high school teachers buying unit review packs)
- [ ] Add non-intrusive display ads once organic traffic grows
- [ ] Expand same JSON pipeline to high-paying adult/healthcare exams (**ATI TEAS**, **NCLEX**, **CNA**, **Real Estate**)
- [ ] Optional later: Re-introduce existing `/learn` AI Tutor & FRQ Grader as a paid upsell for power users

---

## Quick Local Commands
```bash
cd /Users/sankarsundaram/projects/scorr-ai/scorr-web
npm install
npm run dev
# Open http://localhost:3000
```

## Existing Repo Notes
- Keep existing `/learn`, `/dashboard`, `/auth`, and `/api/*` routes untouched while launching `/flashcards`.
- Always check `git status` and create a new branch (e.g. `feat/flashcards-mvp`) before making changes so `main` stays safe.
