# Implementation Plan: Hybrid AI Routing & Fallback Engine

- [ ] 1. Implement spoiler-guard normalization utility for Chinese/Japanese meanings and English glosses
- [ ] 2. Implement deterministic local clue synthesizer shared across server and client
- [ ] 3. Build server HybridAiRouter with 2500ms AbortController timeout, LRU cache, and equestId deduplication
- [ ] 4. Wire Socket.IO i:hint:request / i:hint:resolved and POST /api/ai/hint endpoints
- [ ] 5. Update client game board to display Cloud AI vs Local Fallback source badge and handle offline solo fallback
- [ ] 6. Add property-based tests (ast-check) verifying Properties 1–3
