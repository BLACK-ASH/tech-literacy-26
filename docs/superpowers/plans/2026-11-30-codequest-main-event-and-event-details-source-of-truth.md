# CODEQUEST Main Event + Event Details Source of Truth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make CODEQUEST a registered seventh main event and refresh all seven event detail pages from the updated `EVENTS_DETAILS.md`.

**Architecture:** Add `codequest` to the existing seed/design registries, then reuse the established event-world, art, detail-shell and registration patterns. A small `formatEventDuration` helper keeps the stored numeric duration while displaying `Expected 30 min` where timing is unannounced. Long-form detail copy is rewritten in the existing `lib/event-details-content.ts` record from the user's document; no schema, dependency or stylesheet changes.

**Tech Stack:** Next.js 16.4.6, React 19.3, TypeScript, Tailwind 4, GSAP via existing motion hooks, Prisma, Node test runner via `tsx`.

**Spec:** `docs/superpowers/specs/2026-11-30-codequest-main-event-and-event-details-source-of-truth-design.md`

## Global Constraints

- Branch `codequest-main-event` continues from `a084e04` so the no-registration fun section is included.
- Slug `codequest`; name `CODEQUEST — Tech Treasure Relay`; category `Team Investigation, Logic and Puzzle Solving`; mode `Indoor treasure hunt — computer lab`; participation `Teams`; `published: true`.
- Store `durationMinutes: 30`; display only `Expected 30 min` for CODEQUEST. Never present it as a clock time or schedule slot.
- Homepage order: six existing events → CODEQUEST → `FunEventsSection` → `HomeSchedule`.
- The fun section stays generic and registration-free; no CODEQUEST text in it.
- All detail-page facts come from `EVENTS_DETAILS.md`. TBA values are not facts: total duration, turn length and team-size limits for CODEQUEST; exact reporting times and venues outside CODEQUEST; suggested judging criteria are not fixed formulas.
- Reuse existing CSS, art, registration and roster patterns; add no dependency, schema migration or new stylesheet.
- `EVENTS_DETAILS.md` is the user's unstaged input: do not commit it, stage it, or discard it.
- Environment gate passed: `scripts/agentic-doctor.sh` → `READY`, exit `0`, usable model yes (31 available).

## Review Focus

- **CODEQUEST registration:** players must reach a detail page with real registration and team link; pinned by Task 4 route/shell test.
- **Wrong duration claim:** stored `30` must never render as a fixed 30-minute clock time; pinned by Task 2 label test and Task 3 public-render test.
- **TBA promoted to fact:** CODEQUEST total duration, turn length and team-size limits must not be stated as fixed; pinned by Task 5 content test.
- **Fun section contamination:** the no-registration section must stay generic and after CODEQUEST; pinned by Task 3 source-order test and existing `tests/home-fun-events.test.ts`.
- **Six-event leftovers:** index count, test enumerations and e2e order must include seven events; pinned by Task 3 index-count test and Task 6 e2e validation.

---

### Task 1: OpenSpec change

**Files:**
- Create: `openspec/changes/codequest-main-event/proposal.md`
- Create: `openspec/changes/codequest-main-event/design.md`
- Create: `openspec/changes/codequest-main-event/tasks.md`
- Create: `openspec/changes/codequest-main-event/specs/public-website/spec.md`

**Interfaces:**
- Consumes: approved design at `docs/superpowers/specs/2026-11-30-codequest-main-event-and-event-details-source-of-truth-design.md`.
- Produces: change id `codequest-main-event`.

- [ ] **Step 1: Write the four OpenSpec artifacts**

`proposal.md`: Why (seven-event source document, missing CODEQUEST registration), What Changes (seventh seed event, homepage/index/detail, detail-copy refresh, seven-event tests), acceptance criteria (all Global Constraints), Capabilities (New `public-website` delta, matching repo convention), Impact (files named in this plan), non-goals from the design.

`specs/public-website/spec.md`: ADDED requirements that the homepage SHALL show `event-codequest` before `fun-events` when published; `/events/codequest` SHALL offer the same registration, login prompt, roster, announcements and team link as Lackathon; the site SHALL NOT present CODEQUEST TBA values as facts; all event detail copy SHALL be grounded in `EVENTS_DETAILS.md`. Include scenarios for a registered team player, an unauthenticated visitor, an empty published catalogue, and each TBA value.

`design.md`: restate the chosen approach, rejected alternatives, dependencies and ownership boundaries.

`tasks.md`: Tasks 2–6 of this plan; every line names owner `opencode/big-pickle`, dependencies, affected files, verification criteria and evidence requirement.

- [ ] **Step 2: Validate and commit**

Run: `openspec validate codequest-main-event`
Expected: `Change 'codequest-main-event' is valid`.
Run: `git add openspec/changes/codequest-main-event docs/superpowers/specs/2026-11-30-codequest-main-event-and-event-details-source-of-truth-design.md docs/superpowers/plans/2026-11-30-codequest-main-event-and-event-details-source-of-truth.md && git commit -m "docs: specify codequest main event"`
Expected: one commit with planning artifacts only.

### Task 2: Seed, design registry and duration label

**Files:**
- Modify: `tests/event-seed.test.ts`
- Modify: `tests/event-design.test.ts`
- Create: `tests/codequest-data.test.ts`
- Modify: `lib/event-seed-data.ts`
- Modify: `lib/event-design.ts`
- Modify: `lib/home-content.ts`

**Interfaces:**
- Consumes: `ConfirmedEventSeed` type in `lib/event-seed-data.ts`, `HomeEvent` type in `lib/home-content.ts`.
- Produces: `CODEQUEST_DURATION_LABEL = "Expected 30 min"` and `formatEventDuration(event: Pick<HomeEvent, "slug" | "durationMinutes">): string`; `getEventDesign("codequest")` returns a design with `detail: "relay"`.

- [ ] **Step 1: Write failing tests**

In `tests/event-seed.test.ts` change expected length to `7`, append `"codequest"` to slug/name/duration/mode/participation arrays with exact values: slug `codequest`, name `CODEQUEST — Tech Treasure Relay`, duration `30`, mode `Indoor treasure hunt — computer lab`, participation `Teams`.

In `tests/event-design.test.ts` change the title to seven identities, append `codequest`, number `07`, tagline `Follow the clues. Crack the code. Pass the relay.`, and change the three uniqueness counts to `7`.

Create `tests/codequest-data.test.ts`: assert `CODEQUEST_DURATION_LABEL === "Expected 30 min"`; `formatEventDuration({ slug: "codequest", durationMinutes: 30 }) === "Expected 30 min"`; `formatEventDuration({ slug: "code-rush", durationMinutes: 30 }) === "30 minutes"`.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx tsx --test tests/event-seed.test.ts tests/event-design.test.ts tests/codequest-data.test.ts`
Expected: FAIL on seven-event assertions and missing `formatEventDuration` export.

- [ ] **Step 3: Implement the data changes**

Append a seventh `CONFIRMED_EVENTS` entry with exact values from Global Constraints and these grounded strings:
- `description`: `A team-based indoor treasure hunt in the computer lab where players find clues, decode puzzles and pass the relay to teammates.`
- `rules`: `Teams investigate in turns; one member is active at a time. Total duration, turn length and team-size limits will be announced.`
- `instructions`: `Work with your team to find and connect clues, solve puzzles and hand the investigation to the next player when your turn ends.`
- `prepDescription`: `Duration and turn length to be announced`.

Append a seventh `EVENT_DESIGNS` entry with exact Global Constraints values, accent `#C6A7FF`, accentSoft `rgb(198 167 255 / 14%)`, art `codequest`, detail `relay`; extend the `detail` union in `lib/event-design.ts` with `"relay"`.

Add `CODEQUEST_DURATION_LABEL` and `formatEventDuration` to `lib/home-content.ts`: return the label only when `slug === "codequest"`, otherwise delegate to `formatDuration(minutes)`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx tsx --test tests/event-seed.test.ts tests/event-design.test.ts tests/codequest-data.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add tests/event-seed.test.ts tests/event-design.test.ts tests/codequest-data.test.ts lib/event-seed-data.ts lib/event-design.ts lib/home-content.ts && git commit -m "feat: add codequest event data and identity"`
Expected: one commit with data, design registry and tests.

### Task 3: Public CODEQUEST art, section, index and homepage

**Files:**
- Modify: `tests/event-art.test.ts`
- Modify: `tests/home-sections.test.ts`
- Create: `tests/codequest-public.test.ts`
- Create: `components/public/event-art/codequest-art.tsx`
- Create: `components/public/home-sections/codequest-section.tsx`
- Modify: `components/public/events-index.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `getEventDesign("codequest")`, `formatEventDuration`, `HomeEvent` from Tasks 1–2.
- Produces: `CodequestArt({ variant }: { variant?: "home" | "detail" })`, `CodequestSection({ event }: { event: HomeEvent })`; homepage marker `event-codequest`.

- [ ] **Step 1: Write failing tests**

In `tests/event-art.test.ts` import `CodequestArt`, append `["codequest", CodequestArt]` to the `arts` list, and change uniqueness count to `7`.

In `tests/home-sections.test.ts` import `CodequestSection`, append `{ design: EVENT_DESIGNS[6], Component: CodequestSection }`, change the title to seven sections, replace `durationText(event.durationMinutes)` with the expected string `event.slug === "codequest" ? "Expected 30 min" : durationText(event.durationMinutes)`, and change `seen.size` to `7`.

Create `tests/codequest-public.test.ts`: read `app/page.tsx` and `components/public/events-index.tsx`; assert `<CodequestSection` index is greater than `<LackathonSection` and less than `<FunEventsSection`; assert the index source contains `SEVEN CHALLENGES / ONE DAY`, `01 — 07`, and `codequest: CodequestArt`.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx tsx --test tests/event-art.test.ts tests/home-sections.test.ts tests/codequest-public.test.ts`
Expected: FAIL on missing imports/component and index count.

- [ ] **Step 3: Implement art, section and wiring**

Create `codequest-art.tsx` following `lackathon-art.tsx`: decorative SVG with `data-art="codequest"`, `aria-hidden="true"` on the root, clue cards/relay handoff motif, and a `variant` prop defaulting to `home`.

Create `codequest-section.tsx` as a client component modeled on `lackathon-section.tsx`: `data-section="event-codequest"`, `data-detail-index="07"`, `aria-labelledby="codequest-title"`, `event-world event-world--codequest`, `07 / PLAY` number, tagline `Follow the clues. Crack the code. Pass the relay.`, `formatEventDuration(event)` for the total fact, team/mode facts, `View Challenge` CTA to `/events/codequest`, and `<CodequestArt variant="home" />`.

Add `codequest: CodequestArt` to `EventsIndex`'s `ART` map, change `SIX CHALLENGES / ONE DAY` to `SEVEN CHALLENGES / ONE DAY`, `01 — 06` to `01 — 07`, and use `formatEventDuration(event)` in the facts row. In `app/page.tsx`, import `CodequestSection` and render `{bySlug.has("codequest") && <CodequestSection event={bySlug.get("codequest")!} />}` between `LackathonSection` and `FunEventsSection`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx tsx --test tests/event-art.test.ts tests/home-sections.test.ts tests/codequest-public.test.ts tests/home-fun-events.test.ts`
Expected: PASS, including the existing fun-section test.

- [ ] **Step 5: Commit**

Run: `git add tests/event-art.test.ts tests/home-sections.test.ts tests/codequest-public.test.ts components/public/event-art/codequest-art.tsx components/public/home-sections/codequest-section.tsx components/public/events-index.tsx app/page.tsx && git commit -m "feat: add codequest homepage and events index presentation"`
Expected: one commit with public presentation and tests.

### Task 4: CODEQUEST detail page and registration path

**Files:**
- Modify: `tests/event-details-shells.test.ts`
- Modify: `tests/event-detail-back-link.test.ts`
- Modify: `tests/event-details-motion.test.ts`
- Create: `tests/codequest-detail.test.ts`
- Create: `components/event-details/codequest-detail.tsx`
- Modify: `app/events/[slug]/page.tsx`

**Interfaces:**
- Consumes: `EventDetailData` from `lib/event-page-data.ts`, `CodequestArt` from Task 3, `eventDetailsContent` from Task 5.
- Produces: `CodequestDetail({ data }: { data: EventDetailData })`; route case `codequest`.

- [ ] **Step 1: Write failing tests**

Add `components/event-details/codequest-detail.tsx` to `SHELLS` in `tests/event-details-shells.test.ts` before the fallback path, and change `SHELLS.slice(0, 6)` to `SHELLS.slice(0, 7)`.

Add the same path to `files` in `tests/event-detail-back-link.test.ts` and `DETAIL_FILES` in `tests/event-details-motion.test.ts`.

Create `tests/codequest-detail.test.ts`: read `app/events/[slug]/page.tsx` and the new shell source; assert the switch contains `case "codequest":` and `return <CodequestDetail data={data} />;`; assert the shell contains `<EventRegistration`, `Login to register`, `<EventRoster players={registeredPlayers}`, `detail-announcements`, `href="/events"` with `Back to events`, `/dashboard/teams`, `getEventDesign("codequest")`, `<CodequestArt variant="detail" />`, and `Expected 30 min`; assert it does not contain `formatDuration(`.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx tsx --test tests/event-details-shells.test.ts tests/event-detail-back-link.test.ts tests/event-details-motion.test.ts tests/codequest-detail.test.ts`
Expected: FAIL on missing shell file and route case.

- [ ] **Step 3: Implement the detail shell and route**

Create `codequest-detail.tsx` by copying `lackathon-detail.tsx` structure and substituting CODEQUEST identity, art, `formatEventDuration(event)` in the duration fact, and `eventDetailsContent["codequest"]`. Keep registration controls, login CTA, announcements, roster, back link and team link unchanged. Do not use `formatDuration` for CODEQUEST.

Add imports/case in `app/events/[slug]/page.tsx` so `codequest` returns `<CodequestDetail data={data} />` before `default`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx tsx --test tests/event-details-shells.test.ts tests/event-detail-back-link.test.ts tests/event-details-motion.test.ts tests/codequest-detail.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add tests/event-details-shells.test.ts tests/event-detail-back-link.test.ts tests/event-details-motion.test.ts tests/codequest-detail.test.ts components/event-details/codequest-detail.tsx app/events/[slug]/page.tsx && git commit -m "feat: add codequest detail page and registration"`
Expected: one commit with the detail shell and route.

### Task 5: Rewrite all detail copy from the source document

**Files:**
- Modify: `tests/event-details-content.test.ts`
- Modify: `lib/event-details-content.ts`

**Interfaces:**
- Consumes: `EventDetailContentSection` type already exported from `lib/event-details-content.ts`; `EVENTS_DETAILS.md` facts.
- Produces: `eventDetailsContent` with exactly seven slugs including `codequest`.

- [ ] **Step 1: Write failing tests**

In `tests/event-details-content.test.ts`, add `"codequest"` to `CANONICAL_SLUGS`; add `codequest: ["station-based treasure hunt", "one active investigator", "will be announced"]`; replace the old required phrases with source-grounded phrases:
- `code-rush`: `["30-minute", "sample tests", "hidden test cases"]`
- `bug-hunt`: `["30-minute", "sample cases", "hidden cases"]`
- `keyboard-ninjas`: `["effective WPM", "Accuracy"]`
- `tech-quiz-arena`: `["multiple-choice", "one overall session timer"]`
- `ui-battle`: `["surprise design brief", "manually"]`
- `lackathon`: `["one day before", "teams of 2–4", "30-minute presentation"]`

Add a new test asserting `JSON.stringify(eventDetailsContent["codequest"])` does not match `/team of 3|3–4|\bTBA\b|fixed scoring/i` and that every `codequest` section avoids a `reporting time` followed by a concrete clock value.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx tsx --test tests/event-details-content.test.ts`
Expected: FAIL on seventh key and missing phrases.

- [ ] **Step 3: Rewrite the content module**

Replace `lib/event-details-content.ts` with seven records using only `EVENTS_DETAILS.md` facts. Keep at least four ordered sections per slug. Preserve the documented formulas and rules: Keyboard Ninjas effective WPM formula; UI Battle and Lackathon suggested criteria only; Lackathon AI-tool disclosure; CODEQUEST rotating active investigator, computer lab, and TBA duration/turn/team size. Remove implementation-only claims about Monaco/Judge0 and website session mechanics that the updated document intentionally excludes. Do not add point values, percentages after numbers, or schedule slots.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx tsx --test tests/event-details-content.test.ts`
Expected: PASS; existing no-placeholder/no-fixed-scoring test still passes.

- [ ] **Step 5: Commit**

Run: `git add tests/event-details-content.test.ts lib/event-details-content.ts && git commit -m "feat: ground all event detail copy in event details document"`
Expected: one commit with seven-event copy and tests.

### Task 6: E2E expectations and full validation

**Files:**
- Modify: `tests/e2e.mjs`
- Modify: `openspec/changes/codequest-main-event/tasks.md`

**Interfaces:**
- Consumes: all commits from Tasks 1–5.
- Produces: recorded validation evidence and a ready-for-review branch.

- [ ] **Step 1: Update e2e expectations**

In `tests/e2e.mjs`, insert `"event-codequest"` after `"event-lackathon"` and before `"fun-events"` in the expected homepage order; append `"codequest"` to both slug loops and `detailSlugs`; add `CODEQUEST — Tech Treasure Relay` to the homepage copy list.

- [ ] **Step 2: Run focused e2e contract check**

Run: `npx tsx --test tests/codequest-data.test.ts tests/codequest-public.test.ts tests/codequest-detail.test.ts tests/event-details-content.test.ts`
Expected: PASS.

- [ ] **Step 3: Run full validation**

Run: `npm test && npm run lint && npm run build && openspec validate codequest-main-event`
Expected: all exit `0`; record test count and build summary. Run `E2E_BASE_URL=<running-dev-server-url> npm run test:e2e` against a dev server with the seeded database; record the pass line. Do not print credentials.

- [ ] **Step 4: Record evidence and report**

Update `openspec/changes/codequest-main-event/tasks.md` with exact commands and observed results, commit as `docs: record codequest validation`, and report branch, worktree and evidence. Do not merge or push without explicit approval.
