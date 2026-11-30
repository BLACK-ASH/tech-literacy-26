# CODEQUEST Main Event + Event Details as Source of Truth — Design

## Intent and why

`EVENTS_DETAILS.md` was updated by the user into a seven-event, player-facing brief. The landing page still has six main event sections, the events index still lists six, and CODEQUEST has no detail page or registration path. Players cannot register for CODEQUEST, and the existing detail pages still reflect the older six-event copy. This change makes the site match the updated document: CODEQUEST becomes a full main event, and the event copy on every detail page comes from that document.

The separate, no-registration fun section already shipped on the branch this work continues from. It stays generic and remains after CODEQUEST; CODEQUEST is not the fun activity.

## Goals

- Add CODEQUEST as the seventh published event with the slug `codequest`, name `CODEQUEST — Tech Treasure Relay`, team participation, and offline computer-lab format.
- Render a CODEQUEST homepage section between `lackathon` and the fun section, and a CODEQUEST card in the events index.
- Give CODEQUEST the same registered-user path as Lackathon: detail page, registration/open state, login prompt, public roster, and team-management link.
- Update all seven event detail pages' long-form copy from `EVENTS_DETAILS.md` as the player-facing source of truth.
- Update every existing six-event test expectation to seven events.
- Keep the no-registration fun section registration-free and generic.

## Non-goals

- No new schema, migration, framework, package manager, stylesheet, or third-party dependency.
- No schedule slot, reporting time, or invented duration for CODEQUEST. The data model needs a numeric `durationMinutes`, so store `30` but display only `Expected 30 min`; do not present it as a clock time.
- No new registration API or auth flow; reuse the existing generic team-aware registration.
- Do not commit or discard the user's modified `EVENTS_DETAILS.md`; it is an input, not output of this change.

## Anti-goals

- Do not describe CODEQUEST as the no-registration fun activity.
- Do not invent venues, scoring formulas, team-size limits, reporting times, or turn lengths that the source document marks as TBA.
- Do not replace the site's existing event-world/detail visual language with standalone styling.

## Constraints

- `Event.durationMinutes` is a required number; CODEQUEST seed value is `30`.
- Homepage event sections are gated by published events in the database and rendered in `app/page.tsx`.
- Team-management UI is enabled by `participationType` containing `team` (case-insensitive).
- Detail-page long-form copy lives in `lib/event-details-content.ts`; each detail shell supplies its own art, accent, registration, roster, and announcements.
- OpenSpec change required before implementation; every task names owner, dependencies, affected files, and verification criteria.
- Environment gate already passed in this worktree: `scripts/agentic-doctor.sh` → `READY`, exit `0`, usable model yes (31 available).

## Approaches considered

1. **Full DB-backed seventh event (chosen).** Add CODEQUEST to the seed, design registry, art, homepage, events index, detail route, and long-form copy. Matches how the other six events get registration and detail pages. Costs more files, but it is the only option that gives players a real registration path.

2. **Static CODEQUEST homepage section only (rejected).** Cheaper, but it cannot register players and would bypass the existing detail-page flow the user explicitly asked for.

3. **Fold CODEQUEST into the fun section (rejected).** The user corrected that CODEQUEST and the fun activity are different; CODEQUEST is a main event with registration, while the fun section stays no-registration.

## Decisions and how it gets built

- **Slug and identity:** `codequest`; display name `CODEQUEST — Tech Treasure Relay`; category `Team Investigation, Logic and Puzzle Solving`; mode `Indoor treasure hunt — computer lab`; participation `Teams`; `published: true`.
- **Seed copy:** description, rules, and instructions are short paraphrases grounded strictly in section 7 of `EVENTS_DETAILS.md`. No TBA value is turned into a fact.
- **Display duration:** store `durationMinutes: 30` only to satisfy the model; show `Expected 30 min` as a static label in the CODEQUEST homepage and detail facts. Do not use `formatDuration` for CODEQUEST and do not show a schedule time.
- **Art and theme:** add a small `codequest-art.tsx` in the existing `components/public/event-art/` pattern — clue cards, relay handoff, computer-lab framing — and one accent in `lib/event-design.ts` with `art: "codequest"` and an existing detail style. No new CSS file.
- **Homepage order:** `lackathon` → `codequest` → `FunEventsSection` → `HomeSchedule`.
- **Detail page:** add `CodequestDetail` modeled on `LackathonDetail`, registered in the `app/events/[slug]/page.tsx` switch, using `EventRegistration`, login prompt if unauthenticated, `EventRoster`, announcements, back link, and a team link because participation includes `team`.
- **Source of truth refresh:** rewrite `lib/event-details-content.ts` sections for all seven slugs from `EVENTS_DETAILS.md`, preserving only documented rules and preparation. Keep the existing section renderer and privacy rules (roster shows names only).
- **Tests:** update all six-event enumerations and add CODEQUEST-specific assertions: seed data, design registry, art render, homepage section order, detail route switch, detail content, back link, motion, and e2e homepage/order/registration coverage. The fun-events tests must continue to assert no CODEQUEST text in the fun section.

## Likely affected files

- Seed/design/copy: `lib/event-seed-data.ts`, `lib/event-design.ts`, `lib/event-details-content.ts`, `lib/home-content.ts` only if a shared duration label is needed.
- Components: new `components/public/home-sections/codequest-section.tsx`, new `components/public/event-art/codequest-art.tsx`, new `components/event-details/codequest-detail.tsx`, `components/public/events-index.tsx`, and existing detail shells only where copy is adjusted.
- Wiring: `app/page.tsx`, `app/events/[slug]/page.tsx`, `prisma/seed.ts` only if the seed loop needs no change (likely none).
- Tests: all enumerations named in recon plus `tests/home-fun-events.test.ts` for the placement assertion.
- OpenSpec: new change under `openspec/changes/`.

## Ownership boundaries

- One agent/owner handles all changes in this worktree. Shared files (`lib/event-design.ts`, `lib/event-details-content.ts`, `app/page.tsx`, `app/events/[slug]/page.tsx`) are edited once, in dependency order, to avoid conflicting task ownership.
- `EVENTS_DETAILS.md` stays owned by the user.

## What is left to the builder

- Exact per-event copy sections from `EVENTS_DETAILS.md`, grounded in the document and checked in tests.
- Exact accent value and art markup details, chosen to match the existing theme without a new stylesheet.
- Ordering of test updates so each change has a RED→GREEN cycle.

## Approval

The user approved this design in conversation on 2026-11-30, including the `Expected 30 min` label and the separation between CODEQUEST and the fun activity.
