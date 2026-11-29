# Design

## Context

The current `/` route is a small static placeholder and `app/globals.css` contains only basic tokens plus one keyframe. There is no GSAP dependency, no public homepage component set, and no hero/event artwork in `public/`. Existing event detail, schedule, about, contact, results, auth, dashboard, admin, and Arena routes work and must remain intact. `Event` has no publication flag; the current site treats every event record as public.

## Goals / Non-Goals

**Goals:**

- Deliver the complete homepage composition specified in the spec delta using the approved dark-violet identity.
- Make all six confirmed events available as published database-backed records with stable detail links.
- Add GSAP/ScrollTrigger motion with reduced-motion and mobile fallbacks and correct cleanup.
- Preserve the existing public pages and all authenticated application areas.

**Non-Goals:**

- Redesigning event detail, schedule, results, auth, dashboard, admin, or Arena screens.
- Inventing event times, venues, sponsors, statistics, testimonials, or imagery.
- Adding a 3D hero, a CMS, or admin-editable homepage copy.
- Removing About or Contact.

## Decisions

### 1. Database-backed events, code-backed editorial content

The homepage queries published `Event` rows for the all-events grid and featured storytelling anchors. Headlines, intro copy, schedule labels, and final CTA copy live in homepage components because they are approved editorial content from `DESIGN.md` and `EVENTS_DETAILS.md`, not admin-managed domain data.

Alternative considered: make every headline and story admin-editable. Rejected because it requires schema, migration, admin UI, and seeding work unrelated to the missing page.

### 2. Explicit event publication flag

Add `Event.published Boolean @default(true)` and a migration. A seed script upserts the six confirmed events by slug with `published: true`, using only facts from `EVENTS_DETAILS.md`. The homepage queries `where: { published: true }`; unpublished records cannot leak into the public grid.

Alternative considered: treat existing records as published. Rejected because the user explicitly asked for published event records and the spec requires an unpublished case.

### 3. Focused component structure

Create `components/public/`:

- `home-hero.tsx`: fullscreen animated hero, date, primary CTAs, CSS/GSAP visual object.
- `home-intro.tsx`: approved headline and visual storytelling.
- `home-featured.tsx`: pinned desktop storytelling for the four digital events, using event record detail links.
- `home-event-grid.tsx`: all published events with category, mode, duration, participation type, and detail links.
- `home-schedule.tsx`: vertical timeline from available event data only.
- `home-final-cta.tsx`: approved closing call to action.
- `home-footer.tsx`: public footer with working links.
- `nav-overlay.tsx`: client-side animated full-screen overlay driven from the shared layout.

`app/page.tsx` remains a server component that loads published events and composes these sections. `app/layout.tsx` replaces only the current static nav/footer area with the minimal nav plus overlay.

### 4. GSAP with scoped cleanup

Install `gsap`. Client components use `useEffect`, `gsap.context`, and `ctx.revert()` plus `ScrollTrigger.kill()` for teardown. `gsap.matchMedia()` handles desktop pinning versus simplified mobile motion. Reduced motion is detected once and disables entrance/pinning animations while leaving content visible.

Alternative considered: CSS-only animation. Rejected because the user explicitly requires GSAP-powered reveal and scroll interactions.

### 5. CSS-generated artwork

Use layered gradients, geometric shapes, typographic scale, and masks in `app/globals.css` and component classes. No invented photographs or external image assets are added. This keeps the visual identity premium without fabricating event imagery.

## Risks / Trade-offs

- **GSAP hydration or cleanup errors** → keep all animation setup inside client components and revert scoped contexts on unmount.
- **Empty database on a fresh host** → add a repeatable seed script and document it; homepage still renders with an empty grid rather than crashing.
- **Mobile overflow** → use responsive clipping, fluid type, and no desktop pinning below the breakpoint.
- **Duplicate or stale event slugs** → seed by upserting on the unique slug and keep slugs stable.
- **Wider styling impact** → scope new CSS under homepage/nav classes and do not alter dashboard/admin/Arena layouts.

## Migration Plan

1. Add and run the `Event.published` migration.
2. Run the seed script to upsert the six confirmed events.
3. Add `gsap`, implement components/styles, and verify with tests, lint, build, and browser checks.
4. Roll back by reverting the feature branch; the migration only adds a defaulted column and the seed only upserts known slugs.
