import { describe, it, expect } from 'vitest';
// @ts-expect-error plain JS server module
import { rightFor, pointsFor, correctFor } from '../../../server/room-logic.js';
import fc from 'fast-check';

const arbAnswerIdx = fc.integer({ min: 0, max: 3 });

const arbRound = fc.record({
  correct: arbAnswerIdx,
  content: fc.record({ zh: fc.record({ correct: arbAnswerIdx }) }),
});

const arbLang = fc.oneof(
  fc.constant(null),
  fc.constant('zh'),
  fc.constant('ja'),
  fc.string(),
);

const arbOtherDir = fc.oneof(
  fc.constant('ja'),
  fc.constant('zh2ja'),
  fc.string().filter((s) => s !== 'ja2zh' && s !== 'en'),
);

const arbHintKeys = fc.array(
  fc.oneof(fc.constant('eliminate'), fc.constant('category')),
);

describe('rightFor', () => {
  it('P1: ja2zh always routes to the Chinese answer', () => {
    // Property 1: ja2zh always routes to the Chinese answer
    fc.assert(
      fc.property(arbRound, arbLang, (r, lang) => rightFor(r, { dir: 'ja2zh', lang }) === r.content.zh.correct),
    );
  });

  it('P2: en + zh lang routes to the Chinese answer', () => {
    // Property 2: en direction with zh lang routes to the Chinese answer
    fc.assert(
      fc.property(arbRound, (r) => rightFor(r, { dir: 'en', lang: 'zh' }) === r.content.zh.correct),
    );
  });

  it('P3: en + null lang routes to the Japanese answer', () => {
    // Property 3: en direction with null lang routes to the Japanese answer
    fc.assert(
      fc.property(arbRound, (r) => rightFor(r, { dir: 'en', lang: null }) === r.correct),
    );
  });

  it('P4: all other directions route to the Japanese answer regardless of lang', () => {
    // Property 4: all other directions route to the Japanese answer regardless of lang
    fc.assert(
      fc.property(arbRound, arbOtherDir, arbLang, (r, dir, lang) => rightFor(r, { dir, lang }) === r.correct),
    );
  });
});

describe('pointsFor', () => {
  it('P5: score is never negative', () => {
    // Property 5: pointsFor never returns a negative score
    fc.assert(fc.property(fc.array(fc.string()), (used) => pointsFor(used) >= 0));
  });

  it('P6: duplicate hint keys are deduplicated', () => {
    // Property 6: duplicate hint keys do not affect the score
    expect(pointsFor(['eliminate', 'eliminate'])).toBe(80);
    expect(pointsFor(['eliminate', 'eliminate'])).toBe(pointsFor(['eliminate']));
    fc.assert(
      fc.property(arbHintKeys, (used) => pointsFor(used) === pointsFor([...new Set(used)])),
    );
  });

  it('P7: empty array scores 100 and known hint set scores correctly', () => {
    expect(pointsFor([])).toBe(100);
    expect(pointsFor(['eliminate', 'category'])).toBe(30);
  });
});

describe('correctFor', () => {
  it('P8: output is always an integer in [0, 3]', () => {
    // Property 8: correctFor always returns an integer in [0, 3]
    fc.assert(
      fc.property(fc.string(), fc.integer(), fc.integer(), (code, round, seed) => {
        const r = correctFor(code, round, seed);
        return Number.isInteger(r) && r >= 0 && r <= 3;
      }),
    );
  });

  it('P9: same inputs always produce the same output', () => {
    // Property 9: correctFor is deterministic
    fc.assert(
      fc.property(
        fc.string(),
        fc.integer(),
        fc.integer(),
        (code, round, seed) => correctFor(code, round, seed) === correctFor(code, round, seed),
      ),
    );
  });
});
