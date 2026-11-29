# Tasks

## 1. Event publishing data foundation

- [x] 1.1 Owner `opencode/big-pickle`; depends on none; affected files `prisma/schema.prisma`, `prisma/migrations/*_add_event_published/migration.sql`, `lib/event-seed-data.ts`, `prisma/seed.ts`, `package.json`, `tests/event-seed.test.ts`; add `Event.published Boolean @default(true)`, migrate, and seed the six confirmed events by slug with `published: true` using only `EVENTS_DETAILS.md` facts; verify `npx prisma migrate deploy`, `npx prisma generate`, `npm run db:seed`, and `npm test` show the migration applied, six slugs, and no invented fields.
- [x] 1.2 Owner `opencode/big-pickle`; depends on 1.1; affected files `app/page.tsx`; query only `published: true` events for the homepage; verify a unit/E2E check shows unpublished events are excluded and published events are present.

## 2. Motion dependency and visual system

- [x] 2.1 Owner `opencode/big-pickle`; depends on none; affected files `package.json`, `package-lock.json`; add `gsap` and verify `npm install` and `npm run build` succeed.
- [x] 2.2 Owner `opencode/big-pickle`; depends on 2.1; affected files `app/globals.css`; add scoped landing-page, hero-object, section, event-grid, timeline, overlay, footer, responsive, and reduced-motion styles; verify rendered HTML references only defined classes and `npm run build` passes.

## 3. Reusable navigation and motion components

- [x] 3.1 Owner `opencode/big-pickle`; depends on 2.1; affected files `lib/home-content.ts`, `tests/home-content.test.ts`; define approved copy, date, navigation links, featured slugs, and pure helpers for featured events and schedule rows; verify unit tests assert `2 December 2026`, approved headlines, six event slugs, all navigation links, and truthful derived schedule text.
- [x] 3.2 Owner `opencode/big-pickle`; depends on 3.1, 2.2; affected files `components/public/home-reveal.tsx`; create a GSAP ScrollTrigger entrance wrapper with reduced-motion fallback and context cleanup; verify lint/build pass and a browser check on `/` shows content visible with reduced motion.
- [x] 3.3 Owner `opencode/big-pickle`; depends on 3.1, 2.2; affected files `components/public/nav-overlay.tsx`, `app/layout.tsx`; replace the static nav with a minimal navbar plus animated full-screen overlay using working Home, Events, Schedule, About, Results, Contact, and Login/Dashboard links; verify routes are clickable, Escape closes the overlay, and reduced motion does not block navigation.

## 4. Homepage sections and composition

- [x] 4.1 Owner `opencode/big-pickle`; depends on 3.1, 3.2, 2.2; affected files `components/public/home-hero.tsx`, `components/public/home-intro.tsx`; build fullscreen hero with date and Register Now/Explore Events CTAs, GSAP reveal, animated CSS visual object, and approved introduction headline; verify `/` HTML contains the date, both CTAs, and the exact intro headline.
- [x] 4.2 Owner `opencode/big-pickle`; depends on 4.1, 3.1; affected files `components/public/home-featured.tsx`, `components/public/home-event-grid.tsx`; build pinned desktop featured storytelling for the four digital events and an all-six published-events grid linking to detail pages; verify `/` contains all six confirmed names and each detail link resolves.
- [x] 4.3 Owner `opencode/big-pickle`; depends on 4.1; affected files `components/public/home-schedule.tsx`, `components/public/home-final-cta.tsx`, `components/public/home-footer.tsx`, `app/page.tsx`; build vertical timeline from available event data, final CTA with approved headline, footer, and compose all sections in order; verify `/` contains all seven sections in order and no invented schedule facts.

## 5. Verification and documentation

- [x] 5.1 Owner `opencode/big-pickle`; depends on 4.3; affected files `tests/e2e.mjs`, `docs/runbook.md`; add homepage E2E assertions for date, six events, CTAs, overlay links, About/Contact continuity, and document the seed command; verify `npm run test:e2e` passes after a fresh dev-server restart.
- [x] 5.2 Owner `opencode/big-pickle`; depends on 5.1; affected files none; run `npm test`, `npm run lint`, `npm run build`, `openspec validate landing-page-refresh`, and browser checks at desktop/mobile sizes; verify all commands pass, animations are visible/cleaned up, reduced motion disables non-essential motion, and no horizontal overflow is observed.

## Workflow follow-up

- Archive the change after review and full validation are recorded.
- Merge the feature branch into `dev` only after the user chooses integration.
