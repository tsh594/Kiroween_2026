# Design Document: Hybrid AI Routing & Fallback Engine

## Architecture Flow
1. On initial page load (`src/routes/index.tsx`), `warmUpOnDeviceModel()` pre-warms Chrome's `LanguageModel` session in the background so Card 1 avoids cold-start latency.
2. During timed 20-second rounds (`src/routes/room.$code.tsx`), `generateContextSentence()` and `generateLanguageMnemonic()` route through `runHybridPrompt()` in `src/lib/ai.ts`, executing locally in Chrome when `forceCloud` is false and falling back to Firebase AI Logic cloud models otherwise.
3. On `/words/new` (`src/components/words.tsx`), `verifyAndEnrichWord()` uses `InferenceMode.ONLY_IN_CLOUD` to analyze a user-entered CJK word or generate 5 tab-matched candidates (`False friend`, `Half friend`, `True friend`), then calls `POST /api/words/pick-new` (`tandem-app/server/api.js`) to select the first word not already in PostgreSQL.

## Correctness Properties (Test Invariants)
- **Property 1 (Spoiler-Free Guarantee):** For all word pairs and arbitrary model outputs, `generateContextSentence()` strips Markdown `**` and replaces target answer root words with `_____`.
- **Property 2 (Offline On-Device Totality):** When `LanguageModel.availability()` returns `"available"` and `forceCloud` is false, `runHybridPrompt()` completes with `source === "on-device"` and zero network requests even when the browser is offline.
- **Property 3 (Cloud Override & Deduplication):** When `forceCloud` is true, inference bypasses local Nano (`source === "cloud"`), and `POST /api/words/pick-new` rejects duplicate `form` entries with HTTP 409.