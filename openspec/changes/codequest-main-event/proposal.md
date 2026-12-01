# Proposal

## Why

`EVENTS_DETAILS.md` is now a seven-event, player-facing brief, but the website still has six main events. CODEQUEST — Tech Treasure Relay has no homepage section, no events-index row, and no detail page, so players cannot register for it. The existing detail pages also carry copy from the older six-event document. Players need the site to match the source document.

## What Changes

- Add `codequest` as a published, team-based main event in the seed and design registries.
- Add CODEQUEST art, a homepage section after Lackathon and before the no-registration fun section, and an events-index row.
- Add a CODEQUEST detail page with the same registration, login prompt, roster, announcements, back link and team link as Lackathon.
- Display `Expected 30 min` for CODEQUEST while storing `durationMinutes: 30` only to satisfy the data model; never present a schedule slot.
- Rewrite all seven long-form detail content records from `EVENTS_DETAILS.md`.
- Update all six-event test enumerations, including e2e homepage order.

Acceptance criteria:

- `/events/codequest` exists and offers registration and team management like Lackathon.
- Homepage order is six events, CODEQUEST, the generic no-registration fun section, then the schedule.
- All detail-page facts come from `EVENTS_DETAILS.md`; TBA values are not presented as facts.
- The fun section remains generic and registration-free.
- No schema migration, new dependency, new stylesheet, schedule time or invented scoring formula is introduced.

## Capabilities

### New Capabilities

- `public-website`: Public event catalogue, homepage placement and player-facing event detail content. No main capability spec exists in this repository yet, so this delta is New, matching existing change convention.

### Modified Capabilities

None.

## Impact

- Data/design: `lib/event-seed-data.ts`, `lib/event-design.ts`, `lib/home-content.ts`.
- Public UI: `app/page.tsx`, `components/public/events-index.tsx`, new CODEQUEST art and homepage section.
- Detail UI: `app/events/[slug]/page.tsx`, new CODEQUEST detail shell, `lib/event-details-content.ts`.
- Tests: all existing six-event enumerations plus new CODEQUEST data/public/detail tests.
- Non-goals: no auth, email, schema, dependency, stylesheet or merge/push work. `EVENTS_DETAILS.md` is the user's unstaged input and is not committed by this change.
