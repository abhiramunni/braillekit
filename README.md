# BrailleKit — Read by Touch, Learn by Heart

A friendly, single-file web app for learning **Grade 1 (uncontracted) English Braille**:
translate any text into raised-dot cells, explore the alphabet wall, build letters dot by
dot, and practise reading with a letter quiz and a word of the day.

**Live:** https://abhiramunni.github.io/braillekit/

## What it does

- **Translator** — type a name, sign or label (up to 120 characters) and see it as Braille
  Unicode plus visual dot cells, with the capital sign (dot 6) and number sign (dots 3-4-5-6)
  placed exactly where real Braille puts them. Copy the dots, save phrases, or hear the text read aloud.
- **Alphabet wall** — all 26 letters with dot patterns, grouped by the decade pattern
  (a–j top dots, k–t add dot 3, u–z add dots 3+6, w the famous exception). Tap a letter for
  the big view and mark it learned; a progress ring tracks 0–26.
- **Dot builder** — raise dots in an interactive cell; the app names the letter, punctuation
  or sign the moment it matches. Add letters to the word tray and spell whole words.
- **Practice** — a 10-question letter quiz (best score saved) and a word of the day to read
  back, with hints and gentle feedback.
- **Saved phrases shelf** — keep names and labels you translate often; copy their dots anytime.
- **Six guides** — the six-dot cell, the decade trick, numbers and capitals, Grade 1 vs
  contracted Braille, reading technique, and home labelling.
- Cinematic intro (tap to skip, quick on return), 3-step onboarding coach, warm editorial
  design with AI-generated photography and slow Ken Burns drift.

## Honest limits

BrailleKit teaches uncontracted Grade 1 English Braille for learning and labelling.
For official documents, signage or exam material, use a certified transcriber and real
embossing equipment — screen dots are for learning, raised dots are for reading.
Characters outside Grade 1 letters/digits/basic punctuation are shown as blank cells and counted.

## Tech

One self-contained `index.html` (plus two photos). No backend, no signup, no tracking.
Progress (learned letters, quiz best, words read, saved phrases) lives only in your
browser's `localStorage` under `braillekit_v1`. Works offline once loaded, apart from fonts.

## QA

`qa-test.js` — 83 headless jsdom assertions covering the translator (capital/number signs,
exact Unicode for known strings), alphabet filters, learned tracking, dot builder + tray,
a full perfect-score quiz run, daily-word decode/check, phrase saving/deduping and two-tap erase.
`node --check` clean, zero uncaught JS errors, zero emoji.

## Run locally

Open `index.html` in any modern browser, or serve the folder with any static server.
