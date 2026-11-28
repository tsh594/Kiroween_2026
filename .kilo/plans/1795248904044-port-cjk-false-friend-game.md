# Targeted Fix — Populate wordPool.ts Clues & Radicals + Prevent Empty Clue Pills

## Goal
Ensure all 308 words in `src/shared/wordPool.ts` have non-empty clues and radical data, and prevent empty clue pills from rendering in the UI.

## Current State
- `scripts/fix-clues.mjs` already exists with comprehensive radical mapping and clue generation logic
- `src/shared/wordPool.ts` already has clues and radicals for many words (first 100 lines show they exist)
- `scripts/fix-clues.mjs` needs to be run to populate any missing data
- In `useDailyGame.ts` line 276, missing clues fall back to empty string `""`
- In `CardView.tsx`, clues are rendered without filtering empty strings

## Required Changes

### 1. Run `scripts/fix-clues.mjs` to Populate wordPool.ts
Execute the existing script to ensure all 308 words have:
- `clues: [string, string]` - two non-empty clue strings based on whole-word `\b` English checks on ja/zh meanings
- `radical` object with `charIndex`, `glyph`, `icon`, `name`, `position` ("left" | "top" | "whole"), `breakdown` for all applicable words (200+ words)

The script already handles:
- Standalone pictographs (人, 手, 木, 火, 水, 金, 心, 口, 目, 日, 月, 山, 雨, 食, 言) with `position: "whole"`
- Compound characters (海, 湯, 汽, etc.) with correct semantic radicals
- All 308 words get 2-question clues via whole-word `\b` English checks on ja/zh meanings

### 2. Add Safety Fallback in `useDailyGame.ts` (line 276)
In the `twentyQuestions` branch, replace the fallback empty string with meaningful defaults:
```typescript
showClues: [...s.showClues, card.word.clues?.[nextCount - 1] || 
  (nextCount === 1 ? "Is it a physical object or person? Yes" : "Used in everyday life? Yes")],
```

### 3. Filter Empty Clues in `CardView.tsx`
In the clues rendering section (line 172), filter out empty strings:
```tsx
{showClues.filter(Boolean).map((clue, idx) => (
  <span key={idx} className="stat-pill emerald text-[10px] px-2 py-1">
    🎭 {clue}
  </span>
))}
```

## Validation Steps
1. Run `node scripts/fix-clues.mjs` - should output: "Words: 308, Fallbacks: 0, PersonWrong: 0, Unique pairs: X/308 (XX%)"
2. Run `npm run test:types` - confirm zero TypeScript errors
3. Run `npm test` - all 26 tests pass
4. Run `npm run build` - build completes successfully

## Files to Modify
1. `scripts/fix-clues.mjs` - run only (no edits needed, already complete)
2. `src/client/hooks/useDailyGame.ts` - line 276: add fallback clues
3. `src/client/components/CardView.tsx` - line 172: filter empty clues

## Implementation Order
1. Run `node scripts/fix-clues.mjs` to update `src/shared/wordPool.ts`
2. Edit `src/client/hooks/useDailyGame.ts` line 276
3. Edit `src/client/components/CardView.tsx` line 172
4. Run verification commands