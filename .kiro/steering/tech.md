# Technology Stack & Engineering Rules

- **Frontend (	andem-app/client):** React 19, TanStack Start, TanStack Router, Tailwind CSS v4, React Three Fiber, Socket.IO Client.
- **Backend (	andem-app/server):** Node.js, Express, PostgreSQL, Socket.IO, Passport.js (GitHub OAuth).
- **Testing:** Playwright E2E and unit/property-based tests.

## Critical Constraints
1. Never commit .env files, API keys, or OAuth secrets.
2. Keep .kiro/ tracked in Git (never add .kiro to .gitignore).
3. AI hint generation must enforce a strict 2500ms server timeout and fall back to local deterministic clues without breaking Socket.IO room state or leaking exact English answer strings.
4. Preserve audio hook behavior documented in LESSONS.md (avoid overlapping swoosh triggers).
