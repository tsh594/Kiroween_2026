# Tandem — Hybrid AI Chinese × Japanese Word Game

Designed and developed by: **Parth Patel**, **Tasneem Shabana**, and **George Liu**

🔗 **Live Deployed App:** https://tandem-hybrid-ai.onrender.com
📦 **GitHub Repository:** https://github.com/parth33320/hybrid-ai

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

## Judge Testing Guide

1. **Chrome On-Device AI Setup:** Enable Chrome's on-device AI flags or experimental settings.
2. **Testing Hybrid & Offline Inference:** Create a room, request hints during gameplay, and test offline functionality in DevTools.
3. **Hybrid vs. Cloud-Only Mode:** Switch inference modes in **⚙️ Settings** to compare response speeds.
4. **Cloud Linguistics Referee:** Sign in and test the word pool auto-fill feature.

---

## Local Setup & Running Instructions

### Prerequisites
- **Node.js 20.19+ (or 22.12+)**
- *(Optional)* **PostgreSQL** (`DATABASE_URL`) — falls back automatically to an in-memory database if omitted.

### One-Command Quick Start
```bash
git clone https://github.com/parth33320/hybrid-ai
cd hybrid-ai
npm run setup
npm run dev
```

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:3001`

### Environment Variables
Configure your `.env` file with required Firebase and API credentials.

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