# Event detail readability and public player roster design

## Intent

The six `/events/<slug>` pages currently compress grounded event information into dense panel grids. They show only the short database fields and omit the longer workflows, evaluation rules, editor details and preparation notes recorded in `EVENTS_DETAILS.md`. The user wants each detail page to read like a proper, well-spaced event brief while keeping the distinct visual identity of the six event worlds. They also want a public list of registered players, showing only `playerName`.

## Goals

- Use `EVENTS_DETAILS.md` as the only source for expanded event copy; invent no facts.
- Give all six detail pages readable typography, line length, heading hierarchy and vertical spacing.
- Preserve the six distinct event shells, accents, artwork, registration CTA and announcements.
- Show a public roster on each event page with `playerName` only.
- Keep the pages usable at 390px with no horizontal overflow.

## Non-goals / anti-goals

- No new inbox, email sending or auth changes; that is separate work.
- No schema migration.
- No new dependency.
- No exposure of `fullName`, email, roll number, user id, or registration status details in the public roster.
- No conversion of the six pages into one generic layout: distinct composition stays.

## Constraints

- Source document is `/home/ashif/Code/tech-literacy/EVENTS_DETAILS.md`; the user referred to it as `EVENTS.md`.
- Database facts still come from `Event`; authored long-form copy comes from the new code-backed content module.
- Existing registration, unregistration, login CTA, team-management link and announcements must keep working.
- Existing GSAP motion on detail pages stays scoped; invalid `once` options that produce browser warnings are corrected while touching those hooks.
- No merge, push or publish.

## Approaches considered

1. **Shared content model plus readable article layout (chosen).** Extract grounded sections into one typed module and render them through a shared section component inside each distinct event shell. Add a shared roster component fed by a narrow database query. One source of truth, no duplication, readable by default.
2. **Inline long copy in each detail component.** Avoids a shared file but duplicates facts six times and makes drift likely. Rejected.
3. **Parse `EVENTS_DETAILS.md` at runtime.** Avoids authored duplication but adds runtime file I/O and brittle Markdown coupling. Rejected.

## Design

### Authored content

Create `lib/event-details-content.ts` exporting a typed record keyed by the six canonical slugs. Each record contains ordered sections with a heading and either paragraphs, ordered steps or bullets. Use only facts already present in `EVENTS_DETAILS.md`, adjusted to the event’s database facts where the document defers to configuration. Include only sections the document supports for that event, for example:

- `Description` / `Overview`
- `How the competition works`
- `Editor and code execution` or `Challenge structure`
- `Evaluation and time` / `Question format`
- `Admin preparation and operation`
- `Team format and presentation` for Lackathon

### Rendering

Create `components/event-details/event-detail-sections.tsx`. It renders the authored sections as a single readable article: mono section labels, semantic headings, body paragraphs at a comfortable size, ordered lists for workflows, and generous spacing. Each of the six detail components renders this article inside its existing shell, replacing the condensed body-panel arrangement. Event art, accents, hero composition and action panel remain specific to each event.

### Public roster

Extend `lib/event-page-data.ts` to include `registeredPlayers: { id: string; playerName: string }[]`, queried from active `EventRegistration` records with `player: { select: { playerName: true } }`. No other player fields are selected or passed to the page.

Create `components/event-details/event-roster.tsx`. It renders the public heading, a short explanation, the player names in a simple list, and a neutral empty state. It is included in the shared article area or a dedicated panel in every event shell.

### CSS

Extend `styles/event-details.css` with shared article rules: readable body size, line-height around 1.7, max prose width around 68ch, consistent section gaps, clear list spacing, and a mobile rule that collapses any remaining multi-column arrangement. Keep event-specific hero and art rules intact.

### Verification

- Unit tests: content module covers all six slugs and contains no unsupported placeholder text; roster data helper returns only `playerName`; rendered roster tests assert `fullName`, email and roll number are absent.
- Browser checks at 1440x900 and 390x844 for all six detail pages: article headings visible, roster visible, no horizontal overflow, no console errors including GSAP warnings.
- Full validation: `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, `openspec validate landing-page-refresh` after the change artifacts are amended.
