# Fun Events Drop-In Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a standalone, registration-free CODEQUEST — Tech Treasure Relay invitation section to the landing page between the six main event sections and the schedule.

**Architecture:** Code-backed copy constants in `lib/home-content.ts` feed a new presentational server component that reuses `landing-section` and `HomeReveal`. `app/page.tsx` renders it unconditionally after `LackathonSection`; no database, schema, admin, or registration code is touched. An OpenSpec change records the requirement before implementation.

**Tech Stack:** Next.js 16.4.6, React 19.3, TypeScript, Tailwind 4, GSAP via `HomeReveal`, Node test runner via `tsx`, Prisma only for the existing page query.

**Spec:** `docs/superpowers/specs/2026-11-30-fun-events-drop-in-section-design.md`

## Global Constraints

- Placement: immediately after `LackathonSection` and before `HomeSchedule` in `app/page.tsx`.
- Exact copy constants: `FUN_EVENTS_EYEBROW = "NO REGISTRATION. JUST BE PRESENT."`, `FUN_EVENTS_HEADLINE = "CODEQUEST — TECH TREASURE RELAY"`, `FUN_EVENTS_BODY = "A team-based indoor treasure hunt in the computer lab. Find clues, decode puzzles and pass the relay to your teammates. No registration — just show up and join in."`, `FUN_EVENTS_NUDGE = "Bring your curiosity. Take a turn. Solve it together."`.
- No event names, times, venues, detail links, or registration controls in the new section.
- Reuse `landing-section` and `HomeReveal`; add no new CSS file or motion system.
- Every OpenSpec task names owner `opencode/big-pickle`, dependencies, affected files, and verification criteria.
- Environment gate already passed: `scripts/agentic-doctor.sh` → `READY`, exit `0`.

## Review Focus

- **Registration pressure:** section must not link to `/register` or imply sign-up; pinned by Task 2 unit test asserting no `/register` in rendered section.
- **Wrong placement:** section must sit between `event-lackathon` and `schedule`; pinned by Task 3 source-order test and Task 4 e2e order assertion.
- **Empty database:** invitation must render even with no published events; pinned by Task 2 test rendering the component with no event data.
- **Invented facts:** no facts beyond the updated `EVENTS_DETAILS.md` (duration, turn length, reporting time, or venue beyond the computer lab); pinned by Task 2 test asserting exact copy and no `/events/` link in the section.
- **Accessibility:** section has a labelled heading with matching `aria-labelledby` id; pinned by Task 2 test asserting `data-section="fun-events"` and `id="fun-events-title"`.

---

### Task 1: OpenSpec change and feature branch

**Files:**
- Create: `openspec/changes/fun-events-drop-in-section/proposal.md`
- Create: `openspec/changes/fun-events-drop-in-section/design.md`
- Create: `openspec/changes/fun-events-drop-in-section/tasks.md`
- Create: `openspec/changes/fun-events-drop-in-section/specs/public-website/spec.md`

**Interfaces:**
- Consumes: approved design at `docs/superpowers/specs/2026-11-30-fun-events-drop-in-section-design.md`.
- Produces: change id `fun-events-drop-in-section` used by validation commands and task records.

- [ ] **Step 1: Create the feature branch from the detached worktree HEAD**

Run: `git switch -c fun-events-drop-in-section`
Expected: `Switched to a new branch 'fun-events-drop-in-section'`.

- [ ] **Step 2: Write the four OpenSpec artifacts**

Write `proposal.md` with Why (visitors need to know CODEQUEST requires no registration), What Changes (one new homepage section, code-backed copy sourced from the updated `EVENTS_DETAILS.md`, no DB/auth/registration changes), acceptance criteria (exact placement, four messages present, no `/register` or `/events/` link in the section, no invented facts), Capabilities (`public-website` modified), and Impact (files listed in Global Constraints).

Write `specs/public-website/spec.md` as a delta with one ADDED requirement: the homepage SHALL include a `fun-events` section after the six event sections and before the schedule that names CODEQUEST — Tech Treasure Relay, gives grounded facts from `EVENTS_DETAILS.md`, states no registration is needed, presence is enough, and participation is encouraged; it SHALL NOT link to registration or event detail pages or invent event facts. Include scenarios for a visitor opening `/` and for an empty published-event catalogue.

Write `design.md` restating the chosen standalone-section approach, rejected alternatives, and the file ownership boundary.

Write `tasks.md` with three tasks matching Tasks 2–4 of this plan. Each line must name owner `opencode/big-pickle`, dependencies, affected files, and verification criteria (`npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, `openspec validate fun-events-drop-in-section` as applicable).

- [ ] **Step 3: Validate and commit the planning artifacts**

Run: `openspec validate fun-events-drop-in-section`
Expected: `valid`.
Run: `git add openspec/changes/fun-events-drop-in-section docs/superpowers/specs/2026-11-30-fun-events-drop-in-section-design.md docs/superpowers/plans/2026-11-30-fun-events-drop-in-section.md && git commit -m "docs: specify fun events drop-in section"`
Expected: one commit with only planning artifacts.

### Task 2: Copy constants and standalone section

**Files:**
- Create: `tests/home-fun-events.test.ts`
- Modify: `lib/home-content.ts` (append four exported constants)
- Create: `components/public/home-sections/fun-events-section.tsx`

**Interfaces:**
- Consumes: `HomeReveal` from `@/components/public/home-reveal` (`{ children: ReactNode; className?: string }`).
- Produces: `FunEventsSection()` component with no props, and four string constants from `lib/home-content.ts` used by Task 3.

- [ ] **Step 1: Write the failing test**

Create `tests/home-fun-events.test.ts` using `node:test`, `node:assert/strict`, `react`, and `react-dom/server`. Assert:
- `renderToStaticMarkup(createElement(FunEventsSection))` contains `data-section="fun-events"`, `id="fun-events-title"`, `aria-labelledby="fun-events-title"`, and all four exact copy strings from Global Constraints.
- The markup does not contain `href="/register"`, `href="/events/`, `Register`, or `Sign up`.
- `FUN_EVENTS_EYEBROW`, `FUN_EVENTS_HEADLINE`, `FUN_EVENTS_BODY`, `FUN_EVENTS_NUDGE` equal the exact Global Constraints values.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx tsx --test tests/home-fun-events.test.ts`
Expected: FAIL with module/export not found for the new component and constants.

- [ ] **Step 3: Implement the constants and component**

Append the four exact string constants to `lib/home-content.ts`. Create `components/public/home-sections/fun-events-section.tsx` exporting `FunEventsSection()` as a server component: a `<section data-section="fun-events" className="landing-section" aria-labelledby="fun-events-title">` wrapping `<HomeReveal>` with an eyebrow paragraph, an `<h2 id="fun-events-title">` headline, a body paragraph, and a nudge paragraph. Use `data-home-reveal-item` on those four elements so `HomeReveal` animates them. Use existing utility classes (for example `mx-auto max-w-4xl`, `text-center`, `text-accent-highlight`, `font-black`, `tracking-[-0.05em]`, `text-text-secondary`) and no links.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx tsx --test tests/home-fun-events.test.ts`
Expected: PASS (1 test).

- [ ] **Step 5: Commit**

Run: `git add tests/home-fun-events.test.ts lib/home-content.ts components/public/home-sections/fun-events-section.tsx && git commit -m "feat: add registration-free fun events section"`
Expected: one commit with the test, constants, and component.

### Task 3: Wire into the homepage and e2e order

**Files:**
- Modify: `tests/home-fun-events.test.ts` (append a source-order test)
- Modify: `app/page.tsx`
- Modify: `tests/e2e.mjs:54-57`

**Interfaces:**
- Consumes: `FunEventsSection` from Task 2.
- Produces: homepage section order `hero, intro, six event sections, fun-events, schedule, cta, footer`.

- [ ] **Step 1: Write the failing source-order test**

Append to `tests/home-fun-events.test.ts`: read `app/page.tsx` with `node:fs` and assert the index of `<FunEventsSection />` is greater than the index of `<LackathonSection` and less than the index of `<HomeSchedule`.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx tsx --test tests/home-fun-events.test.ts`
Expected: FAIL on the new order assertion because the component is not yet imported or rendered.

- [ ] **Step 3: Wire the section into `app/page.tsx`**

Import `FunEventsSection` from `@/components/public/home-sections/fun-events-section` and render `<FunEventsSection />` immediately after the `LackathonSection` line and before `<HomeSchedule events={events} />`. Do not add props or a database condition.

- [ ] **Step 4: Update the e2e expectation**

In `tests/e2e.mjs`, insert `"fun-events"` between `"event-lackathon"` and `"schedule"` in the expected `data-section` array, and add `"CODEQUEST — TECH TREASURE RELAY"` to the homepage copy list.

- [ ] **Step 5: Run the focused tests to verify they pass**

Run: `npx tsx --test tests/home-fun-events.test.ts tests/home-content.test.ts`
Expected: PASS with no failures.

- [ ] **Step 6: Commit**

Run: `git add app/page.tsx tests/e2e.mjs tests/home-fun-events.test.ts && git commit -m "feat: place fun events section after main events"`
Expected: one commit with wiring and tests.

### Task 4: Full validation and handoff

**Files:** none (validation only)

**Interfaces:**
- Consumes: commits from Tasks 1–3 on branch `fun-events-drop-in-section`.
- Produces: recorded validation evidence and a ready-for-review branch.

- [ ] **Step 1: Run unit tests, lint, and build**

Run: `npm test && npm run lint && npm run build`
Expected: all exit `0`; record the test count and build summary.

- [ ] **Step 2: Run e2e with a local server**

Start `PORT=3001 npm run dev` in the background, wait for `http://localhost:3001` to respond, then run `npm run test:e2e`. Expected: exit `0`, including the new section-order assertion. Stop the server afterwards.

- [ ] **Step 3: Re-run OpenSpec validation**

Run: `openspec validate fun-events-drop-in-section`
Expected: `valid`.

- [ ] **Step 4: Mark tasks complete with evidence and report**

Update `openspec/changes/fun-events-drop-in-section/tasks.md` with the exact commands and observed results, commit as `docs: record fun events section validation`, and report the branch name, worktree path, and validation evidence. Do not merge or push without explicit approval.
