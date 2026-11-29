# Design

## Context

The first implementation made the public routes functional but visually generic. `/` uses `HomeFeatured` for four digital events followed by a repeated `HomeEventGrid`; `app/events/[slug]/page.tsx` is one shared template for all six events. GSAP, Prisma event records, the publication flag, navigation overlay, registration component, and Arena routes already work and must be preserved. The user selected the hand-authored event art system. Later feedback found the authenticated arena, player dashboard, and admin screens still looked like the old generic dashboard UI, so the visual system must extend to those screens without animation or behavior changes.

## Goals / Non-Goals

**Goals:**

- Six bespoke homepage event sections and six bespoke detail experiences.
- Shared design tokens, small visual primitives, motion utility, and server data loader only.
- Custom CSS/SVG artwork and purposeful GSAP choreography.
- The same dark editorial identity on authenticated arena, dashboard, and admin screens.
- Fully responsive, reduced-motion safe, and visually verified.

**Non-Goals:**

- No schema changes, backend expansion, game-logic changes, new animation, or new dependencies. Admin, dashboard, and arena visuals are in scope; their behavior is not.
- No invented event facts, times, venues, sponsors, statistics, or testimonials.
- No generic card grid, featured subset, stock art, AI illustrations, 3D, or heavy glassmorphism.
- No merge or publish.

## Decisions

### 1. Hand-authored event worlds

Create six homepage section components and six detail components. Each owns its markup, composition, and choreography. The only shared code is `lib/event-design.ts` visual metadata, `lib/event-page-data.ts`, a scoped GSAP motion hook, and small presentational primitives such as `EventFact` and `SectionIndex`. A shared event-section shell or shared detail layout is explicitly avoided.

Alternative: one flexible template with variants. Rejected because it reproduces the repeated-layout problem.

### 2. Database-backed facts, code-backed visual direction

Operational event facts come from Prisma `Event` records and registration state. `lib/event-design.ts` contains only visual metadata and approved editorial taglines from `DESIGN.md`. Detail components display `description`, `rules`, `instructions`, `participationType`, `durationMinutes`, `mode`, `prepDescription`, registration state, and announcements from the server loader.

### 3. Custom CSS/SVG artwork

Each event has its own art component: terminal rails, investigation board, signal studio, key trail, interface canvas, and blueprint prototype. Artwork is decorative, `aria-hidden`, and uses event accents locally while the violet identity remains dominant. No external image assets are introduced.

### 4. Per-event GSAP choreography

`use-scoped-motion.ts` creates a `gsap.context`, registers ScrollTrigger, supports `gsap.matchMedia`, and reverts on unmount. Each component supplies its own animation setup. Desktop may use scrub/parallax; mobile uses simplified entrances; reduced motion disables non-essential motion.

### 5. Detail dispatcher

`app/events/[slug]/page.tsx` loads event data once and dispatches to one of six authored detail components by slug. Unknown slugs use a minimal fallback to preserve existing behaviour. `EventRegistrationButton` remains unchanged.

### 6. Shared authenticated stage

A single `styles/app-stage.css` defines the authenticated shell, mono eyebrows, oversized headings, hairline panels, status chips, action rows, dialogs, and responsive stacking. Existing form, button, and input primitives remain functional; their wrappers adopt the stage classes instead of the generic `Card` treatment.

### 7. Event accents in the arena

Arena pages derive the event slug from the active session and pass `eventAccentStyle(getEventDesign(slug))` into the stage shell. Join and non-event fallbacks use the violet brand accent. This reuses `lib/event-design.ts` verbatim and invents no new event facts.

### 8. No arena or console animation

No GSAP, ScrollTrigger, entrance choreography, or decorative motion is added to arena, dashboard, or admin screens. Timers, heartbeat warnings, draft autosave, and status feedback remain as-is; reduced-motion users get the same static readable layout as every other user.

### 9. Admin coverage

The admin screens are restyled in the same pass because the user expanded the request to include them. Data fetching, mutations, session controls, and authorization remain untouched; only markup wrappers and stage classes change.

## Risks / Trade-offs

- More bespoke components increase code volume; accepted because visual quality is the requirement.
- GSAP cleanup errors are avoided by one scoped hook and no global selectors.
- Mobile overflow is controlled with fluid type, clipping, and no pinning below the breakpoint.
- Missing seeded events are handled by the existing seed script and E2E checks.

## Migration Plan

No migration. Implement the new components and styles on `feature/landing-page-refresh`, update tests and E2E, validate OpenSpec, then visually inspect rendered desktop and mobile pages before reporting completion.
