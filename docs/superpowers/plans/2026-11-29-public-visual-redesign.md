# Public Visual Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the generic public homepage and event detail template with six authored homepage event worlds and six individually designed event detail experiences while preserving all existing application behaviour.

**Architecture:** Add shared visual metadata, a scoped GSAP motion hook, six CSS/SVG art components, and six bespoke homepage section components. Replace the event detail template with a slug dispatcher and six authored detail components. Share only tokens, primitives, motion utilities, and data loading; never a generic event layout.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind 4, Prisma, GSAP/ScrollTrigger, Node test runner via `tsx`.

**Spec:** `openspec/changes/landing-page-refresh/specs/public-website/spec.md`; design: `docs/superpowers/specs/2026-11-29-public-visual-redesign-design.md`.

## Global Constraints

- Branch is `feature/landing-page-refresh`; do not switch to `main`, reset, or discard work.
- Date is exactly `2 December 2026` from `EVENTS_DETAILS.md`.
- Event order is exactly: Code Rush, Bug Hunt, Tech Quiz Arena, Keyboard Ninjas, UI Battle, Hackathon — Lackathon.
- Confirmed slugs are exactly: `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`, `ui-battle`, `lackathon`.
- Approved taglines: `Think fast. Write code. Beat the clock.`; `Find the problem. Fix the code. Prove your skills.`; `Test your technical knowledge under pressure.`; `Speed, precision and accuracy. Every keystroke counts.`; `Turn creativity into an interface.`; `Build an idea. Create a solution. Present your innovation.`
- Palette: foundation `#0D0B12`, surface `#17131F`, brand `#7357FF`, light violet `#A78BFA`, white `#FFFFFF`, muted `#A9A2B8`.
- Event accents: `#66E0FF`, `#FF6B8A`, `#FFC857`, `#4DE3C1`, `#FF7AC6`, `#8FB8FF`.
- Intro headline: `ONE DAY. SIX CHALLENGES. ENDLESS POSSIBILITIES.`; final CTA: `YOUR NEXT CHALLENGE STARTS HERE.`; tagline: `EXPLORE. BUILD. COMPETE.`
- No invented dates, times, venues, sponsors, statistics, testimonials, rules, or scoring formulas.
- No new dependency. GSAP is already installed.
- Keep auth, dashboard, admin, Arena, registration, and `/events/<slug>` URLs functional. About and Contact are removed by Tasks 7.1–7.2.
- No merge, push, or publish.

## Review Focus

- Fresh visual review of `/` at 1440px and 390px — six distinct near-fullscreen sections must be visible, not a featured subset plus card grid; verified by Playwright full-page/section screenshots and DOM section order.
- All six `/events/<slug>` pages — each must use a distinct layout and show database facts and registration entry points; verified by E2E route assertions and Playwright screenshots.
- Reduced motion — all content readable, non-essential motion disabled; verified by emulated reduced-motion screenshots and computed animation checks.
- Mobile overflow — no horizontal scroll at 390px; verified by Playwright `scrollWidth <= clientWidth`.
- GSAP cleanup and console errors — no errors after navigating away; verified by Playwright console listener and scoped hook review.

## Builder-check resolutions

- Amend `landing-page-refresh` in place; do not create a new OpenSpec change.
- Use temporary Playwright scripts under `/tmp/opencode`; do not add a committed Playwright dependency.
- With partial published data, render only available events and keep canonical numbers 01–06; never renumber or invent placeholder records.
- Preserve registration, unregistration, the Lackathon team-management link, and conditional venue/schedule fields on detail pages. Related-event links are optional.

---

### Task 4.1: Event visual metadata

**Files:**
- Create: `lib/event-design.ts`
- Test: `tests/event-design.test.ts`

**Interfaces:**
- Consumes: confirmed slugs from `lib/event-seed-data.ts` and approved taglines from `DESIGN.md`.
- Produces: `EventDesign`, `EVENT_DESIGNS`, `getEventDesign(slug)`, and `eventAccentStyle(design)` returning a React CSS custom-property object with `--event-accent` and `--event-accent-soft`.

- [ ] **Step 1: Write the failing metadata test**
  Create `tests/event-design.test.ts` asserting six designs in approved order, exact approved taglines, unique accent colours, unique `art` keys, unique `detail` keys, and numbers `01`–`06`.

- [ ] **Step 2: Run it to verify it fails**
  Run `npm test -- tests/event-design.test.ts`; expected: missing module `../lib/event-design`.

- [ ] **Step 3: Implement `lib/event-design.ts`**
  Export the six metadata records, a slug lookup, and `eventAccentStyle`. Store only visual metadata and approved editorial taglines; no operational event facts.

- [ ] **Step 4: Run the test to verify it passes**
  Run `npm test -- tests/event-design.test.ts`; expected: 1 passing test.

- [ ] **Step 5: Commit**
  Commit `feat: define event visual identities`.

### Task 4.2: Motion hook and artwork system

**Files:**
- Create: `components/public/motion/use-scoped-motion.ts`
- Create: `components/public/event-art/code-rush-art.tsx`, `bug-hunt-art.tsx`, `quiz-arena-art.tsx`, `keyboard-ninjas-art.tsx`, `ui-battle-art.tsx`, `lackathon-art.tsx`
- Create: `styles/event-worlds.css`
- Modify: `app/layout.tsx`
- Test: `tests/event-art.test.ts`

**Interfaces:**
- Consumes: `EventDesign` from Task 4.1.
- Produces: `useScopedMotion<T extends HTMLElement>(ref: RefObject<T | null>, setup: (media: gsap.MatchMedia) => void): void`; six art components with `{ className?: string; variant?: "home" | "detail" }` props, each rendering a root with `data-art="<slug>"`.

- [ ] **Step 1: Write the failing art test**
  Create `tests/event-art.test.ts` using `renderToStaticMarkup` and `createElement` to assert six distinct `data-art` roots and that each contains an `<svg>` with `aria-hidden="true"`.

- [ ] **Step 2: Run it to verify it fails**
  Run `npm test -- tests/event-art.test.ts`; expected: missing modules.

- [ ] **Step 3: Implement the motion hook**
  In `components/public/motion/use-scoped-motion.ts`, register ScrollTrigger, keep the latest setup in a ref, create a `gsap.context` scoped to the element, invoke setup with `gsap.matchMedia()`, and revert context on unmount.

- [ ] **Step 4: Implement six art components**
  Build custom CSS/SVG compositions with no external images: terminal rails, investigation board, signal studio, key trail, interface canvas, and blueprint prototype. Artwork is decorative and `aria-hidden`.

- [ ] **Step 5: Add scoped event-world styles**
  Add `styles/event-worlds.css` with `.event-world`, per-event classes, event accent custom properties, responsive composition rules, and reduced-motion overrides. Import it in `app/layout.tsx` after `./globals.css`.

- [ ] **Step 6: Run the test and lint**
  Run `npm test -- tests/event-art.test.ts && npm run lint`; expected: passing test and no lint issues.

- [ ] **Step 7: Commit**
  Commit `feat: add authored event artwork and motion utility`.

### Task 4.3: Homepage composition replacement

**Files:**
- Create: `components/public/home-sections/code-rush-section.tsx`, `bug-hunt-section.tsx`, `quiz-arena-section.tsx`, `keyboard-ninjas-section.tsx`, `ui-battle-section.tsx`, `lackathon-section.tsx`
- Modify: `components/public/home-hero.tsx`, `components/public/home-intro.tsx`, `components/public/home-schedule.tsx`, `components/public/home-final-cta.tsx`, `components/public/home-footer.tsx`, `app/page.tsx`
- Delete: `components/public/home-featured.tsx`, `components/public/home-event-grid.tsx`
- Test: `tests/home-sections.test.ts`

**Interfaces:**
- Consumes: published events from Prisma, `HomeEvent` from `lib/home-content.ts`, `EventDesign` from Task 4.1, art components and motion hook from Task 4.2.
- Produces: homepage section order `hero,intro,event-code-rush,event-bug-hunt,event-tech-quiz-arena,event-keyboard-ninjas,event-ui-battle,event-lackathon,schedule,cta,footer`. Each event section accepts `{ event: HomeEvent }` and renders `data-section="event-<slug>"`, a numbered title, approved tagline, event facts, `/events/<slug>` CTA, and bespoke art.

- [ ] **Step 1: Rewrite the failing homepage section test**
  Replace `tests/home-sections.test.ts` to render the six event section components with `CONFIRMED_EVENTS` fixtures. Assert each section's `data-section`, event name, approved tagline, duration text, participation/mode text, and `href="/events/<slug>"`; assert no `View Details` grid card marker remains.

- [ ] **Step 2: Run it to verify it fails**
  Run `npm test -- tests/home-sections.test.ts`; expected: missing section modules.

- [ ] **Step 3: Rewrite hero and introduction**
  Replace hero rings/blob with a typographic opening frame (`TLD.` watermark, scan line, exact date, Register Now/Explore Events CTAs) and rewrite the introduction as an editorial manifesto without discipline pills. Use `useScopedMotion` for hero reveal and scan motion.

- [ ] **Step 4: Implement six event sections**
  Create six bespoke components with different DOM structures and GSAP choreographies: code acceleration, scanning fragments, signal pulse, key cascade, layered interface alignment, and blueprint drawing. Each uses its event art component and `eventAccentStyle`.

- [ ] **Step 5: Polish schedule, CTA, and footer and compose the page**
  Refine schedule into a typographic event ledger without inventing times; keep approved final CTA and working footer links. Rewrite `app/page.tsx` to compose hero, introduction, six sections, schedule, CTA, and footer only.

- [ ] **Step 6: Remove obsolete components**
  Delete `home-featured.tsx` and `home-event-grid.tsx` after confirming no imports remain.

- [ ] **Step 7: Verify**
  Run `npm test -- tests/home-sections.test.ts && npm run lint && npm run build`; expected: passing test, no lint issues, successful build.

- [ ] **Step 8: Commit**
  Commit `feat: replace homepage with six event worlds`.

### Task 4.4: Homepage E2E assertions

**Files:**
- Modify: `tests/e2e.mjs`

**Interfaces:**
- Consumes: homepage from Task 4.3.
- Produces: E2E assertions for the new section order and all six detail links.

- [ ] **Step 1: Update the failing E2E assertion**
  Change expected `data-section` order from `["hero","intro","featured","events","schedule","cta","footer"]` to `["hero","intro","event-code-rush","event-bug-hunt","event-tech-quiz-arena","event-keyboard-ninjas","event-ui-battle","event-lackathon","schedule","cta","footer"]`.

- [ ] **Step 2: Run it to verify it fails**
  Run `npm run test:e2e` against the running dev server; expected: section-order assertion failure.

- [ ] **Step 3: Strengthen assertions**
  In the same homepage block, assert all six event names, six `/events/<slug>` links, approved copy, and that no About/Contact links remain. Remove any assertion tied to the old featured/grid arrangement.

- [ ] **Step 4: Verify**
  Restart the dev server and run `npm run test:e2e`; expected: `E2E passed: ...` with homepage included.

- [ ] **Step 5: Commit**
  Commit `test: assert six homepage event worlds`.

### Task 5.1: Event detail data loader and components

**Files:**
- Create: `lib/event-page-data.ts`
- Create: `components/event-details/event-fact.tsx`
- Create: `components/event-details/code-rush-detail.tsx`, `bug-hunt-detail.tsx`, `quiz-arena-detail.tsx`, `keyboard-ninjas-detail.tsx`, `ui-battle-detail.tsx`, `lackathon-detail.tsx`
- Create: `styles/event-details.css`
- Modify: `app/layout.tsx`
- Test: `tests/event-page-data.test.ts` if needed for pure helpers; route verification via E2E/Playwright

**Interfaces:**
- Consumes: Prisma `Event`, `EventRegistration`, `Announcement`; `getSession`, `getOrCreatePlayerProfile`, `AuthUser`; `EventRegistration` client button.
- Produces: `EventDetailData = { event: EventDetailEvent; authenticated: boolean; registered: boolean; announcements: EventAnnouncement[] }`; `getEventDetailData(slug: string): Promise<EventDetailData | null>`. Dates are ISO strings. Each detail component accepts `{ data: EventDetailData }`, renders `data-detail="<slug>"`, uses `useScopedMotion`, and embeds `EventRegistration`.

- [ ] **Step 1: Write failing E2E detail assertions first**
  In `tests/e2e.mjs`, add a loop over six slugs asserting `/events/<slug>` returns 200 and contains `data-detail="<slug>"`, the event name, `Login to register`, at least one duration string, and the database description.

- [ ] **Step 2: Run it to verify it fails**
  Restart the dev server and run `npm run test:e2e`; expected: detail assertion failure because `data-detail` is absent.

- [ ] **Step 3: Implement the shared server loader**
  `getEventDetailData` loads the published event by slug, event announcements, session, player profile, and active registration; returns null when the event is missing; converts dates to ISO strings and catches only auth/profile lookup failures.

- [ ] **Step 4: Implement six authored detail components**
  Each component uses a distinct arrangement and typography while displaying all operational facts from `data.event`, registration state via `EventRegistration`, login CTA when unauthenticated, and announcements. Lackathon includes the existing `/dashboard/teams` team link. No component uses a shared page shell.

- [ ] **Step 5: Add scoped detail styles**
  Add `styles/event-details.css` with distinct per-event layout classes, responsive rules, and reduced-motion overrides. Import it in `app/layout.tsx` after `styles/event-worlds.css`.

- [ ] **Step 6: Verify**
  Run `npm run lint && npm run build`, then `npm run test:e2e`; expected: detail assertions pass and no registration behaviour regressions.

- [ ] **Step 7: Commit**
  Commit `feat: design six event detail experiences`.

### Task 5.2: Event detail dispatcher

**Files:**
- Modify: `app/events/[slug]/page.tsx`
- Create: `components/event-details/event-detail-fallback.tsx`

**Interfaces:**
- Consumes: `getEventDetailData`, `getEventDesign`, and six detail components from Task 5.1.
- Produces: slug-specific detail rendering with a minimal fallback for non-confirmed events.

- [ ] **Step 1: Verify the current dispatcher still uses the generic template**
  Read `app/events/[slug]/page.tsx`; expected: current `Card` stack. No test change needed because Task 5.1 E2E already pins the desired output.

- [ ] **Step 2: Implement the dispatcher**
  Load data once, call `notFound()` when missing, switch on the six confirmed slugs, and render the matching authored component; render the minimal fallback otherwise.

- [ ] **Step 3: Verify**
  Run `npm run lint && npm run build && npm run test:e2e`; expected: all six detail routes pass and unknown slug handling remains 404.

- [ ] **Step 4: Commit**
  Commit `refactor: dispatch event detail designs by slug`.

### Task 5.3: Documentation and OpenSpec coherence

**Files:**
- Modify: `docs/runbook.md`
- Modify: `openspec/changes/landing-page-refresh/tasks.md`

**Interfaces:**
- Consumes: completed Tasks 4.1–5.2.
- Produces: verified OpenSpec task checkboxes and accurate operator notes.

- [ ] **Step 1: Update OpenSpec tasks**
  Mark tasks 4.1–5.2 complete only after their verification evidence is observed.

- [ ] **Step 2: Document visual prerequisites**
  Add a short runbook note that `npm run db:seed` publishes the six events required by the public visual sections and that the visual system uses no external image assets.

- [ ] **Step 3: Verify OpenSpec**
  Run `openspec validate landing-page-refresh`; expected: valid.

- [ ] **Step 4: Commit**
  Commit `docs: record visual redesign verification`.

### Task 6.1: Visual verification

**Files:** none (temporary scripts under `/tmp/opencode` only)

**Interfaces:**
- Consumes: running app at `http://localhost:3001`.
- Produces: screenshots, console-error report, overflow measurements, reduced-motion checks, and cleanup verification.

- [ ] **Step 1: Start the app**
  Start PostgreSQL if needed, run `npx prisma migrate deploy && npm run db:seed`, then start `PORT=3001 BETTER_AUTH_URL=http://localhost:3001 NEXT_PUBLIC_APP_URL=http://localhost:3001 npm run dev`.

- [ ] **Step 2: Capture desktop and mobile screenshots**
  Use Playwright to capture full-page and section screenshots of `/` and all six detail pages at 1440x900 and 390x844. Save under `/tmp/opencode/visual-redesign/`.

- [ ] **Step 3: Visually inspect and fix**
  Inspect the rendered screenshots for typography, spacing, composition, artwork, contrast, and obvious layout problems. Fix issues and recapture affected pages.

- [ ] **Step 4: Verify behaviour**
  In Playwright, assert no console errors, no horizontal overflow at 390px, reduced-motion content visibility, animation activity on desktop scroll, and no lingering ScrollTriggers after navigating away.

- [ ] **Step 5: Commit fixes if any**
  Commit any visual fixes with `fix: refine public visual redesign`.

### Task 6.2: Final validation

**Files:** none

**Interfaces:**
- Consumes: all previous tasks.
- Produces: final evidence for completion report.

- [ ] **Step 1: Run the full suite**
  Run `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, and `openspec validate landing-page-refresh`.

- [ ] **Step 2: Confirm clean state**
  Confirm the working tree is clean and record the branch/commits.

- [ ] **Step 3: Report honestly**
  Report changed pages/components, visual verification results, test results, commits, and any limitation if screenshot review was not possible.

### Task 7.1: Editorial events index

**Files:**
- Create: `tests/events-index.test.ts`, `styles/events-index.css`
- Modify: `app/events/page.tsx`, `app/layout.tsx`

**Interfaces:**
- Consumes: published Prisma `Event` records, `EVENT_DESIGNS`, `getEventDesign`, `eventAccentStyle`, `formatDuration`, and the six `components/public/event-art/*` exports.
- Produces: `/events` with `data-page="events-index"`, `.events-index__hero`, and six canonical rows `data-event-row="<slug>"`; absent rows omit their art.

- [ ] **Step 1: Write the failing index test**
  Create `tests/events-index.test.ts` rendering the index component with `CONFIRMED_EVENTS`; assert hero copy, canonical order, six `data-event-row` values, event names, descriptions, accents, `data-art` values, `formatDuration`, and `/events/<slug>` links.

- [ ] **Step 2: Run it to verify it fails**
  Run `npm test -- tests/events-index.test.ts`; expected: missing events index component/module.

- [ ] **Step 3: Implement the index**
  Create a server-renderable `EventsIndex` component in `app/events/page.tsx` or `components/public/events-index.tsx` that maps canonical designs to the existing art components, renders only published events, and uses CSS-only slide-in motion. Add `styles/events-index.css` and import it in `app/layout.tsx`.

- [ ] **Step 4: Run tests, lint, and build**
  Run `npm test -- tests/events-index.test.ts && npm run lint && npm run build`; expected: pass with no issues.

- [ ] **Step 5: Verify rendered page**
  Use Playwright at 1440x900 and 390x844 to assert hero/row visibility, no console errors, and no horizontal overflow; capture screenshots under `/tmp/opencode/events-index/`.

- [ ] **Step 6: Commit**
  Commit `feat: redesign events index as editorial program`.

### Task 7.2: Remove About and Contact

**Files:**
- Delete: `app/about/page.tsx`, `app/contact/page.tsx`
- Modify: `lib/home-content.ts`, `tests/home-content.test.ts`, `tests/e2e.mjs`, documentation, OpenSpec artifacts

**Interfaces:**
- Consumes: Task 7.1 index.
- Produces: public navigation without About/Contact and 404 responses for both routes.

- [ ] **Step 1: Write the failing removal assertions**
  Update `tests/home-content.test.ts` to assert `NAV_LINKS` excludes `/about` and `/contact`; update `tests/e2e.mjs` to assert both routes return 404 and are absent from homepage HTML.

- [ ] **Step 2: Run them to verify they fail**
  Run `npm test -- tests/home-content.test.ts && npm run test:e2e`; expected: nav assertion fails and E2E still sees 200/about-contact links.

- [ ] **Step 3: Remove routes and references**
  Delete the two route files, remove their nav entries, update E2E/docs/OpenSpec/plan text, and keep all other public routes intact.

- [ ] **Step 4: Run full validation**
  Run `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, and `openspec validate landing-page-refresh`; expected: all pass.

- [ ] **Step 5: Commit**
  Commit `refactor: remove about and contact pages`.
