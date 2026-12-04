# How Kiro Was Used in Tandem

Kiroween 2026 · Category: **Frankenstein**

This page says what was done in Kiro and what was not. Where a claim can be checked, it points at the commit or file.

## What is in the repo

| Kiro feature | Where | What it does |
|---|---|---|
| Spec-driven development | [`.kiro/specs/hybrid-ai-routing/`](.kiro/specs/hybrid-ai-routing/) | `requirements.md`, `design.md`, `tasks.md` for the hybrid AI router: on-device Gemini Nano first, cloud Gemini fallback, cloud-only word verification. |
| Spec-driven development | [`.kiro/specs/room-logic-pbt/`](.kiro/specs/room-logic-pbt/) | Requirements → design → tasks for property-based tests of the scoring helpers. Built and run end to end in Kiro IDE (see below). |
| Steering docs | [`.kiro/steering/`](.kiro/steering/) | `product.md`, `structure.md`, `tech.md` (hard rules: no secrets, strip Markdown and redact answers in AI output, no overlapping swoosh sounds) and `sync-rules.md` (values that must match across client and server, generated files). |
| Agent hooks | [`.kiro/hooks/`](.kiro/hooks/) | `test-on-save`, `audit-lessons-learned`, `regen-server-content`. |

## Who did what

- **Original `.kiro/` files** (the `hybrid-ai-routing` spec, `product`/`structure`/`tech` steering, `test-on-save` and `audit-lessons-learned` hooks) were committed by Parth Patel on 2026-11-28 and 2026-11-30 (`f4aafc4`, `d4bf93d`, `df9eb37`, `8828024`).
- **`sync-rules.md` and the `regen-server-content` hook** were added by Tasneem Shabana on 2026-12-03 (`f7432ea`).
- **The `room-logic-pbt` spec and its tests** were produced in Kiro IDE on 2026-12-03 (commit `575501e`), driven by Tasneem Shabana.
- The `hybrid-ai-routing` spec was committed after the app already existed (`tandem-app/` was added 2026-11-03), so it documents the router rather than having driven its first version.

## What we did with Kiro IDE (2026-12-03)

We installed **Kiro IDE**, opened this repo, and ran the **Spec** agent with the requirements-first workflow on this request: add property-based tests (fast-check) for `rightFor`, `pointsFor` and `correctFor` in `tandem-app/server/room-logic.js`.

1. **Requirements.** Kiro wrote ten requirements in `requirements.md`. We reviewed them and caught a mistake: the generated plan put the test file in `tandem-app/server/`, which the client's vitest config (`src/**/*.{test,spec}.{ts,tsx}`) never runs. We told Kiro to move it to `tandem-app/client/src/test/room-logic.pbt.test.ts` and install `fast-check` in the client, and it rewrote the requirements.
2. **Design and tasks.** Kiro produced `design.md` (nine correctness properties, the fast-check arbitraries) and `tasks.md`.
3. **Implementation.** "Run all tasks" installed `fast-check`, created the test file, and ran vitest.
4. **A real bug found by a property.** Property 5 ("score is never negative") failed with the counterexample `["__proto__"]`: `pointsFor(["__proto__"])` returned `NaN`, because `HINT_COST["__proto__"]` resolves to `Object.prototype`. The server's `hint:use` handler checked `kind in HINT_COST`, which also accepts `__proto__`, `constructor` and `toString`, so a client could push a `NaN` score. Kiro asked how to proceed; we chose to fix the production code, not to narrow the test. Kiro fixed `room-logic.js` (`Object.hasOwn`) and we fixed the same check in `rooms.js`.
5. **Result.** 9 new properties pass; the full client suite is 68 tests.

## Hooks

- **`test-on-save`: fired and useful.** Each time Kiro saved `room-logic.pbt.test.ts`, the hook ran the full vitest suite and reviewed the file against `tech.md`.
- `regen-server-content` and `audit-lessons-learned` exist in the repo; we did not see them fire during this session, so we do not claim results for them.

## Steering

`tech.md` and `sync-rules.md` hold the non-obvious constraints (the `PREFER_ON_DEVICE` vs `ONLY_IN_CLOUD` split, answer redaction, generated files, values that must match on both sides). The `test-on-save` hook reads `tech.md` on each run, so the property tests were reviewed against those rules.

## What we did not use

We did not use MCP servers, Powers, or custom agents. The Spec workflow ran Kiro's built-in sub-agents (`feature-requirements-first-workflow`, `spec-task-execution`). We used Kiro IDE only, not the CLI, Web or Crew.

## Other tools

The repo also contains `.kilo/plans/` because some of the app work, including the hanzi column, the "know neither" mode and the on-device Gemini Nano fix, was done with other AI tools. Those parts were not built in Kiro. Kiro was used for the specs, steering, hooks and the property-based tests described above.
