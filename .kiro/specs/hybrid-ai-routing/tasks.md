# Implementation Plan: Hybrid AI Routing & Fallback Engine

- [x] 1. Implement spoiler-guard root-word redaction, Markdown stripping, and direction-aware prompts in `tandem-app/client/src/lib/ai.ts`
- [x] 2. Implement on-device Gemini Nano session pre-warming and fallback routing (`InferenceMode.PREFER_ON_DEVICE`)
- [x] 3. Implement Cloud Linguistics Referee (`InferenceMode.ONLY_IN_CLOUD`) and single-query batch deduplication (`POST /api/words/pick-new` in `tandem-app/server/api.js`)
- [x] 4. Wire `✨ AI Hint`, `✨ Turn into AI Memory Trick`, `☁️ Auto-Fill & Verify with AI`, and Settings `⚡ Hybrid vs. ☁️ Cloud Only` toggle into UI
- [x] 5. Display live execution source (`⚡ On-Device (Nano)` vs. `☁️ Cloud (Gemini)`) and millisecond latency badges
- [x] 6. Add Playwright E2E tests (`tandem-app/client/e2e/hybrid-ai.spec.ts`) and Vitest unit tests (`tandem-app/client/src/test/ai.test.ts`) verifying routing, offline mode, and spoiler redaction