# Design Document

## Overview

This design covers adding a property-based test (PBT) file for three pure helpers in `tandem-app/server/room-logic.js`: `rightFor`, `pointsFor`, and `correctFor`. The test file uses [fast-check](https://fast-check.dev/) to verify nine correctness properties across arbitrarily generated inputs. No production code changes are required — the properties all pass against the existing implementation. The only change outside the new test file is adding `fast-check` to `tandem-app/client` devDependencies.

The design mirrors the pattern already established by `tandem-app/client/src/test/live-rooms.test.ts`: a TypeScript file that imports the plain-JS server module with a `@ts-expect-error` comment and runs under the client's vitest configuration.

## Architecture

```
tandem-app/
  server/
    room-logic.js          ← unchanged; provides rightFor, pointsFor, correctFor, HINT_COST
  client/
    package.json           ← add fast-check to devDependencies
    src/
      test/
        live-rooms.test.ts ← existing example tests (reference pattern)
        room-logic.pbt.test.ts  ← NEW: property-based tests (this feature)
```

The client's vitest configuration already includes `src/**/*.{test,spec}.{ts,tsx}`, so the new file is auto-discovered with no config changes.

## Components and Interfaces

### Module Under Test

`tandem-app/server/room-logic.js` exports three pure functions targeted by this spec:

| Export | Signature | Description |
|--------|-----------|-------------|
| `rightFor` | `(r, p) => number` | Returns the correct answer index for player `p` on round `r`. Routes to Chinese (`r.content.zh.correct`) for `ja2zh` direction or `en`+`zh` lang; otherwise returns `r.correct`. |
| `pointsFor` | `(used?: string[]) => number` | Returns `max(0, 100 − sum_of_unique_costs)`. Deduplicates `used` before summing; unknown keys contribute 0. |
| `correctFor` | `(code: string, round: number, seed: number) => number` | FNV-1a hash of `"${seed}-${code}-${round}-c"` modulo 4. Always returns an integer in [0, 3]. |
| `HINT_COST` | `{ eliminate: 20, category: 50 }` | Cost constants used by `pointsFor`. |

### Test File

**Path:** `tandem-app/client/src/test/room-logic.pbt.test.ts`

**Dependencies:**
- `vitest` (already installed) — `describe`, `it`, `expect`
- `fast-check` (new dev dependency) — `fc`
- `../../../server/room-logic.js` (existing) — imported with `@ts-expect-error`

**Structure:**
```
describe('rightFor')
  it P1: ja2zh always uses Chinese answer
  it P2: en + zh lang uses Chinese answer
  it P3: en + null lang uses Japanese answer
  it P4: other directions use Japanese answer regardless of lang

describe('pointsFor')
  it P5: score is never negative
  it P6: duplicate hint keys are deduplicated
  it P7: example — empty array and full hint set

describe('correctFor')
  it P8: output is always an integer in [0, 3]
  it P9: same inputs always produce the same output
```

## Data Models

### Round object (`r`)

```typescript
{
  correct: number;          // Japanese answer index, 0–3
  content: {
    zh: {
      correct: number;      // Chinese answer index, 0–3
    };
  };
}
```

### Player object (`p`)

```typescript
{
  dir: string;              // language direction, e.g. 'ja2zh', 'en', 'zh2ja', 'ja'
  lang: string | null;      // language chosen on current card; relevant only for dir='en'
}
```

### fast-check Arbitraries

| Name | Definition | Used by |
|------|-----------|---------|
| `arbAnswerIdx` | `fc.integer({ min: 0, max: 3 })` | P1–P4 |
| `arbRound` | `fc.record({ correct: arbAnswerIdx, content: fc.record({ zh: fc.record({ correct: arbAnswerIdx }) }) })` | P1–P4 |
| `arbLang` | `fc.oneof(fc.constant(null), fc.constant('zh'), fc.constant('ja'), fc.string())` | P1, P4 |
| `arbOtherDir` | `fc.oneof(fc.constant('ja'), fc.constant('zh2ja'), fc.string().filter(s => s !== 'ja2zh' && s !== 'en'))` | P4 |
| `arbHintKeys` | `fc.array(fc.oneof(fc.constant('eliminate'), fc.constant('category')))` | P6 |
| `arbString` | `fc.string()` | P8, P9 |
| `arbInt` | `fc.integer()` | P8, P9 |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: ja2zh always routes to the Chinese answer

*For any* round (with arbitrary Japanese and Chinese answer indices) and any lang value, calling `rightFor(r, { dir: 'ja2zh', lang })` shall return `r.content.zh.correct`.

**Validates: Requirements 2.1**

### Property 2: en direction with zh lang routes to the Chinese answer

*For any* round, calling `rightFor(r, { dir: 'en', lang: 'zh' })` shall return `r.content.zh.correct`.

**Validates: Requirements 3.1**

### Property 3: en direction with null lang routes to the Japanese answer

*For any* round, calling `rightFor(r, { dir: 'en', lang: null })` shall return `r.correct`.

**Validates: Requirements 4.1**

### Property 4: All other directions route to the Japanese answer regardless of lang

*For any* round, any direction that is neither `'ja2zh'` nor `'en'`, and any lang value, calling `rightFor(r, { dir, lang })` shall return `r.correct`.

**Validates: Requirements 5.1**

### Property 5: pointsFor never returns a negative score

*For any* array of strings passed as `used`, `pointsFor(used)` shall return a value greater than or equal to 0.

**Validates: Requirements 6.1**

### Property 6: Duplicate hint keys do not affect the score

*For any* array of hint keys drawn from `['eliminate', 'category']`, `pointsFor(used)` shall equal `pointsFor([...new Set(used)])` — that is, deduplicating before scoring produces the same result.

**Validates: Requirements 7.2**

### Property 7: Known hint set costs and empty array score (example-based)

For the specific inputs `[]` and `['eliminate', 'category']`, `pointsFor` shall return 100 and 30 respectively (100 − 0 = 100; 100 − 20 − 50 = 30).

**Validates: Requirements 8.1, 8.2**

### Property 8: correctFor always returns an integer in [0, 3]

*For any* string `code`, integer `round`, and integer `seed`, `correctFor(code, round, seed)` shall return a value `r` such that `Number.isInteger(r)` is true and `r >= 0` and `r <= 3`.

**Validates: Requirements 9.1, 9.2**

### Property 9: correctFor is deterministic

*For any* string `code`, integer `round`, and integer `seed`, calling `correctFor(code, round, seed)` twice with identical arguments shall return the same value both times.

**Validates: Requirements 10.1**

## Error Handling

The functions under test are pure and do not throw under any of the generated inputs used in these properties. `pointsFor` already clamps via `Math.max(0, ...)`, and `correctFor` uses `Math.abs` after hashing. No error-path handling is required in the test file beyond letting fast-check propagate assertion failures as test failures.

If `fast-check` is not installed, `vitest run` will fail at import time with a module-not-found error. The fix is to run `npm install` (or `bun install`) in `tandem-app/client` after adding the dependency to `package.json`.

## Testing Strategy

### Dependency setup

Add `fast-check` to `tandem-app/client/package.json` devDependencies before running the tests:

```json
"fast-check": "^3.x"
```

### Unit / example tests

Property 7 uses direct `expect` assertions (not `fc.assert`) to verify two specific inputs:

- `expect(pointsFor([])).toBe(100)`
- `expect(pointsFor(['eliminate', 'category'])).toBe(30)`

The deduplication example from Requirement 7.1 is validated inline inside the P6 property test as an additional `expect` call alongside the `fc.assert`.

### Property-based tests

Properties 1–6, 8, and 9 each use `fc.assert(fc.property(...))`. Each test runs a minimum of 100 iterations (fast-check default is 100 runs; no override needed unless the CI environment requires more). Every `fc.assert` call is tagged with a comment referencing its design property:

```typescript
// Feature: room-logic-pbt, Property 1: ja2zh always routes to the Chinese answer
fc.assert(fc.property(arbRound, arbLang, (r, lang) => {
  return rightFor(r, { dir: 'ja2zh', lang }) === r.content.zh.correct;
}));
```

### Pseudocode for each property

```
P1 (rightFor — ja2zh):
  fc.assert(fc.property(arbRound, arbLang, (r, lang) =>
    rightFor(r, { dir: 'ja2zh', lang }) === r.content.zh.correct
  ))

P2 (rightFor — en + zh):
  fc.assert(fc.property(arbRound, (r) =>
    rightFor(r, { dir: 'en', lang: 'zh' }) === r.content.zh.correct
  ))

P3 (rightFor — en + null):
  fc.assert(fc.property(arbRound, (r) =>
    rightFor(r, { dir: 'en', lang: null }) === r.correct
  ))

P4 (rightFor — other dirs):
  fc.assert(fc.property(arbRound, arbOtherDir, arbLang, (r, dir, lang) =>
    rightFor(r, { dir, lang }) === r.correct
  ))

P5 (pointsFor non-negative):
  fc.assert(fc.property(fc.array(fc.string()), (used) =>
    pointsFor(used) >= 0
  ))

P6 (pointsFor deduplication):
  expect(pointsFor(['eliminate', 'eliminate'])).toBe(80)
  expect(pointsFor(['eliminate', 'eliminate'])).toBe(pointsFor(['eliminate']))
  fc.assert(fc.property(arbHintKeys, (used) =>
    pointsFor(used) === pointsFor([...new Set(used)])
  ))

P7 (pointsFor examples — no fc.assert):
  expect(pointsFor([])).toBe(100)
  expect(pointsFor(['eliminate', 'category'])).toBe(30)

P8 (correctFor range):
  fc.assert(fc.property(arbString, arbInt, arbInt, (code, round, seed) => {
    const r = correctFor(code, round, seed)
    return Number.isInteger(r) && r >= 0 && r <= 3
  }))

P9 (correctFor determinism):
  fc.assert(fc.property(arbString, arbInt, arbInt, (code, round, seed) =>
    correctFor(code, round, seed) === correctFor(code, round, seed)
  ))
```

### No production code changes

`room-logic.js` is not modified. All nine properties hold against the existing implementation. The test file is purely additive.
