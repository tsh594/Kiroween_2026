import { describe, expect, it } from "vitest";

import { LINES, LANGS } from "@/lib/host";

describe("host lines", () => {
  it("every language can read the question and announce the answer", () => {
    for (const { code } of LANGS) {
      const lines = LINES[code];
      expect(lines.question("手紙", ["letter", "train", "map", "teacher"])).toContain("手紙");
      expect(lines.answer("letter")).toContain("letter");
    }
  });
});

import { pickFallback, splitSentences } from "@/lib/host";
describe("voice reliability", () => {
  it("splits long text into sentences", () => {
    expect(splitSentences("Hello there. What does 手紙 mean? Pick one!")).toEqual(["Hello there.", "What does 手紙 mean?", "Pick one!"]);
  });
  it("falls back to an on-device voice that has not failed", () => {
    const v = [{ name: "A Online", localService: false }, { name: "B", localService: true }, { name: "C", localService: true }];
    expect(pickFallback(v, "A Online", ["B"])?.name).toBe("C");
  });
});

import { splitScripts } from "@/lib/host";
describe("mixed-language reading", () => {
  it("separates the game word from the English sentence", () => {
    expect(splitScripts("The word is 手紙. In Japanese")).toEqual([
      { text: "The word is", cjk: false }, { text: "手紙", cjk: true }, { text: ". In Japanese", cjk: false },
    ]);
  });
});

import { HINT_COST, ITEM_COST, eliminated, pointsFor, streakBonus } from "@/lib/hints";
describe("clues", () => {
  it("costs 20 / 50 / 60: the AI hint is not free and costs the most", () => {
    expect(HINT_COST).toEqual({ eliminate: 20, category: 50, ai: 60 });
    expect(pointsFor(["ai"])).toBe(40);
    expect(Math.max(...Object.values(HINT_COST))).toBe(HINT_COST.ai);
  });
  it("client and server agree on clue costs and streak bonuses", async () => {
    // @ts-expect-error plain JS server module
    const srv = await import("../../../server/room-logic.js");
    expect(srv.HINT_COST).toEqual(HINT_COST);
    for (let s = 0; s < 8; s++) expect(srv.streakBonus(s)).toBe(streakBonus(s));
  });
  it("ink bombs: once per card, only while the clock runs, only at players still choosing, and you must afford it", async () => {
    // @ts-expect-error plain JS server module
    const { canBomb, canShield, bombHits, ITEM_COST: SRV } = await import("../../../server/room-logic.js");
    expect(SRV).toEqual(ITEM_COST);
    const r = { phase: "question", reading: false, round: 3 };
    const wei = { id: "w", role: "player", score: 100, choice: null, socketId: "s1" };
    const yuki = { id: "y", role: "player", score: 0, choice: null, socketId: "s2" };
    expect(canBomb(r, wei, yuki)).toBe(true);
    expect(canBomb(r, wei, wei)).toBe(false);
    expect(canBomb({ ...r, reading: true }, wei, yuki)).toBe(false);
    expect(canBomb(r, { ...wei, bombRound: 3 }, yuki)).toBe(false);
    expect(canBomb(r, wei, { ...yuki, choice: 2 })).toBe(false);
    expect(canBomb(r, { ...wei, score: 39 }, yuki)).toBe(false);
    expect(canBomb(r, wei, { ...yuki, role: "spectator" })).toBe(false);
    expect(canShield(r, yuki)).toBe(false); // can't afford
    expect(canShield(r, { ...wei, shield: true })).toBe(false);
    // A shield bounces the bomb back at a thrower who is still choosing; otherwise it just blocks it.
    expect(bombHits(wei, yuki)).toBe(yuki);
    expect(bombHits(wei, { ...yuki, shield: true })).toBe(wei);
    expect(bombHits({ ...wei, choice: 1 }, { ...yuki, shield: true })).toBe(null);
  });
  it("the last 3 cards hide other players' scores, never your own, and the final results show everything", async () => {
    // @ts-expect-error plain JS server module
    const { scoresHidden, playerView } = await import("../../../server/room-logic.js");
    expect([7, 8, 10].map((round) => scoresHidden({ phase: "question", round }, 10))).toEqual([false, true, true]);
    expect(scoresHidden({ phase: "final", round: 10 }, 10)).toBe(false);
    const wei = { id: "w", name: "Wei", score: 340, streak: 3, gain: 120, shield: true };
    expect(playerView(wei, "w", true)).toEqual(wei);
    const seen = playerView(wei, "y", true);
    expect(seen).toMatchObject({ id: "w", name: "Wei", score: 0, scoreHidden: true });
    expect(seen.streak).toBeUndefined(); expect(seen.gain).toBeUndefined(); expect(seen.shield).toBeUndefined();
    expect(playerView(wei, "y", false)).toEqual(wei);
  });
  it("streaks add +20 per extra right answer, capped at +60; the final card doubles", async () => {
    expect([1, 2, 3, 4, 9].map(streakBonus)).toEqual([0, 20, 40, 60, 60]);
    // @ts-expect-error plain JS server module
    const { roundPoints } = await import("../../../server/room-logic.js");
    expect(roundPoints([], 1, false)).toBe(100);
    expect(roundPoints(["eliminate"], 3, false)).toBe(120);
    expect(roundPoints([], 2, true)).toBe(240);
  });
  it("lowers points and never goes below 0", () => {
    expect(pointsFor([])).toBe(100);
    expect(pointsFor(["category"])).toBe(50);
    expect(pointsFor(["eliminate", "category"])).toBe(30);
  });
  it("eliminate removes exactly two wrong cards, never the right one", () => {
    for (let r = 1; r < 30; r++) for (let c = 0; c < 4; c++) {
      const g = eliminated("ABCDE", r, c);
      expect(g).toHaveLength(2);
      expect(g).not.toContain(c);
    }
  });
});
