# How Kiro Was Used in Tandem

Kiroween 2026 · Category: **Frankenstein**

> TEAM: replace every `TODO` below with what you actually did, then delete this line. Only claim what is true. Judges score depth of Kiro use, and an honest short answer beats an invented long one.

## What is in the repo

| Kiro feature | Where | What it does |
|---|---|---|
| Spec-driven development | [`.kiro/specs/hybrid-ai-routing/`](.kiro/specs/hybrid-ai-routing/) | `requirements.md`, `design.md`, `tasks.md` for the hybrid AI router: on-device Gemini Nano first, cloud Gemini fallback, cloud-only word verification. |
| Steering docs | [`.kiro/steering/`](.kiro/steering/) | `product.md` (what Tandem is), `structure.md` (layout), `tech.md` (hard rules: no secrets, strip Markdown and redact answers in AI output, no overlapping swoosh sounds), `sync-rules.md` (values that must match across client and server, generated files). |
| Agent hooks | [`.kiro/hooks/`](.kiro/hooks/) | `test-on-save` runs tests and a steering review when source is saved. `audit-lessons-learned` audits changes against `LESSONS.md` regressions on prompt submit. `regen-server-content` reminds the agent to regenerate the generated `server/content.js`. |

## Write-up (fill in)

**Kiro IDE / CLI / Web / Crew:** TODO which you used, and how they differed.

**Spec-driven vs vibe coding:** TODO. Example to adapt: the hybrid-AI routing behaviour had many edge cases (offline, `forceCloud`, spoiler redaction, dedupe). Writing EARS-style requirements first gave Kiro testable acceptance criteria, and `tasks.md` kept the implementation ordered. TODO add what changed versus vibe coding.

**Steering strategy:** TODO. Example: putting the non-obvious constraints (the `PREFER_ON_DEVICE` vs `ONLY_IN_CLOUD` split, answer redaction, generated files) in `tech.md` and `sync-rules.md` stopped repeated mistakes.

**Hooks:** TODO what each hook actually saved you.

**Custom agents / MCP / Powers / Property-based testing:** TODO. If you did not use these, say so plainly.

## Other tools

The repo also contains `.kilo/plans/` because some work was done with other AI tools. TODO: state which parts were built in Kiro and which were not.
