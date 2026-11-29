# AGENTS.md — Workspace Rules for CAMPUSBRIDGE

Before every task, re-read `/docs/*.md`.
Never invent features outside `FEATURES.md`.
After finishing each phase, tick it in `/docs/TASKS.md` and note anything left unfinished.
Keep all data in `/src/data` and all app logic using that data, so the demo is deterministic.
Fixed "today" for the whole demo is `29 November 2026` — always read the mockable clock from the store, never real `new Date()`.
