# Design

## Approach

Extend the existing event pipeline rather than adding a special case: seed entry → design registry → art → homepage section/events-index row → detail shell → shared long-form content. CODEQUEST uses the same registration, roster, announcements and team-management components as Lackathon because its participation type includes `team`.

`Event.durationMinutes` is required, so the seed stores `30`. All public rendering uses `formatEventDuration`, which returns `Expected 30 min` for `slug === "codequest"` and delegates to `formatDuration` otherwise. No clock time or schedule slot is shown.

Long-form copy for all seven events is rewritten from `EVENTS_DETAILS.md`. Values the document marks TBA — CODEQUEST total duration, turn length and team-size limits, and reporting times/venues elsewhere — remain unannounced. Suggested judging criteria are not presented as fixed formulas.

## Alternatives rejected

- A static CODEQUEST homepage section: it cannot register players.
- Folding CODEQUEST into the no-registration fun section: the user corrected that they are different events; the fun section stays generic and registration-free.

## Dependencies and ownership

Tasks 2–5 share `lib/event-design.ts`, `lib/event-details-content.ts`, `app/page.tsx` and `app/events/[slug]/page.tsx`; one agent edits them in dependency order. `CodequestArt` from Task 3 is reused by the detail shell. Task 4's source-contract tests precede Task 5's content rewrite; final validation covers the runtime article. `EVENTS_DETAILS.md` remains owned by the user.
