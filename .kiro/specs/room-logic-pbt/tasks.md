# Implementation Plan: room-logic-pbt

## Overview

Add property-based tests for the three pure helpers in `tandem-app/server/room-logic.js` (`rightFor`, `pointsFor`, `correctFor`) using fast-check. The work has two steps: add `fast-check` as a dev dependency, then create the test file with all nine correctness properties. No production code changes are needed.

## Tasks

- [x] 1. Add fast-check to tandem-app/client devDependencies
  - In `tandem-app/client/package.json`, add `"fast-check": "^3.22.0"` to `devDependencies`
  - Run `npm install` (or `bun install`) in `tandem-app/client` to update the lockfile
  - _Requirements: 1.5_

- [x] 2. Create the property-based test file
  - [x] 2.1 Set up file structure and imports
    - Create `tandem-app/client/src/test/room-logic.pbt.test.ts`
    - Add `import { describe, it, expect } from 'vitest'`
    - Add `// @ts-expect-error plain JS server module` then import `rightFor`, `pointsFor`, `correctFor` from `'../../../server/room-logic.js'`
    - Add `import fc from 'fast-check'`
    - Declare shared arbitraries: `arbAnswerIdx`, `arbRound`, `arbLang`, `arbOtherDir`, `arbHintKeys`
    - _Requirements: 1.1, 1.2, 1.3_

  - [x] 2.2 Implement rightFor properties (P1–P4) in a `describe('rightFor')` block
    - **P1**: `fc.assert(fc.property(arbRound, arbLang, (r, lang) => rightFor(r, { dir: 'ja2zh', lang }) === r.content.zh.correct))` — ja2zh always routes to Chinese answer
    - **P2**: `fc.assert(fc.property(arbRound, (r) => rightFor(r, { dir: 'en', lang: 'zh' }) === r.content.zh.correct))` — en+zh routes to Chinese answer
    - **P3**: `fc.assert(fc.property(arbRound, (r) => rightFor(r, { dir: 'en', lang: null }) === r.correct))` — en+null routes to Japanese answer
    - **P4**: `fc.assert(fc.property(arbRound, arbOtherDir, arbLang, (r, dir, lang) => rightFor(r, { dir, lang }) === r.correct))` — all other directions route to Japanese answer
    - _Requirements: 2.3, 3.3, 4.3, 5.3_

  - [x] 2.3 Implement pointsFor properties (P5–P7) in a `describe('pointsFor')` block
    - **P5**: `fc.assert(fc.property(fc.array(fc.string()), (used) => pointsFor(used) >= 0))` — score is never negative
    - **P6**: assert `pointsFor(['eliminate', 'eliminate'])` equals `80` and equals `pointsFor(['eliminate'])`; then `fc.assert(fc.property(arbHintKeys, (used) => pointsFor(used) === pointsFor([...new Set(used)])))` — duplicates are deduplicated
    - **P7** (example-based, no `fc.assert`): `expect(pointsFor([])).toBe(100)` and `expect(pointsFor(['eliminate', 'category'])).toBe(30)`
    - _Requirements: 6.2, 7.2, 8.1, 8.2_

  - [x] 2.4 Implement correctFor properties (P8–P9) in a `describe('correctFor')` block
    - **P8**: `fc.assert(fc.property(fc.string(), fc.integer(), fc.integer(), (code, round, seed) => { const r = correctFor(code, round, seed); return Number.isInteger(r) && r >= 0 && r <= 3; }))` — output is always an integer in [0, 3]
    - **P9**: `fc.assert(fc.property(fc.string(), fc.integer(), fc.integer(), (code, round, seed) => correctFor(code, round, seed) === correctFor(code, round, seed)))` — same inputs always produce the same output
    - _Requirements: 9.2, 9.3, 10.2_

- [x] 3. Checkpoint — Verify all tests pass
  - Run `vitest run` from `tandem-app/client` and confirm all nine properties pass with no failures
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Production change found by P5: `pointsFor` returned NaN for prototype keys such as `__proto__`; fixed with `Object.hasOwn` in `room-logic.js` and the `hint:use` check in `rooms.js`
- The new file is auto-discovered by vitest because the client config already includes `src/**/*.{test,spec}.{ts,tsx}`
- Each `fc.assert` call should include a comment referencing its design property number (e.g. `// Property 1: ja2zh always routes to the Chinese answer`)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4"] },
    { "id": 3, "tasks": ["3"] }
  ]
}
```
