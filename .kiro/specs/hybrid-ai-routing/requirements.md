# Requirements Document: Hybrid AI Routing & Fallback Engine

## Introduction
Tandem pairs server-side cloud LLM inference with deterministic local/client fallback so players receive spoiler-free Chinese–Japanese false-friend hints within strict multiplayer round timers.

## Requirements

### Requirement 1: Latency-Bounded Server Inference with Automatic Fallback
1. WHEN a player requests a hint in an active room, THE Hybrid_AI_Router SHALL attempt cloud LLM inference with a maximum timeout of 2500 milliseconds.
2. IF cloud inference exceeds 2500ms, fails with 429/5xx, or has no API key configured, THEN THE Hybrid_AI_Router SHALL fall back to the local deterministic clue synthesizer without emitting an unhandled socket error.
3. WHEN fallback inference is used, THE response payload SHALL set source: "local-fallback".

### Requirement 2: Spoiler-Free Semantic Hint Generation
1. WHEN generating a hint for a Chinese–Japanese word pair, THE Hybrid_AI_Router SHALL return a non-empty clueText and languageFocus ("zh" | "ja" | "contrast").
2. THE Hybrid_AI_Router SHALL reject any cloud clue containing a case-insensitive match of the target English gloss and substitute a validated local clue.

### Requirement 3: Room Synchronization & Idempotency
1. WHEN a hint resolves, THE server SHALL emit i:hint:resolved scoped to that room and deduct hint points at most once per equestId.
2. WHILE a room is in "finished" state, THE server SHALL reject new hint requests.
