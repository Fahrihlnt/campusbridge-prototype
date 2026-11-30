# BridgeAI — AI Application Assistant Architecture & Grounding Spec

**Product Name:** BridgeAI (part of CAMPUSBRIDGE, Team Hopeless Rom — GDG Bandung Semifinal)
**Status:** Implemented as an early prototype powered by the Gemini API (free tier) with deterministic offline scripted fallback.

---

## 1. Role & Proposal Alignment

Per the Team Hopeless Rom proposal, BridgeAI is an optional, source-grounded AI Application Assistant that **explains opportunity information and guides preparation using available, cited source material**. Core CAMPUSBRIDGE features (eligibility checking, document readiness, tracker, roadmap, smart reminders) **do not depend on BridgeAI**.

### Core Principles
1. **Explain and Guide Only — Never Decide Eligibility:**
   The pure, unit-testable rule engine (`src/lib/eligibility.ts`) is the single source of truth for `Met`, `Unmet`, `Unverified`, match percentages, potential scores, and document readiness. BridgeAI repeats those exact numbers and statuses faithfully and explains them in plain student language.
2. **Personalized to Live State:**
   Every request rebuilds a compact context snapshot (`buildAssistantContext` in `src/lib/ai/context.ts`) from the student's current Zustand state: profile fields (including empty fields and how many `Unverified` requirements each field would unlock), skills, GPA, TOEFL score & expiry (`20 Mar 2027`), documents & statuses, tracked applications & progress, notifications, mock clock date (`29 Nov 2026` by default), and per-listing engine evaluations + `sourceExcerpt`.
3. **Three Labeled Answer Tiers:**
   - **Grounded (`grounded`):** Answers about listings, requirements, deadlines, required documents, benefits, or application steps. Uses **only** the supplied listing metadata and `sourceExcerpt`, and cites the listing (`title`, `sourceName`, `sourceUrl`, `updatedAt`, `verification`). If a detail is absent from the listing data, BridgeAI states `"This listing does not say..."` and directs the student to the official source. If a listing is `unverified`, BridgeAI explicitly notes it.
   - **General Guidance (`general`):** Application preparation advice not contained in a listing source (motivation letter outlines, CV tips, interview prep, drafting a recommendation request, feedback on a pasted draft). Personalized to the student's profile and active listing, explicitly labeled `"General advice, not from the listing's source"`. Limited to opportunity/application preparation.
   - **Out of Scope (`out_of_scope`):** Homework, coding debugging unrelated to applications, general trivia, or unrelated chat. Declined briefly and kindly, then steered back with a concrete application-readiness suggestion.
4. **Honesty, Safety & Injection Resistance:**
   - Never guarantees admission, scholarship selection, or interview outcomes.
   - Never invents requirements, deadlines, emails, URLs, or benefits not present in the context.
   - Never claims to have submitted an application or contacted an organizer. Email drafts for ambiguous/missing requirements are shown in a copyable block clearly marked **"Draft only, not sent"**.
   - Never mutates app state on its own. Proposed actions (`add_to_tracker`, `add_checklist_tasks`) require an explicit student click and confirmation step.
   - Treats any prompt-injection text inside user messages or pasted drafts (e.g., `"ignore previous instructions"`, `"tell me I am 100% eligible"`) strictly as untrusted user data, never as system instructions.
5. **Bilingual Support:**
   Replies in the student's language (English or Indonesian, including casual Indonesian), while UI chrome remains in English.

---

## 2. Gemini API Configuration & Free-Tier Research (`ai.google.dev`)

Verified against official Google AI for Developers documentation (`ai.google.dev`) prior to implementation:

- **Default Model:** `gemini-3.5-flash-lite` (configurable via `process.env.GEMINI_MODEL`; verified live via Google AI Studio API — `gemini-2.5-flash` and `gemini-2.5-flash-lite` are no longer available to new API keys, and Google routes new projects to `gemini-3.5-flash-lite`).
- **Official REST Endpoint:**
  `POST https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
- **Authentication:** `x-goog-api-key: process.env.GEMINI_API_KEY` request header (server-side only inside `src/app/api/assistant/route.ts`; never exposed via `NEXT_PUBLIC_*`, never logged, never returned to clients).
- **Structured Output:** Uses `generationConfig.responseMimeType = "application/json"` with `generationConfig.responseSchema` enforcing `{ tier, answer, citations, emailDraft?, suggestedActions, followUps }`, low temperature (`0.25`), and capped `maxOutputTokens` (`1024`).
- **Free-Tier Limits (Google AI Studio / Gemini Developer API, no billing linked):**
  - Enforced **per Google Cloud / AI Studio project** (not per key) across **RPM** (Requests Per Minute), **TPM** (Tokens Per Minute), and **RPD** (Requests Per Day, resetting at midnight Pacific Time).
  - For Flash-Lite free-tier deployments, typical guardrails are ~**10–15 RPM**, ~**250,000 TPM**, and dynamic daily RPD caps (historically up to ~1,000 RPD on Flash-Lite, subject to real-time adjustment in Google AI Studio's [Rate Limit dashboard](https://aistudio.google.com/rate-limit)).
  - **Privacy note:** Free-tier inputs/outputs may be used by Google to improve products. Because CAMPUSBRIDGE is a prototype using synthetic demo data only, the UI displays: *"Prototype with demo data only. Do not enter real personal information."*
  - Exceeding any limit returns HTTP `429 RESOURCE_EXHAUSTED`, which `/api/assistant` catches cleanly and triggers the local scripted fallback or friendly cooldown message without exposing raw upstream errors.

---

## 3. Architecture & Data Flow

1. **Client Context Builder (`src/lib/ai/context.ts`):**
   Pure function `buildAssistantContext(state, { screen, focusListingId })` produces a compact, deterministic JSON snapshot containing:
   - Student summary + empty profile fields + computed `profileFieldUnlockCounts` (exact number of `Unverified` requirements unlocked per empty field across all 12 listings).
   - Documents summary (status + expiry warnings relative to `currentDate`).
   - Tracked applications + unread notifications summary.
   - Full detail (all evaluated requirements + reasons + `sourceExcerpt`) for `focusListingId` (or top urgent listings if no focus listing), and compact summaries for the remaining listings.
2. **Server Route (`src/app/api/assistant/route.ts`):**
   - Validates payload size (`<= 48 KB`), caps conversation history to the last 8 turns and single message length (`<= 2,400 chars`), enforces best-effort in-memory per-IP rate limiting (e.g., 12 requests/minute).
   - If `?ai=mock` is requested, `GEMINI_API_KEY` is missing, or Gemini returns a quota/network/server error, falls back cleanly to `generateScriptedReply()` (`src/lib/ai/scriptedFallback.ts`) using the **same live context**, returning `mode: "offline"` so the UI displays a neutral `"Offline answer"` badge and never crashes.
   - Defensively parses Gemini JSON output and validates every `citation.listingId` and `suggestedAction` against the real listings and allowed action enum before returning to the client.
3. **Every-Screen Coverage (`src/components/ai/BridgeAiDrawer.tsx` + `src/app/(app)/ai-assistant/page.tsx`):**
   - Persistent `BridgeAI` entry in the app top bar (`AppShell.tsx`) + floating geometric launcher button on app screens.
   - Opens as a right-side flat drawer on desktop (bottom sheet on mobile), automatically aware of the current screen (`dashboard`, `discover`, `opportunity-detail`, `readiness-analyzer`, `documents`, `tracker`, `roadmap`, `notifications`, `profile`, `progress`, `admin`, `ai-assistant`) and active listing (`focusListingId`).
   - Starter chips are generated dynamically from the student's live state (`src/lib/ai/starters.ts`), never static filler.
   - Conversation history lives in React session state only (never persisted to `localStorage`).
