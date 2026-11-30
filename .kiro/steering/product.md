# Tandem Hybrid-AI — Product Overview

Tandem is a timed multiplayer Chinese–Japanese false-friends word game. Players test their intuition across shared Hanzi/Kanji pairs categorized as true friends, false friends, and half friends, backed by a similarity meter, personal trap-word history, community word pool, and split-direction leaderboards.

## Hybrid AI & Kiroween Focus
Combine real-time multiplayer rooms (Socket.IO + PostgreSQL), 3D table rendering (React Three Fiber), and Firebase AI Logic (`firebase/ai` + `firebase/app-check`) pairing on-device Chrome Gemini Nano (`InferenceMode.PREFER_ON_DEVICE`) for offline gameplay hints and memory hooks with Cloud Gemini (`InferenceMode.ONLY_IN_CLOUD`) for bilingual Word Pool verification and deduplication.