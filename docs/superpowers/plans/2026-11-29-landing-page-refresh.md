# Landing Page Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the placeholder homepage with the approved cinematic TECH LITERACY DAY landing page while preserving every existing application route.

**Architecture:** Add an explicit publication flag and seed data for the six confirmed events. Build small server and client components for hero, intro, featured storytelling, event grid, schedule, CTA, footer, and full-screen navigation. Use GSAP/ScrollTrigger only inside client components with reduced-motion and mobile fallbacks.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, Prisma/PostgreSQL, TypeScript, GSAP, Node test runner via `tsx`.

**Spec:** `openspec/changes/landing-page-refresh/specs/public-website/spec.md`; design in `openspec/changes/landing-page-refresh/design.md`.

## Global Constraints

- Event date is exactly `2 December 2026` from `EVENTS_DETAILS.md`.
- Confirmed events are exactly: Code Rush, Bug Hunt, Tech Quiz Arena, Keyboard Ninjas, UI Battle, Hackathon — Lackathon.
- Intro headline is exactly `ONE DAY. SIX CHALLENGES. ENDLESS POSSIBILITIES.`
- Final CTA headline is exactly `YOUR NEXT CHALLENGE STARTS HERE.`
- Tagline is exactly `EXPLORE. BUILD. COMPETE.`
- Palette is `#0D0B12`, `#17131F`, `#7357FF`, `#A78BFA`, `#FFFFFF`, `#A9A2B8`.
- Do not invent event times, venues, sponsors, statistics, testimonials, or imagery.
- About and Contact were removed later by the events-index and route-removal change; navigation no longer includes them.
- Do not change auth, dashboard, admin, or Arena behavior.

## Review Focus

- Fresh database → the seed must create six published events; test `CONFIRMED_EVENTS` and run `npm run db:seed`.
- Unpublished event record → homepage query must exclude it; test the query filter in E2E.
- Reduced-motion user → content must remain readable and non-essential motion disabled; browser check with emulated reduced motion.
- Mobile viewport → no pinning or horizontal overflow; browser check at 390px width.
- Overlay navigation → every link must resolve; E2E/HTML assertions for all navigation hrefs and removal of About/Contact links.

---

### Task 1: Event publishing data foundation

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/<timestamp>_add_event_published/migration.sql`
- Create: `lib/event-seed-data.ts`, `prisma/seed.ts`, `tests/event-seed.test.ts`
- Modify: `package.json`, `app/page.tsx`

**Interfaces:**
- Consumes: existing Prisma `Event` model.
- Produces: `CONFIRMED_EVENTS` seed records, `Event.published`, `npm run db:seed`, and a homepage query that returns only published events.

- [ ] **Step 1: Write failing seed-data test**
  Create `tests/event-seed.test.ts` asserting six records, exact slugs/names/durations/modes, and `published === true`.

- [ ] **Step 2: Run it to verify it fails**
  Run `npm test -- tests/event-seed.test.ts`; expect module-not-found for `../lib/event-seed-data`.

- [ ] **Step 3: Add `Event.published` and migration**
  Add `published Boolean @default(true)` to `prisma/schema.prisma` and a migration with `ALTER TABLE "Event" ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT true;`.

- [ ] **Step 4: Add seed data and seed script**
  Define truthful records in `lib/event-seed-data.ts`; add `prisma/seed.ts` that upserts by slug; add `"db:seed": "tsx prisma/seed.ts"` to `package.json`.

- [ ] **Step 5: Apply and verify data**
  Run `npx prisma migrate deploy`, `npx prisma generate`, `npm run db:seed`, and `npm test`; expect six published events and all tests green.

- [ ] **Step 6: Filter homepage query**
  In `app/page.tsx`, query `prisma.event.findMany({ where: { published: true }, orderBy: { createdAt: "asc" } }).catch(() => [])`.

- [ ] **Step 7: Commit**
  `git add` the task files and commit `feat: seed and publish confirmed events`.

### Task 2: Motion dependency and visual system

**Files:**
- Modify: `package.json`, `package-lock.json`, `app/globals.css`

**Interfaces:**
- Consumes: approved palette and component class names.
- Produces: GSAP dependency and scoped CSS classes consumed by Task 3/4.

- [ ] **Step 1: Add GSAP**
  Run `npm install gsap`; expect dependency in `package.json` and lockfile updated.

- [ ] **Step 2: Add scoped styles**
  Add `.landing-page`, `.landing-hero`, `.hero-object`, `.hero-ring`, `.landing-section`, `.landing-grid`, `.event-card`, `.landing-timeline`, `.nav-overlay`, `.landing-footer`, responsive rules, and reduced-motion overrides to `app/globals.css`.

- [ ] **Step 3: Verify**
  Run `npm run lint` and `npm run build`; expect no issues and successful compilation.

- [ ] **Step 4: Commit**
  Commit `feat: add landing visual system and gsap`.

### Task 3: Reusable navigation and motion components

**Files:**
- Create: `lib/home-content.ts`, `tests/home-content.test.ts`, `components/public/home-reveal.tsx`, `components/public/nav-overlay.tsx`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: Task 2 CSS and GSAP.
- Produces: `EVENT_DATE`, `INTRO_HEADLINE`, `FINAL_CTA_HEADLINE`, `TAGLINE`, `NAV_LINKS`, `FEATURED_EVENT_SLUGS`, `featuredEvents(events)`, `scheduleRows(events)`, `HomeReveal`, and `NavOverlay`.

- [ ] **Step 1: Write failing content test**
  Create `tests/home-content.test.ts` asserting exact date/headlines/tagline, six confirmed slugs, navigation hrefs excluding the later-removed About/Contact pages, featured digital slugs, and schedule rows derived only from name/duration/mode/participation type.

- [ ] **Step 2: Run it to verify it fails**
  Run `npm test -- tests/home-content.test.ts`; expect module-not-found.

- [ ] **Step 3: Implement content helpers**
  Add `lib/home-content.ts` with exact approved values and pure helpers that accept `{ name, slug, durationMinutes, mode, participationType }[]`.

- [ ] **Step 4: Implement motion wrapper**
  Add `components/public/home-reveal.tsx`; use `useEffect`, `gsap.context`, ScrollTrigger, `matchMedia("(prefers-reduced-motion: reduce)")`, and `ctx.revert()`.

- [ ] **Step 5: Implement overlay navigation**
  Add `components/public/nav-overlay.tsx`; accept `authHref` and `authLabel` props, render all required links, animate open/close with GSAP, close on Escape/link click, and revert context on unmount.

- [ ] **Step 6: Wire shared layout**
  Replace the static links in `app/layout.tsx` with the minimal navbar and `NavOverlay`; retain skip link and `#main-content`.

- [ ] **Step 7: Verify**
  Run `npm test` and `npm run lint`; expect all tests green and no lint issues. Start the app and confirm overlay links are present in HTML; About/Contact removal is verified by the later public-visual-redesign plan.

- [ ] **Step 8: Commit**
  Commit `feat: add animated public navigation and content helpers`.

### Task 4: Homepage sections and composition

**Files:**
- Create: `components/public/home-hero.tsx`, `components/public/home-intro.tsx`, `components/public/home-featured.tsx`, `components/public/home-event-grid.tsx`, `components/public/home-schedule.tsx`, `components/public/home-final-cta.tsx`, `components/public/home-footer.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: Task 1 events, Task 3 helpers/components, Task 2 CSS.
- Produces: composed `/` page with all seven required sections in order.

- [ ] **Step 1: Implement hero and intro**
  Add client `home-hero.tsx` with GSAP reveal and animated CSS object; add `home-intro.tsx` with exact approved headline. Use `EVENT_DATE`, `/register`, and `/events`.

- [ ] **Step 2: Implement featured and grid**
  Add `home-featured.tsx` using `featuredEvents()` and desktop-only GSAP pin; add `home-event-grid.tsx` using all published events and `/events/<slug>` links.

- [ ] **Step 3: Implement timeline, CTA, and footer**
  Add `home-schedule.tsx` using `scheduleRows()`, `home-final-cta.tsx` with exact headline, and `home-footer.tsx` with working public links.

- [ ] **Step 4: Compose homepage**
  Rewrite `app/page.tsx` to render `HomeHero`, `HomeIntro`, `HomeFeatured`, `HomeEventGrid`, `HomeSchedule`, `HomeFinalCta`, and `HomeFooter` in the required order.

- [ ] **Step 5: Verify rendered content**
  Start dev server and fetch `/`; expect date, both CTAs, exact headlines, six event names, `/events/<slug>` links, no About/Contact links, and section order.

- [ ] **Step 6: Commit**
  Commit `feat: implement cinematic landing page`.

### Task 5: Integration verification and documentation

**Files:**
- Modify: `tests/e2e.mjs`, `docs/runbook.md`

**Interfaces:**
- Consumes: all previous tasks.
- Produces: recorded verification evidence and accurate operator instructions.

- [ ] **Step 1: Add homepage E2E assertions**
  In `tests/e2e.mjs`, fetch `/` before seeding and assert date, exact headlines, six confirmed event names, detail links, CTA hrefs, and navigation hrefs.

- [ ] **Step 2: Document seed command**
  Add `npm run db:seed` to `docs/runbook.md` under setup.

- [ ] **Step 3: Run full validation**
  Run `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, and `openspec validate landing-page-refresh`; expect green results.

- [ ] **Step 4: Browser checks**
  Start app; inspect `/` at desktop and 390px mobile widths, with reduced motion emulated; expect animations, no horizontal overflow, and readable content.

- [ ] **Step 5: Commit**
  Commit `test: verify landing page refresh`.
