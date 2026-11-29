# Proposal

## Why

The public homepage is a short static placeholder despite M2 being marked complete. It omits the approved visual identity, the confirmed event date, all six events, featured storytelling, schedule timeline, full-screen navigation, and GSAP/CSS motion. The earlier spec accepted route existence instead of observable homepage content, so this change tightens the acceptance criteria and implements the missing page.

## What Changes

- Replace `/` with a complete cinematic landing page using the approved dark charcoal/electric-violet identity.
- Add a fullscreen hero with `2 December 2026`, Register Now and Explore Events actions, and animated CSS/GSAP composition.
- Add festival introduction, featured hybrid-event scroll storytelling, all-six-events grid, vertical schedule timeline, final CTA, and footer.
- Add a minimal navbar with an animated full-screen overlay containing working links to Home, Events, Schedule, About, Results, Contact, and Login/Dashboard as available.
- Keep `/about` and `/contact` as simple, polished public pages and keep their navigation links.
- Ensure the six confirmed events are present as published, database-backed event records so event cards and detail links work.
- Add GSAP as a dependency and use ScrollTrigger with reduced-motion and mobile fallbacks.
- The rest of the application, including auth, dashboard, admin, and Arena, is unchanged.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `public-website`: adds observable requirements for homepage composition, full-screen navigation, GSAP/CSS motion, seeded published events, and preservation of About/Contact routes.

## Impact

- Files: `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, new homepage components, public event seed data, `package.json`, and related OpenSpec/docs files.
- Dependency: `gsap` is added for hero reveal, section motion, and ScrollTrigger storytelling.
- Data: Prisma `Event` records must contain the six confirmed events with `published: true` and stable slugs.
- Compatibility: existing public, auth, player dashboard, admin, and Arena routes remain available.
