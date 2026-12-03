# Cross-Package Sync Rules

These values live in both `tandem-app/client` and `tandem-app/server` and must change together:

- `TOTAL_ROUNDS` in `client/src/lib/room.ts` and `TOTAL` in `server/rooms.js` (currently 10).
- Allowed TTS voices in `server/speech-policy.js` and `client/src/lib/edge-voices.ts`.
- `server/content.js` is generated from `client/src/lib/content.ts`, `words.ts` and `src/data/wordPool.js`. Regenerate with `npm run build:server-content`; never hand-edit.
- `routeTree.gen.ts` is generated; never hand-edit.
- `tandem-app/server/` is the source of truth for the server; `client/server-reference/` is a stale copy.
