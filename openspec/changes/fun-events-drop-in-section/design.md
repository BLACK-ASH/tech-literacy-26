# Design

## Decision

Build one standalone, code-backed homepage section for a generic fun activity, kept separate from CODEQUEST. It sits after the six registered event sections and before the schedule, and reuses the existing editorial classes, `landing-section` and `HomeReveal` so it reads like the rest of the landing page.

## Alternatives considered

- **Full event-world treatment** with custom art and pinned motion: rejected as heavier and visually implying a seventh registered competition with a detail page.
- **Additional schedule row**: rejected because the requirement is a separate section, and no time slot has been announced.

## Ownership boundaries

- Copy constants are owned by `lib/home-content.ts`; the section consumes them and owns no data access.
- `FunEventsSection` is presentational and prop-free; it renders no links.
- `app/page.tsx` owns placement and renders the section unconditionally, independent of the database-backed event list.
- Placeholder text must not invent facts; every event fact comes from the updated `EVENTS_DETAILS.md`, and the no-registration message comes from the user's request.

## Files affected

- `lib/home-content.ts`
- `components/public/home-sections/fun-events-section.tsx`
- `app/page.tsx`
- `tests/home-fun-events.test.ts`
- `tests/e2e.mjs`
- This change's OpenSpec artifacts.

## Dependencies

The section depends only on existing `HomeReveal` motion and existing landing-page utility classes. No new package, schema, or service is introduced. The e2e check depends on a local server at `http://localhost:3001`.
