# FEATURES — CAMPUSBRIDGE (build all of these)

## STAR 1: Explainable Eligibility Check
- Per-opportunity checklist: `Met` / `Unmet` / `Unverified`, computed live by a rule engine from the student profile and documents.
- Match score + a plain-language reason per requirement.
- Requirement breakdown by category: `Academic`, `Documents`, `Experience`, `Administrative`.
- Quick eligibility chip on every card (`"5 of 7 requirements met"`).
- `"Why unverified?"` explanation + button that opens the exact profile field to fill; after filling, the requirement flips to `Met`/`Unmet` with animation (re-check is automatic).
- `"Unclear requirement"` flag when the organizer's wording is ambiguous (ties to the 90.3% statistic).
- Compare 2 to 3 opportunities side by side (match, readiness, days left).

## STAR 2: Document Readiness
- Documents library by category with status: `Missing` / `Draft` / `Ready` / `Needs update` (expired).
- Auto `"required documents"` list per opportunity, mapped to the library.
- Readiness score per application (`"Documents 4/6 ready"`) and a circular progress ring.
- Expiry warning (e.g., language certificate validity).
- Reuse: one document attached to many applications.
- Document tips/template drawer (e.g., motivation letter outline).
- Readiness Analyzer: lists gaps and generates an actionable checklist with checkable items, each with an estimated effort and a due date derived from the deadline.

## STAR 3: Relevant Reminders and Notifications
- Notification center with filters (`All`, `Deadlines`, `Documents`, `New matches`, `Source updates`).
- Tiered smart reminders (`D-7`, `D-3`, `D-1`) that mention what is still incomplete (`"Deadline in 3 days, recommendation letter still missing"`).
- Notification preferences (types, frequency, quiet hours, daily/weekly digest toggle).
- New relevant opportunity alerts, and `"listing updated or verified"` alerts.
- Demo clock control (see Demo Controls) so the presenter can fast-forward days and watch reminders appear.

## Core Flow Features
- **Onboarding + Student Profile** with completeness progress. Upload is simulated (pick a file name, mark as uploaded).
- **Opportunity Discovery:** list/grid, search, filters (category, deadline, location, field, match level), sorting, bookmark.
- **Opportunity Detail (the hero screen):** shows source link, last updated date, verification badge (`Verified` / `Unverified`), eligibility checklist, required documents, readiness score, deadline countdown, and an `"Add to my applications"` button.
- **Application Tracker:** Kanban board (`Saved`, `Preparing`, `Submitted`, `Result`) with drag and drop, progress % per card.
- **Deadline-aware Roadmap:** timeline + month calendar of all deadlines and checklist due dates, prioritized by nearest deadline and remaining workload.
- **Dashboard Home:** nearest deadlines, top recommendations, application progress, latest notifications, profile completeness.
- **Source Transparency:** original source link, timestamp and verification badge on every listing.
- **Empty states and error states** (new user with no applications, no search results, incomplete profile) that look designed.

## Planned Features (clearly badged "PLANNED" with a distinct style, to satisfy Progress Honesty)
- **AI Application Assistant:** a chat screen using scripted, source-grounded canned answers about the dummy listings (show the cited source under each answer). Badge: `"Planned: prototype mock"`.
- **Admin/Curation Panel:** simple table to add/edit listings and set verification status. Badge: `"Planned: prototype mock"`.

## Progress Page
- Add a **"Progress"** page (or modal) that honestly lists what is implemented in the prototype vs planned, with a simple status table. Use it in the video for the Next Steps part.
