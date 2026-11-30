# Requirements Document: Hybrid AI Routing & Fallback Engine

## Introduction
Tandem pairs on-device Chrome Gemini Nano inference (`InferenceMode.PREFER_ON_DEVICE`) with cloud Gemini inference (`InferenceMode.ONLY_IN_CLOUD`) via Firebase AI Logic so players receive instant, spoiler-free Chinese–Japanese false-friend hints offline while community word verification runs in the cloud.

## Requirements

### Requirement 1: On-Device Gameplay Inference with Cloud Fallback
1. WHEN a player clicks `✨ AI Hint` during a timed round or `✨ Turn into AI Memory Trick` on the reveal card, THE Hybrid_AI_Router SHALL execute on-device via Chrome's `LanguageModel` API when available and `forceCloud` is false.
2. IF Chrome's on-device model is unavailable or `forceCloud` is true, THEN THE Hybrid_AI_Router SHALL fall back seamlessly to Firebase AI Logic cloud inference (`firebase/ai`).
3. WHEN an AI response resolves, THE UI SHALL display the exact execution source (`⚡ On-Device (Nano)` or `☁️ Cloud (Gemini)`) and latency in milliseconds.

### Requirement 2: Direction-Aware, Spoiler-Free Semantic Hint Generation
1. WHEN generating a context sentence for a Chinese–Japanese word pair, THE Hybrid_AI_Router SHALL ground the prompt in the active round direction (`zh2ja` vs. `ja2zh`) and contrast the target meaning against the opposite language's trap meaning.
2. THE Hybrid_AI_Router SHALL strip Markdown asterisks and redact any root-word leaks of the target English answer with `_____`.

### Requirement 3: Cloud Linguistics Referee & Batch Deduplication
1. WHEN a player clicks `☁️ Auto-Fill & Verify with AI` on `/words/new`, THE client SHALL route the request via `InferenceMode.ONLY_IN_CLOUD`, enforce English-only definitions, sanitize romaji readings, and verify uniqueness against PostgreSQL via `POST /api/words/pick-new`.