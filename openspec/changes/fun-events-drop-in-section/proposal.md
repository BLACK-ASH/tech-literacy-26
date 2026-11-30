# Proposal

## Why

Visitors to the landing page see six registered competitions and the schedule, but nothing tells them about CODEQUEST — Tech Treasure Relay, the fun drop-in activity added to the updated `EVENTS_DETAILS.md`. It needs no registration at all: a visitor only has to be present. The page should say that plainly and invite people to take part.

## What Changes

- Add one code-backed homepage section immediately after `LackathonSection` and before `HomeSchedule`.
- Name CODEQUEST — Tech Treasure Relay and use only facts already recorded in the updated `EVENTS_DETAILS.md`: team-based indoor treasure hunt in the computer lab, clues decoded and connected as a team, one active investigator at a time with timed rotation.
- State that no registration is needed, being present is enough, and participation is encouraged.
- Reuse the existing `landing-section` style and `HomeReveal` motion; add no links, database records, schema, or registration flow.

Acceptance criteria:

- The new section appears between `event-lackathon` and `schedule` in the homepage `data-section` order.
- The section contains the four agreed messages: CODEQUEST exists, no registration, just be present, take part.
- The section contains no `/register` link, no `/events/<slug>` link, and no facts beyond the updated `EVENTS_DETAILS.md` (no duration, turn length, reporting time, or venue beyond the computer lab).
- Full validation passes: `openspec validate fun-events-drop-in-section`, `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`.

## Capabilities

### New Capabilities

- `public-website`: Public landing-page content sections and their ordering. No main capability spec exists in this repository yet.

### Modified Capabilities

None.

## Impact

- Content: four new exported strings in `lib/home-content.ts`.
- UI: new `components/public/home-sections/fun-events-section.tsx`; one insertion in `app/page.tsx`.
- Tests: new `tests/home-fun-events.test.ts`; `tests/e2e.mjs` homepage order and copy assertions.
- Non-goals: no database, schema, auth, email, admin, or registration changes; no detail page or schedule row for CODEQUEST; no merge or push.
