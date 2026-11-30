# Technology Stack & Engineering Rules

- **Frontend (`tandem-app/client`):** React 19, TanStack Start, TanStack Router, Tailwind CSS v4, React Three Fiber, Socket.IO Client, Firebase JS SDK (`firebase/ai` + `firebase/app-check`).
- **Backend (`tandem-app/server`):** Node.js, Express, PostgreSQL, Socket.IO, Passport.js (GitHub OAuth), Edge TTS.
- **Testing:** Vitest unit tests (`src/test/*.test.{ts,tsx}`) and Playwright E2E tests (`e2e/hybrid-ai.spec.ts`).

## Critical Constraints
1. Never commit `.env` files, API keys, or OAuth secrets.
2. Keep `.kiro/` tracked in Git (never add `.kiro` to `.gitignore`).
3. Gameplay AI hints (`✨ AI Hint` and `✨ Turn into AI Memory Trick`) must use `InferenceMode.PREFER_ON_DEVICE` with a cached Chrome `LanguageModel` session, work 100% offline, strip Markdown asterisks, and redact target English answers.
4. Community Word Pool auto-fill (`☁️ Auto-Fill & Verify with AI`) must use `InferenceMode.ONLY_IN_CLOUD` and deduplicate candidates via `POST /api/words/pick-new`.
5. Preserve audio hook behavior documented in `LESSONS.md` (avoid overlapping swoosh triggers).