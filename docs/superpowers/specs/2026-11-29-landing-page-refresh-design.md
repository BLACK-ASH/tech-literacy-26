# Landing Page Refresh Design

## Intent

Replace the placeholder homepage with the approved TECH LITERACY DAY landing experience. This is a missing implementation, not a redesign of the rest of the application.

## Approach

Use database-backed `Event` records for the six confirmed events and code-backed editorial copy from `DESIGN.md` and `EVENTS_DETAILS.md`. Add GSAP/ScrollTrigger motion with desktop pinning, simplified mobile motion, and reduced-motion fallbacks. Keep auth, dashboard, admin, and Arena routes intact; About and Contact were subsequently removed by the events-index and route-removal change.

Alternatives considered:

- Fully database-driven editorial sections: rejected as wider schema/admin scope.
- CSS-only motion: rejected because GSAP interaction was explicitly required.
- 3D hero: rejected as unnecessary and out of scope.

## Component structure

- `components/public/home-hero.tsx` — fullscreen hero, date, CTAs, animated visual.
- `components/public/home-intro.tsx` — approved headline and visual storytelling.
- `components/public/home-featured.tsx` — pinned desktop storytelling for digital events.
- `components/public/home-event-grid.tsx` — all published events with detail links.
- `components/public/home-schedule.tsx` — vertical timeline using available data only.
- `components/public/home-final-cta.tsx` — approved final call to action.
- `components/public/home-footer.tsx` — public footer.
- `components/public/nav-overlay.tsx` — animated full-screen navigation.
- `app/page.tsx` — server composition and published-event query.
- `app/layout.tsx` — minimal navbar plus overlay.
- `app/globals.css` — scoped cinematic styles and reduced-motion rules.

## Boundaries

No invented event facts, times, venues, sponsors, statistics, or testimonials. No unrelated application changes. The authoritative requirements and task breakdown live in `openspec/changes/landing-page-refresh/`.
