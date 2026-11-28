# LESSONS.md — Tandem Daily Devvit Port

## Overview
This document records the key bugs, root causes, and solutions discovered during the port of the CJK false-friend word card game from `web103_finalproject_tandem/tandem-app/client/` into the Devvit Web React project `tandem-daily/`.

---

## 1. Token Limits on wordPool.ts

### Problem
The original `wordPool.js` (340 entries) was too large to paste inline in a single LLM response due to token limits.

### Solution
- Created a standalone script `scripts/fix-clues.mjs` that reads the existing `src/shared/wordPool.ts`, enriches each word with `clues` and `radical` fields programmatically, and writes back the updated file.
- The script uses the same `splitMeaning()` logic from the source project to parse `meaning_en` into `ja`/`zh` meanings.
- **Lesson**: For large data files, write a generator script rather than pasting raw JSON/TS in chat.

---

## 2. Compound CJK Radical Lookup vs. Standalone Glyphs

### Problem
Initial radical detection only checked standalone radical glyphs (氵, 扌, etc.) but missed radicals inside compound kanji (e.g., 海 contains 氵 at index 0, 湯 contains 氵 at index 0, 持 contains 扌 at index 0).

### Solution
- Built a comprehensive `RADICAL_MAP` in `scripts/fix-clues.mjs` mapping **every kanji character** (including compounds) to its semantic radical with `glyph`, `icon`, `name`, `position` ("left" | "top" | "whole"), and `breakdown`.
- `getRadicalInfo(kanji)` first checks direct mapping, then iterates characters left-to-right to find the first matching radical.
- Standalone pictographs (人, 手, 木, 火, 水, 金, 心, 口, 目, 日, 月, 山, 雨, 食, 言) now correctly use `position: "whole"` (clipPath `inset(0 0 0 0)`).

---

## 3. Whole-Word English Meaning Classification vs. Substring Matching

### Problem
Initial category detection used loose substring matching on `fun_fact` and raw kanji, causing misclassifications:
- 平和 (peace/harmony) matched "person" via Chinese characters in fun_fact
- 汽車 (steam train) matched "vehicle" via "car" in "carriage"

### Solution
- Category detection now uses **whole-word `\b` boundaries** on the parsed English meanings (`ja`/`zh` split from `meaning_en`).
- Category detection **never uses `fun_fact` or raw kanji** for classification.
- Clue 1: Broad semantic category (Person, Abstract, Food, Place, Vehicle, Action, Object, Nature, Time) using `\b` word boundaries.
- Clue 2: Non-redundant semantic contrast (indoor/outdoor, daily vs professional, edible/drinkable, cross-language contrast).
- Fallback for person/role uses meaning-based checks:
  - Family terms → "Is it a family member? Yes"
  - Professions/titles → "Is it a job or official title? Yes"
  - General human/social → "Is it a general human or social role? Yes"

---

## 4. Manual nextCard() Advance vs. setTimeout Auto-Advance

### Problem
Original `selectAnswer` had `await new Promise(r => setTimeout(r, 1500))` auto-advance, and `GameScreen.tsx` passed empty `onNext={() => {}}`. This broke manual advance and caused test flakiness.

### Solution
- **Removed** the 1500ms auto-advance from `selectAnswer` in `useDailyGame.ts`.
- `selectAnswer` now only sets `revealed: true`, updates score, and appends answer — then stops.
- Added `nextCard()` callback in `useDailyGame` using **functional `setState((s) => ...)`** updater (avoids stale closure on `state.currentCard`).
- `GameScreen.tsx` passes `onNext={game.nextCard}` to `<RevealView>`.
- `RevealView.tsx` button pinned at bottom with `shrink-0 mt-2` so "Next Card →" / "See Final Score →" is always visible at 480px height.

---

## 5. Matching Font Classes on clipPath Overlays

### Problem
Radical gold pulse overlay used `text-amber-400` without the same font classes as the base kanji, causing a 1–2px horizontal shift when the pulse appeared.

### Solution
- Overlay `<span>` now uses **exact same classes** as base character: `kanji-display block text-3xl sm:text-5xl` plus `absolute inset-0 z-10 text-amber-400 animate-pulse`.
- `leading-none` on wrapper ensures identical line-height.
- `clipPath` values: `inset(0 60% 0 0)` (left), `inset(0 0 60% 0)` (top), `inset(0 0 0 0)` (whole).

---

## 6. Practice Mode RNG Replay

### Problem
Practice replays used the same deterministic daily seed, so players saw the same 5 cards every time.

### Solution
- `startGame(practice = true)` now calls `dealDailyCards(puzzleNumber, direction, WORDS, Date.now())` with a fresh `Date.now()` seed.
- `dealDailyCards` accepts optional `seed` parameter; when provided, uses it instead of deterministic puzzleNum-based seed.
- `useDailyGame` passes `direction` to `startGame` (added to dependency array).

---

## 7. Per-Second Tick Audio Removed

### Problem
Timer countdown played a tick sound every second via `playTick` inside the 1-second `setInterval`.

### Solution
- Removed all per-second tick audio from timer logic.
- `playTick` now only used for **lifeline button clicks** (50/50, X-Ray, 20-Q, Poll).
- Kept sounds: `playSwoosh` (card deal), `playTick` (lifeline click), `playCorrect`, `playWrong`, `playWin`.

---

## 8. Silent Countdown Timer

### Problem
Timer countdown had no visual indicator when disabled.

### Solution
- Added `timerEnabled` state (default `true`).
- Top HUD shows clickable pill: `⏱️ 15s` (enabled) / `⏱️ OFF` (disabled).
- Click toggles `timerEnabled`; when off, countdown pauses and hides progress bar.

---

## 9. Manual Next Card Advance

### Problem
Auto-advance after 1.5s prevented players from reading reveal details.

### Solution
- RevealView stays open indefinitely until player clicks "Next Card →" / "See Final Score →".
- `selectAnswer` no longer auto-advances.
- `nextCard()` callback wired to `RevealView.onNext`.

---

## 10. Emoji-Only Radical Badge

### Problem
Radical badge showed `{icon} {name} radical` which shifted the kanji horizontally when appearing.

### Solution
- Badge now shows **emoji only**: `<span className="radical-badge text-base px-2.5 py-0.5">{radical.icon}</span>`
- Centered below kanji with `mt-1.5 flex justify-center`.
- Kanji never shifts horizontally.

---

## 11. X-Ray Trigger Only on Button Click

### Problem
Visual Detective ("en") mode auto-enabled radical glow on mount, bypassing the X-Ray lifeline.

### Solution
- `showRadicalGlow` now **only** true when `showRadicalOverlay && !!radical` (set by X-Ray lifeline click).
- "en" mode no longer auto-enables glow; player must click 🔍 X-Ray (free in "en" mode via `canXRay` logic).

---

## 12. TypeScript & Test Hygiene

### Lessons
- Always add `@testing-library/jest-dom/vitest` import for `toBeInTheDocument()`.
- Import `describe, it, expect, vi, beforeEach` from `"vitest"`.
- Add `vitest`, `@testing-library/jest-dom` to `types` in `tsconfig.base.json`.
- Use functional `setState((s) => ...)` for updates depending on previous state.
- Mark unused params with `_` prefix (e.g., `_direction`) to satisfy `noUnusedParameters`.
- Use optional chaining (`?.`) or non-null assertions (`!`) for array access under `noUncheckedIndexedAccess`.

---

## Summary Checklist for Future Changes
- [ ] Run `node scripts/fix-clues.mjs` after any word pool changes.
- [ ] Run `npm run test:types && npm test && npm run build` before commit.
- [ ] Never rewrite whole files — use targeted `edit_file` diffs.
- [ ] Keep clue generation logic in `scripts/fix-clues.mjs`, not in component files.
- [ ] Radical detection lives in `RADICAL_MAP` in `fix-clues.mjs`.
- [ ] Clue 2 never exposes raw enum names (`false_friend`, `true_friend`, `half_friend`).
- [ ] Timer tick sound only on lifeline clicks, never per-second.
- [ ] Manual advance only — no auto-advance timeouts.
- [ ] Radical glow only on X-Ray click, never auto.