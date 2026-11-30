# Public Visual Redesign Design

## Intent

The current public site passes structural checks but looks generic: the homepage uses a featured subset plus a repeated card grid, and all six event detail pages are one template with different names and colours. This redesign replaces that with a coherent, cinematic TECH LITERACY DAY system: one identity, six authored event worlds, and six individually composed detail experiences. It is a visual correction to the existing `landing-page-refresh` work, not a backend or product expansion.

## Approaches

1. **Hand-authored event art system — selected.** Six bespoke CSS/SVG compositions, six distinct editorial layouts, and six different GSAP scroll choreographies. Shared code is limited to design tokens, small visual primitives, a motion-scope hook, and event data loading. Highest visual fidelity and directly addresses the rejection of repeated layouts.
2. **Flexible single template with variants — rejected.** Faster, but still repeats one composition six times and would likely reproduce the problem.
3. **Generated artwork-led sections — rejected.** High initial impact but unpredictable, generic, and weak control over contrast, meaning, and motion. The user explicitly prefers custom CSS/SVG work.

## Goals

- Replace the homepage's featured section and event grid with six sequential, approximately full-viewport event sections: Code Rush, Bug Hunt, Tech Quiz Arena, Keyboard Ninjas, UI Battle, Lackathon.
- Give each event its own artwork, composition, typography treatment, accent colour, and purposeful scroll motion while keeping the dark-violet TLD identity.
- Replace the single generic event detail template with six event-specific detail experiences.
- Keep all event facts, registration state, announcements, rules, and instructions sourced from Prisma records; keep auth, dashboard, admin, and Digital Arena behaviour intact.
- Verify actual rendered pages at desktop and mobile sizes, including reduced motion and animation cleanup.

## Non-Goals / Anti-Goals

- No backend schema changes, admin redesign, or new event fields.
- No invented dates, times, venues, sponsors, statistics, testimonials, rules, or scoring formulas.
- No new image dependencies, stock photography, generic AI illustrations, 3D scenes, or heavy glassmorphism.
- Registration, navigation, and Arena entry points remain. About and Contact were subsequently removed by the user and are covered by `2026-11-29-events-index-and-route-removal-design.md`.
- No merge, push, or publication.

## Constraints

- Source facts: `EVENTS_DETAILS.md`; visual direction: `DESIGN.md`. `EVENTS.md` is absent.
- Event date is exactly `2 December 2026`; exact per-event times and venues are not published and must not be invented.
- Existing branch is `feature/landing-page-refresh`; `main` and `dev` remain at `d56475c`. Do not switch to `main`, reset, or discard work.
- GSAP is already installed. Add no dependency unless a visual requirement cannot be met with CSS/SVG/GSAP.
- Existing `/events/<slug>` URLs must continue to work for all six slugs.

## Visual system

### Foundation

- Background stays near-black `#0D0B12` with charcoal-violet `#17131F` surfaces.
- Electric violet `#7357FF` and light violet `#A78BFA` remain the dominant brand colours.
- White display type and muted `#A9A2B8` supporting text.
- Oversized geometric display type with tight tracking; editorial asymmetry; deliberate whitespace; thin rules and grid structures instead of repeated rounded cards.
- Event accents are controlled and used locally, not as full-page theme swaps:
  - Code Rush: cyan `#66E0FF`
  - Bug Hunt: coral `#FF6B8A`
  - Tech Quiz Arena: amber `#FFC857`
  - Keyboard Ninjas: teal `#4DE3C1`
  - UI Battle: pink `#FF7AC6`
  - Lackathon: ice blue `#8FB8FF`

### Hero and introduction

- Hero becomes a typographic opening frame: large `TECH LITERACY DAY` lockup, `TLD.` watermark, date, and two CTAs. Motion is a letter/line reveal plus a slow scan line, not floating decorative blobs.
- Introduction becomes a manifesto spread built around `ONE DAY. SIX CHALLENGES. ENDLESS POSSIBILITIES.` and `EXPLORE. BUILD. COMPETE.` It avoids the previous six-pill card treatment.

### Six homepage event worlds

Each section is approximately `100svh` on desktop and stacks naturally on mobile. Each has a large event number, event name, short grounded description, participation/duration/mode facts, a detail CTA, and custom artwork.

1. **Code Rush** — terminal/kinetic code environment. Moving code rails, caret, execution lines. Motion: code lines scan and accelerate on scroll.
2. **Bug Hunt** — investigation board. Fragmented code tiles, reticle, scan beam, error markers. Motion: beam sweeps and fragments align.
3. **Tech Quiz Arena** — signal studio. Radial answer marks, question glyph, countdown ring. Motion: signals pulse and orbit; choices reveal in sequence.
4. **Keyboard Ninjas** — kinetic key typography. Oversized keycaps and typed trail. Motion: keypress cascade and trail travel.
5. **UI Battle** — layered interface canvas. Wireframe panels, layout grid, cursor path, swatches. Motion: layers separate and align with scroll.
6. **Lackathon** — blueprint/prototype table. Isometric grid, connected nodes, prototype outlines. Motion: blueprint strokes draw and nodes connect.

## Component architecture

### Shared only

- `lib/event-design.ts`: visual metadata keyed by slug — chapter number, approved tagline copy, accent colours, art kind, and detail-page narrative arrangement. It stores no operational event facts.
- `lib/event-page-data.ts`: server loader for published event records, registration state, and relevant announcements.
- `components/public/motion/use-scoped-motion.ts`: one client hook that creates a `gsap.context`, registers ScrollTrigger, supports `gsap.matchMedia`, and reverts all instances on unmount.
- Small visual primitives only where genuinely shared, such as `EventFact`, `SectionIndex`, and `ArtRule`. No shared "event section shell" or shared detail layout.
- Separate plain CSS files for event sections and event detail pages, imported by the root layout. Tokens remain in `app/globals.css`.

### Homepage

- `app/page.tsx` loads published events and composes: hero → introduction → six event sections → schedule → final CTA → footer.
- Remove `home-featured.tsx` and `home-event-grid.tsx` from the composition; delete the files once no imports remain.
- Add six section components under `components/public/home-sections/` with bespoke markup, artwork, and choreography.
- Add six art components under `components/public/event-art/`. Art components are presentation-only and may be reused on detail pages in a different composition.

### Event detail pages

- `app/events/[slug]/page.tsx` becomes a dispatcher using the slug-specific visual metadata and the shared server loader. Known slugs render one of six authored components; unknown slugs use a minimal fallback that preserves existing behaviour.
- Add six detail components under `components/event-details/`, each with a distinct section order and typography:
  - Code Rush: terminal dossier — code rail, mission brief, run/submit workflow, console rules, registration.
  - Bug Hunt: case file — evidence board, investigation sequence, fragmented rules, registration side rail.
  - Tech Quiz Arena: broadcast studio — question signal, single-timer format, answer flow, scoreboard-style facts, registration.
  - Keyboard Ninjas: kinetic type poster — key trail, speed/accuracy framing, passage flow, registration.
  - UI Battle: design canvas — brief panel, layered frames, create/present/judge sequence, registration.
  - Lackathon: blueprint spread — phase timeline, team rules, prototype frame, registration.
- All operational facts come from database fields: `name`, `category`, `mode`, `participationType`, `durationMinutes`, `prepDescription`, `description`, `rules`, `instructions`, `registrationOpen`, plus registration status and announcements.
- `components/event-registration.tsx` remains unchanged and is embedded by each detail component.

## Motion contract

- All GSAP setup happens in client components through `use-scoped-motion`.
- Desktop choreography may use ScrollTrigger scrub, parallax, and staged reveals; it must not require pinning every section.
- Mobile uses simplified entrance motion and natural scrolling.
- `prefers-reduced-motion: reduce` disables non-essential transforms and scrub timelines; all content remains visible and readable.
- Every context, ScrollTrigger, matchMedia instance, and event listener is reverted or removed on unmount.

## Responsive and accessibility rules

- Fluid type with `clamp()`, no fixed widths that overflow at 390px.
- Each event section uses `min-height: 100svh` on desktop and natural height on mobile.
- Decorative SVG is `aria-hidden`; meaningful headings and links remain semantic.
- Visible focus states and adequate contrast are preserved.
- No horizontal overflow at 390px, 768px, or 1440px.

## Verification

- Unit tests for visual metadata, section order helpers, and rendered section/detail copy.
- E2E assertions for the new section order, all six event links, event detail routes, About/Contact removal, registration entry points, and reduced-motion visibility.
- Playwright browser checks: full-page and section screenshots at 1440px and 390px; all six detail pages; console errors; overflow measurements; computed accent colours; animation activity on scroll; reduced-motion fallback; cleanup after navigation.
- `npm test`, `npm run lint`, `npm run build`, and `openspec validate landing-page-refresh` must pass.
- Screenshots must be visually reviewed before completion; if image review is unavailable, that limitation must be stated plainly rather than claiming visual approval.

## Risks and builder latitude

- Risk: GSAP cleanup errors or layout thrash. Mitigation: one scoped hook, no global selectors, revert on unmount.
- Risk: six bespoke components increase code volume. Mitigation: keep artwork self-contained and reuse only primitives and motion utilities.
- Risk: database event records could be missing on a fresh host. Mitigation: existing seed script remains authoritative; E2E runs after seeding.
- Builder decides exact markup, CSS values, and animation timings inside each authored component. The visual concepts and factual boundaries above are fixed.

## Builder-check resolutions

- **OpenSpec change:** amend `landing-page-refresh` in place rather than creating a new change. Its proposal, spec, design, and tasks were already revised to remove featured/grid semantics and describe the authored event worlds. Validation continues to name `landing-page-refresh`.
- **Playwright:** keep browser automation as temporary scripts under `/tmp/opencode`, using the already-installed Playwright package and Chromium binary. Do not add a package dependency or committed browser suite.
- **Partial event data:** render only published records that exist, but keep each event's canonical number from `lib/event-design.ts` (01–06); never renumber remaining sections. With the seeded catalogue all six sections render. Missing records must not break the page or create placeholder cards.
- **Detail-page continuity:** preserve registration/unregistration state, the Lackathon team-management link, and conditional venue/schedule fields when present. Announcements remain in the authored arrangements. Related-event links are optional, not required, and are omitted if they weaken a bespoke layout.
