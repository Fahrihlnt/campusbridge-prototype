# DUMMY DATA SPECIFICATION — CAMPUSBRIDGE

All data is fictional. Put it in `/src/data` (`student.ts`, `opportunities.ts`, `documents.ts`, `applications.ts`, `notifications.ts`).

**Fixed "today" for the whole demo:** `29 November 2026`. Do not use the real current date anywhere; use a mockable clock in the store.

## Student Persona (fictional)
- **Name:** Raka Pratama
- **Major:** Computer Engineering
- **Semester:** 3
- **GPA:** 3.62
- **Nationality:** Indonesian citizen
- **Interests:** cybersecurity, UI/UX, web development
- **Skills:** React, Next.js, Python, Figma, Network Security Basics
- **Experience:** 1 internship (3 months), 1 competition (2nd place web competition)
- **Organizational experience:** EMPTY on purpose (so it shows as `Unverified` until the presenter fills it)
- **Language:** TOEFL ITP 540, valid until `20 March 2027`
- **Availability for internship:** EMPTY on purpose (`Unverified`)
- **Passport:** not provided

## Documents (status)
- **CV:** `Ready`
- **Transcript:** `Ready`
- **Student ID card:** `Ready`
- **TOEFL certificate:** `Ready` (expiring soon flag since valid until `20 Mar 2027`)
- **Portfolio PDF:** `Ready`
- **Motivation Letter:** `Draft`
- **Recommendation Letter:** `Missing`
- **Essay:** `Missing`
- **Passport copy:** `Missing`

## Opportunities (12 total)
All names fictional; source URLs are placeholders like `https://example.org/...`; each has `sourceName`, `sourceUrl`, `updatedAt`, `verification`: `'verified' | 'unverified'`, and a `requirements` array with `id`, `category`, `label`, rule type, threshold, and optional `ambiguous: true`:

1. **Bright Future Scholarship 2027** (`Scholarship`, Nusantara Education Foundation, deadline `2026-12-15`, `Verified`).  
   Requirements: GPA >= 3.50 (Met), semester >= 3 (Met), Indonesian citizen (Met), recommendation letter (Unmet), motivation letter (Draft, treated as Unmet until Ready), organizational experience >= 1 year (Unverified, profile field empty).
2. **TechNova Summer Internship** (`Internship`, TechNova Indonesia, deadline `2026-12-08`, `Verified`).  
   Requirements: major in CS/CE/IT (Met), skill React or Node (Met), portfolio (Met), CV (Met), TOEFL >= 500 (Met), available for 3 months (Unverified, field empty).
3. **National Cybersecurity CTF Challenge** (`Competition`, deadline `2026-12-20`, `Verified`).  
   Requirements: active student (Met), student ID (Met), cybersecurity basics skill (Met), team of 3 (Unverified, ambiguous wording: `"team of 2-4 preferred"`).
4. **ASEAN Student Exchange 2027** (`Exchange`, deadline `2027-01-10`, `Unverified` listing).  
   Requirements: GPA >= 3.40 (Met), TOEFL >= 550 (Unmet, has 540), semester >= 4 (Unmet), recommendation letter (Unmet), valid passport (Unmet), essay (Unmet).
5. **Campus Leadership Camp** (`Leadership`, deadline `2026-12-12`, `Verified`).  
   Requirements: active student (Met), essay (Unmet), organizational experience (Unverified), commitment to attend 3 days (Unverified, ambiguous).
6. **UI/UX Design Sprint Competition** (`Competition`, deadline `2026-12-04`, `Verified`).  
   Requirements: Figma skill (Met), portfolio (Met), team of 2 (Unverified), student ID (Met).
7. **7–12 (generated following the same schema):**
   - A second scholarship
   - A research internship
   - A hackathon
   - A startup incubator program
   - A volunteering/leadership program
   - A one-semester exchange  
   With varied match levels and deadlines between `2026-12-05` and `2027-02-28`.

## Applications Seed
- TechNova Summer Internship (`Preparing`, 70%)
- UI/UX Design Sprint (`Submitted`)
- Bright Future Scholarship (`Preparing`, 40%)
- National Cybersecurity CTF Challenge (`Saved`)
- Campus Leadership Camp (`Saved`)

## Notifications Seed (relative to 29 Nov 2026)
- `"UI/UX Design Sprint closes in 5 days, you submitted: good job"`
- `"Bright Future Scholarship: 16 days left, recommendation letter still missing"`
- `"New match: Research Internship (82% match)"`
- `"TOEFL certificate expires 20 Mar 2027, may block exchange applications"`
- `"ASEAN Student Exchange listing updated, requirements re-verified"`

## Eligibility Engine Rules (pure functions, unit-testable)
- Compare numeric thresholds
- Set membership (major, skills)
- Document status (`Ready` = `Met`, `Draft`/`Missing`/`Needs update` = `Unmet`)
- Mark `Unverified` when the profile field is empty or the requirement is flagged `ambiguous`
- **Match score** = `Met / total requirements`, shown as percent, with `Unverified` counted as half weight in a secondary `"potential"` score.
- Recompute instantly when the profile or documents change.

## Demo Controls
Floating panel, toggle with a keyboard shortcut and a small button:
1. **Reset demo data**
2. **Fast-forward the demo clock** `+1 day` / `+3 days` (reminders and countdowns update, new D-3 / D-1 notifications appear)
3. **Quick-fill buttons:** `"Fill organizational experience"`, `"Mark availability"`, `"Upload recommendation letter"`, so the presenter can show `Unverified`/`Unmet` flipping to `Met` live.  
Keep these controls discreet, not part of the product UI.
