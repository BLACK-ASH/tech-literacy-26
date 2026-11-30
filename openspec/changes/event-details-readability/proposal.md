# Proposal

## Why

The six `/events/<slug>` pages compress confirmed event information into dense panel grids and expose only short database fields. Participants cannot comfortably read the documented workflows, evaluation notes, editor details, offline procedures or team rules from `EVENTS_DETAILS.md`, and the pages do not show which players have registered.

This change makes every event page a readable event brief with a public roster that shows only player names.

## What Changes

- Add code-backed long-form event content for all six slugs, using only facts already recorded in `EVENTS_DETAILS.md`.
- Render that content in a shared readable article inside each existing event shell, keeping each event’s distinct art, accent and composition.
- Add a public “Registered players” panel to every event detail page, sourced from active registrations and limited to `playerName` only.
- Improve shared detail-page typography, line length, heading hierarchy and vertical spacing, including mobile layout at 390px.
- Remove the invalid GSAP `once` scroll-trigger option that produces browser console warnings on detail pages.
- Keep the existing registration, unregistration, login CTA, team-management link and announcement behavior working.

Acceptance criteria:

- All six canonical event pages render grounded long-form sections with readable hierarchy and spacing.
- The public roster shows only `playerName`; it never exposes `fullName`, email, roll number, user id or registration status details.
- No event page has horizontal overflow at 390px.
- No detail page produces browser console errors or GSAP warnings.
- No schema migration, new dependency, inbox or email functionality is introduced.

## Capabilities

### New Capabilities

- `event-details`: Presentation of public event detail content and the public registered-player roster.

### Modified Capabilities

None. No main capability specs exist in this repository yet.

## Impact

- Content: new code-backed module for the six canonical slugs, sourced from `EVENTS_DETAILS.md`.
- UI: all six components in `components/event-details/`, `event-detail-fallback.tsx`, and `styles/event-details.css`.
- Data: `lib/event-page-data.ts` gains a narrow roster query selecting only `player.playerName`.
- Motion: detail-page GSAP hooks and the shared `useScopedMotion` wrapper.
- Tests: new unit tests for content coverage and roster privacy; browser checks at 1440x900 and 390x844.
- Non-goals: no auth, email, verification, inbox, schema or dependency changes; no merge, push or publish.
