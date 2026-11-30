# Design

## Context

See `proposal.md` for motivation and `specs/event-details/spec.md` for the behavior contract. The six detail pages already have distinct artwork, accents and GSAP entrance effects, but their body areas are dense grids driven by short `Event` database fields. `EVENTS_DETAILS.md` contains the confirmed long-form workflows, evaluation notes, offline procedures and team rules. `lib/event-page-data.ts` currently returns no registered-player list.

No schema migration or new dependency is needed.

## Goals / Non-Goals

**Goals:**

- Keep one code-backed source of truth for the authored long-form copy.
- Let each existing event shell render the same readable article structure without losing its identity.
- Extend the detail-page data contract with a roster that is narrow by construction.
- Keep registration, announcements and team links working while changing only presentation and roster data.
- Eliminate the unsupported one-shot scroll-trigger option seen in the browser console.

**Non-Goals:**

- No runtime parsing of `EVENTS_DETAILS.md`.
- No new inbox, email or auth behavior.
- No database schema change or migration.
- No rewrite of public event artwork or the events index.
- No change to publication rules; the existing published-only detail-page follow-up stays in its own workstream.

## Decisions

### 1. Code-backed content module instead of runtime Markdown parsing

Create `lib/event-details-content.ts` with a typed record keyed by the six canonical slugs. Each entry contains ordered sections with a heading and paragraphs, ordered steps or bullets. The copy is transcribed from `EVENTS_DETAILS.md`; dynamic fields such as event name, duration, category and mode remain in the existing database-backed hero and facts area.

Rationale: one reviewable source, no runtime file I/O, no dependency on Markdown formatting. Rejected alternatives were inline copy in six components (drift risk) and parsing the Markdown at runtime (brittle and unnecessary).

### 2. Shared article renderer inside distinct shells

Create `components/event-details/event-detail-sections.tsx` to render the authored sections as a single readable article. Each of the six detail components inserts that article into its existing shell, replacing the condensed body-panel arrangement while keeping its own hero, art, accent and action panel. `event-detail-fallback.tsx` uses the same renderer for non-canonical slugs.

Rationale: satisfies readability without flattening the six event identities. The renderer owns typography and spacing; shell components own composition and event-specific decoration.

Ownership boundary: the content module owns facts and section order; the renderer owns semantic markup and layout; each shell owns event-specific structure and interactions.

### 3. Narrow roster contract in the page loader

Extend `EventDetailData` with `registeredPlayers: { id: string; playerName: string }[]`. The loader queries active `EventRegistration` rows and selects only the related player's `playerName`. The id is an internal React key only and is not presented as identity text.

Create `components/event-details/event-roster.tsx` to render the heading, short explanation, names and a neutral empty state. Every detail shell includes it.

Rationale: privacy is enforced at the data boundary, not only in the template. Rejected alternative: passing whole player records and filtering in the component.

### 4. Additive CSS article layer

Extend `styles/event-details.css` with shared article rules: readable body size, line-height near 1.7, prose width near 68ch, consistent section gaps and clear list spacing. Add mobile rules that collapse any remaining multi-column body arrangement. Event-specific hero and art rules remain intact.

Rationale: one shared typography layer reduces repetition and keeps all six pages consistent; scoped mobile rules prevent 390px overflow without changing the distinct hero compositions.

### 5. Supported one-shot motion setup

Replace unsupported `scrollTrigger.once` options in the detail hooks with a supported one-shot trigger configuration, preserving the existing reveal timing. Keep `useScopedMotion` as the single scoped setup and cleanup boundary.

Rationale: removes the observed console warnings without adding a new animation library. Motion remains decorative and scoped to each detail page.

## Risks / Trade-offs

- **Authored copy can drift from `EVENTS_DETAILS.md`.** → Add a unit test that checks all six slugs have sections and forbids placeholder text; review copy against the source document during implementation.
- **Player names become intentionally public.** → Select only `playerName` in the loader and assert sensitive fields are absent in rendered-output tests.
- **Shared CSS could disturb event-specific art.** → Keep new rules scoped to the article/roster classes and verify all six pages at desktop and mobile widths.
- **Motion rewrite could alter entrance timing.** → Preserve durations, distances and stagger values; change only the unsupported one-shot option.
- **Longer pages increase scroll length.** → Use restrained section spacing and a single column rather than dense grids; verify readability at both target viewports.

## Migration Plan

Code-only change. No data migration, generated schema change or dependency update. Rollback is a code revert.

## Implementation sequence

1. Content module and contract tests.
2. Roster data contract and privacy tests.
3. Shared article and roster components.
4. Six shells plus fallback integration.
5. CSS typography, spacing and mobile rules.
6. Motion warning fix.
7. Browser checks and full validation.

## Verification

- `npm test` with new content and roster privacy tests.
- `npm run lint`, `npm run build` and `npm run test:e2e`.
- `openspec validate event-details-readability`.
- Browser checks at 1440x900 and 390x844 for all six detail pages: readable sections, roster visible, no horizontal overflow, no console warnings.
