# Design Document: Hybrid AI Routing & Fallback Engine

## Architecture Flow
1. Client checks network/socket state; if offline in solo mode, synthesizes a local clue within 150ms.
2. Online requests emit i:hint:request (or POST /api/ai/hint) with a unique equestId.
3. Server checks equestId idempotency and (pairId, hintLevel) LRU cache, then races cloud LLM inference against a 2500ms AbortController timeout.
4. Spoiler guard checks clueText against target glosses; timeouts, errors, or spoiler hits fall back to the local deterministic clue synthesizer.

## Correctness Properties (Property-Based Testing Invariants)
- **Property 1 (Spoiler-Free Guarantee):** For all word pairs and arbitrary LLM outputs, clueText is non-empty and never contains the exact target English answer.
- **Property 2 (Fallback Totality):** Under simulated timeouts, HTTP 500s, malformed JSON, or missing API keys, esolveHybridHint always resolves to a valid payload with source === "local-fallback".
- **Property 3 (Request Idempotency):** Replaying the same equestId N times deducts score points at most once and returns identical clueText.
