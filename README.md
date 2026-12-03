# Tandem — Hybrid AI Chinese × Japanese Word Game

Designed and developed by: **Parth Patel**, **Tasneem Shabana**, and **George Liu**

🔗 **Live Deployed App:** https://tandem-hybrid-ai.onrender.com
📦 **GitHub Repository:** https://github.com/tsh594/Kiroween_2026

> **Note:** Hosted on Render's free tier, which sleeps after inactivity. If the server wakes up slowly on your first visit, wait 30–60 seconds and refresh.

---

## About

Tandem is a real-time multiplayer party game built around Chinese–Japanese false friends and vocabulary expansion across 10 timed rounds.

---

## Hybrid AI Architecture

Tandem combines on-device inference (**Gemini Nano** via Firebase AI Logic) with cloud verification (**Gemini Flash**):

- **On-Device Gameplay Hints:** Generates offline context hints and post-reveal memory tricks locally.
- **Cloud Linguistics Referee:** Validates new vocabulary, pinyin, romaji, and relationship tags via cloud verification.
- **Live Inference Switcher:** Allows players to toggle between hybrid and cloud-only modes in settings.

---

## Built With Kiro (Kiroween 2026)

**Category:** Frankenstein: on-device Gemini Nano + cloud Gemini + real-time Socket.IO rooms + PostgreSQL + a React Three Fiber 3D table.

The Kiro workspace is in [`.kiro/`](.kiro/): specs, steering docs and hooks. See [KIRO_USAGE.md](KIRO_USAGE.md) for how Kiro was used.

**Project history:** the Tandem application (`tandem-app/`) was created in November 2026, during the Submission Period. Earlier commits in this repository (Oct 2026 and before) are CodePath course planning material only: `planning/` (user stories, wireframes, ERD), `milestones/` (course milestone write-ups) and `assets/` (feature GIFs). They contain no application code used by the submission. Third-party frameworks and libraries are listed in the Tech Stack section. Licensed under MIT; see [LICENSE](LICENSE).

---

## Judge Testing Guide

1. **Chrome On-Device AI Setup:** Enable Chrome's on-device AI flags or experimental settings.
2. **Testing Hybrid & Offline Inference:** Create a room, request hints during gameplay, and test offline functionality in DevTools.
3. **Hybrid vs. Cloud-Only Mode:** Switch inference modes in **⚙️ Settings** to compare response speeds.
4. **Cloud Linguistics Referee:** Sign in and test the word pool auto-fill feature.

---

## Local Setup & Running Instructions

### Prerequisites
- **Node.js 20.19+ (or 22.12+)**
- **PostgreSQL** (`DATABASE_URL`) is strongly recommended. Without it, live rooms and chat work, but the word pool, voting, sign-in and leaderboard are mostly disabled.

### One-Command Zero-Config Start (Windows, macOS & Linux)

This installs both packages, creates default `.env` files and starts the server and client. Without GitHub OAuth keys, sign-in is a shared demo account. Without `DATABASE_URL`, word-pool features are limited (see above):

```bash
git clone https://github.com/tsh594/Kiroween_2026
cd Kiroween_2026
npm start
```
*(Or on Windows PowerShell, run `.\start-local.ps1`.)*

- **Open Game:** `http://localhost:3000`
- **Backend API:** `http://localhost:3001`

### Environment Variables

Create two `.env` files (or run `.\start-local.ps1` on Windows to generate defaults automatically):

1. **Backend (`tandem-app/server/.env`):**
   ```env
   PORT=3001
   CLIENT_ORIGIN=http://localhost:3000
   SERVER_URL=http://localhost:3001
   # Optional: omit GitHub keys for demo sign-in. Set DATABASE_URL for the word pool and leaderboard.
   DATABASE_URL=
   GITHUB_CLIENT_ID=
   GITHUB_CLIENT_SECRET=
   SESSION_SECRET=local-dev-secret
   ADMIN_KEY=admin123
   ```

2. **Frontend (`tandem-app/client/.env`):**
   ```env
   VITE_API_URL=http://localhost:3001
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   VITE_RECAPTCHA_SITE_KEY=your_recaptcha_site_key
   ```
   *(Note: If testing on-device Gemini Nano in Chrome, `✨ AI Hint` and `✨ Turn into AI Memory Trick` run locally even without Firebase cloud keys.)*

---

## Automated Tests

Run test suites from the repository root:

```bash
# Run Vitest unit tests
npm test

# Run Playwright E2E tests
npm run test:e2e
```

---

## Tech Stack

- **Frontend:** React 19, TanStack Router, Tailwind CSS v4, Socket.IO Client, Firebase JS SDK
- **Backend:** Node.js, Express, Socket.IO, PostgreSQL, Passport.js, Edge TTS
- **Testing & Deployment:** Vitest, Playwright, Render