# App Console Visual System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the arena, player dashboard, and admin console share the landing page's dark editorial visual system without adding animation or changing behavior.

**Architecture:** Add one global `styles/app-stage.css` that defines a stage shell and restyles generic UI primitives only inside `.app-stage`. Arena pages wrap their server/client trees in an event-accented stage shell; dashboard and admin get thin route layouts that apply the same shell. Existing components keep all state, handlers, APIs, timers, and mutations.

**Tech Stack:** Next.js 16 App Router, React, TypeScript, Tailwind CSS 4, CSS custom properties, existing `Card`/`Button`/`Input` primitives, existing Prisma/better-auth/session code.

**Spec:** `docs/superpowers/specs/2026-11-29-app-console-visual-system-design.md`; `openspec/changes/landing-page-refresh/specs/app-console/spec.md`.

## Global Constraints

- Palette is exactly `#0D0B12`, `#17131F`, `#7357FF`, `#A78BFA`, `#FFFFFF`, `#A9A2B8`.
- Use mono uppercase eyebrows, oversized editorial headings, hairline borders, event accents from `lib/event-design.ts`, and no rounded-card primary treatment inside `.app-stage`.
- No GSAP, ScrollTrigger, entrance choreography, decorative animation, or `@keyframes` in authenticated console styles or components.
- All existing arena timers, draft autosave, Monaco, run/submit, quiz autosave, typing scoring, guard behavior, dashboard forms/team actions, and admin mutations remain functional.
- No schema changes, new dependencies, About/Contact restoration, merge, push, or publish.
- Every authenticated screen must be readable at 390px with `document.documentElement.scrollWidth <= window.innerWidth`.
- Every task ends with a commit on `feature/landing-page-refresh`.

## Review Focus

- **Live arena controls after restyle** — a stage wrapper must not break editor, run, submit, quiz autosave, or typing input; Task 8.2 pins the API/handler strings and runs a seeded browser join.
- **Guard dialogs and exit confirmation** — warning/termination/exit dialogs must still appear and use stage styling; Task 8.2 pins `app-stage__dialog` and preserves `SessionGuard` behavior strings.
- **Dashboard and admin actions** — restyled wrappers must not disable forms, team actions, session controls, or admin mutations; Tasks 8.3 and 8.4 pin imports/action text and keep page logic untouched.
- **390px overflow** — stage panels, tables, and Monaco must stack or scroll inside panels; Tasks 8.1 and 8.6 check `scrollWidth <= innerWidth`.
- **Published-only detail access** — direct `/events/<slug>` requests must not expose unpublished records; Task 8.5 pins `published: true` in the loader.
- **Single skip-link target** — only one element may own `id="main-content"`; Task 8.5 pins one owner.

---

### Task 8.1: Shared app stage foundation

**Files:**
- Create: `styles/app-stage.css`
- Modify: `app/layout.tsx`
- Test: `tests/app-stage.test.ts`

**Interfaces:**
- Consumes: global tokens in `app/globals.css`.
- Produces: `.app-stage`, `.app-stage--arena`, `.app-stage--dashboard`, `.app-stage--admin`, `.app-stage__eyebrow`, `.app-stage__title`, `.app-stage__panel`, `.app-stage__chip`, `.app-stage__actions`, `.app-stage__dialog`, `.app-stage__art`, and CSS variable `--stage-accent`; stage-scoped overrides for `.rounded-lg`, `.rounded-md`, `h1`, `h2`, `button`, `input`, `textarea`, `select`, and `table`; no animation declarations.

- [ ] **Step 1: Write the failing foundation test**

Create `tests/app-stage.test.ts` using `readFileSync` to assert: `styles/app-stage.css` exists; it contains each class listed in Interfaces plus `--stage-accent`; it does not contain `animation:` or `@keyframes`; `app/layout.tsx` imports `@/styles/app-stage.css`; and `app/layout.tsx` keeps exactly one `id="main-content"`.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- tests/app-stage.test.ts`
Expected: FAIL because `styles/app-stage.css` and the test file's referenced artifact are missing.

- [ ] **Step 3: Implement the foundation stylesheet and import**

Create `styles/app-stage.css` with a dark grid/vignette backdrop, oversized type, mono eyebrows, square hairline panels, compact chips/action rows/dialogs, responsive single-column rules, and stage-scoped overrides of the generic primitives. Import it in `app/layout.tsx` after the public styles. Do not add animation and do not change the skip-link id in this task.

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- tests/app-stage.test.ts && npm run lint && npm run build`
Expected: PASS, no lint issues, successful build.

- [ ] **Step 5: Commit**

```bash
git add styles/app-stage.css app/layout.tsx tests/app-stage.test.ts
git commit -m "feat: add shared app stage visual system"
```

### Task 8.2: Arena flow stage

**Files:**
- Modify: `app/join/page.tsx`, `app/arena/[sessionId]/page.tsx`, `app/quiz/[sessionId]/page.tsx`, `app/typing/[sessionId]/page.tsx`, `components/arena-client.tsx`, `components/quiz-client.tsx`, `components/typing-client.tsx`, `components/session-guard.tsx`
- Test: `tests/arena-theme.test.ts`

**Interfaces:**
- Consumes: Task 8.1 `.app-stage`, `.app-stage--arena`, `.app-stage__panel`, `.app-stage__dialog`, `--stage-accent`; `getEventDesign` and `eventAccentStyle` from `lib/event-design.ts`.
- Produces: event-accented arena wrappers with preserved `SessionGuard` handling and unchanged client behavior.

- [ ] **Step 1: Write the failing arena theme test**

Create `tests/arena-theme.test.ts` using `readFileSync` to assert: `/join`, `/arena/[sessionId]`, `/quiz/[sessionId]`, and `/typing/[sessionId]` sources contain `app-stage--arena`; arena/quiz/typing pages select `slug: true` and call `getEventDesign`; no arena source imports `gsap`; `components/session-guard.tsx` contains `app-stage__dialog`; and the client sources still contain their behavior markers: `@monaco-editor/react`, `/api/arena/`, `registerDraftFlush`, `setInterval`, `Final Submit`, and the typing `textarea`.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- tests/arena-theme.test.ts`
Expected: FAIL because arena sources do not yet contain the stage wrapper and slug selection.

- [ ] **Step 3: Implement arena stage wrappers and guard dialog styling**

Wrap the return trees of the four arena pages in `<div className="app-stage app-stage--arena" style={stageStyle}>` where `stageStyle` is `eventAccentStyle(getEventDesign(session.event.slug))` when a design exists and `undefined` otherwise. Add mono eyebrow/title markup to waiting, ended, and error states. Replace client root/container styling with stage classes while keeping all logic identical. Add `app-stage__dialog` to both `SessionGuard` dialogs and keep the fixed leave control functional. Do not add animation.

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- tests/arena-theme.test.ts && npm run lint && npm run build`
Expected: PASS, no lint issues, successful build.

- [ ] **Step 5: Commit**

```bash
git add app/join/page.tsx 'app/arena/[sessionId]/page.tsx' 'app/quiz/[sessionId]/page.tsx' 'app/typing/[sessionId]/page.tsx' components/arena-client.tsx components/quiz-client.tsx components/typing-client.tsx components/session-guard.tsx tests/arena-theme.test.ts
git commit -m "feat: restyle arena flow with app stage"
```

### Task 8.3: Dashboard editorial console

**Files:**
- Create: `app/dashboard/layout.tsx`
- Modify: `app/dashboard/page.tsx`
- Test: `tests/dashboard-theme.test.ts`

**Interfaces:**
- Consumes: Task 8.1 `.app-stage--dashboard` and stage-scoped primitive overrides; `getEventDesign`/`eventAccentStyle` for registration rows.
- Produces: dashboard route shell and accent-marked registration rows with unchanged queries and actions.

- [ ] **Step 1: Write the failing dashboard theme test**

Create `tests/dashboard-theme.test.ts` using `readFileSync` to assert: `app/dashboard/layout.tsx` exists and renders `app-stage app-stage--dashboard`; `app/dashboard/page.tsx` still imports all six form/action components and contains `My Registrations`, `My Teams`, `Pending Invitations`, `Announcements`, and `My Results`; it uses `getEventDesign` and `eventAccentStyle`; and it does not import `gsap`.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- tests/dashboard-theme.test.ts`
Expected: FAIL because the dashboard layout and accent wiring do not exist.

- [ ] **Step 3: Implement dashboard shell and accent rows**

Create `app/dashboard/layout.tsx` wrapping children in `<div className="app-stage app-stage--dashboard">`. In `app/dashboard/page.tsx`, add the mono `PLAYER / DASHBOARD` eyebrow and oversized title, add a registration row `style={eventAccentStyle(getEventDesign(r.event.slug))}` when a design exists, and rely on stage CSS for panel/typography treatment. Do not change queries, props, form imports, links, or actions.

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- tests/dashboard-theme.test.ts && npm run lint && npm run build`
Expected: PASS, no lint issues, successful build.

- [ ] **Step 5: Commit**

```bash
git add app/dashboard/layout.tsx app/dashboard/page.tsx tests/dashboard-theme.test.ts
git commit -m "feat: restyle player dashboard as editorial console"
```

### Task 8.4: Admin console stage

**Files:**
- Create: `app/admin/layout.tsx`, `tests/admin-theme.test.ts`
- Modify: no admin page behavior files; CSS from Task 8.1 handles their primitives.

**Interfaces:**
- Consumes: Task 8.1 `.app-stage--admin` and stage-scoped overrides.
- Produces: one admin shell covering all ten `/admin/**` routes without touching page logic.

- [ ] **Step 1: Write the failing admin theme test**

Create `tests/admin-theme.test.ts` using `readFileSync` and `readdirSync` to assert: `app/admin/layout.tsx` exists and renders `app-stage app-stage--admin`; all ten known admin `page.tsx` files exist; no admin page imports `gsap`; and `styles/app-stage.css` contains `.app-stage--admin` plus a rule for `table`.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- tests/admin-theme.test.ts`
Expected: FAIL because `app/admin/layout.tsx` does not exist.

- [ ] **Step 3: Implement the admin layout**

Create `app/admin/layout.tsx` wrapping children in `<div className="app-stage app-stage--admin">`. Do not edit admin pages, authorization, data fetching, mutations, or session controls.

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- tests/admin-theme.test.ts && npm run lint && npm run build`
Expected: PASS, no lint issues, successful build.

- [ ] **Step 5: Commit**

```bash
git add app/admin/layout.tsx tests/admin-theme.test.ts
git commit -m "feat: apply app stage to admin console"
```

### Task 8.5: Review follow-ups

**Files:**
- Modify: `lib/event-page-data.ts`, `app/layout.tsx`, `app/page.tsx`, `components/public/events-index.tsx`, `openspec/changes/tech-literacy-day-platform/specs/public-website/spec.md`, `openspec/changes/tech-literacy-day-platform/tasks.md`, `docs/implementation-plan.md`, `.superpowers/sdd/2026-11-29-public-visual-redesign/progress.md`
- Test: `tests/review-followups.test.ts`

**Interfaces:**
- Consumes: all prior tasks and the whole-branch review findings.
- Produces: published-only detail loading, one skip-link target, reconciled documentation, and recorded rulings.

- [ ] **Step 1: Write the failing follow-up test**

Create `tests/review-followups.test.ts` using `readFileSync` to assert: `lib/event-page-data.ts` contains `published: true` in the event lookup; across `app/layout.tsx`, `app/page.tsx`, and `components/public/events-index.tsx`, the string `id="main-content"` occurs exactly once; the old baseline spec/task/implementation-plan files no longer promise `/about` or `/contact` as available routes; and the progress ledger contains rulings for mobile pinning, shared choreography, GSAP cleanup evidence, and this no-animation console decision.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- tests/review-followups.test.ts`
Expected: FAIL on unpublished lookup and duplicate `main-content` ids.

- [ ] **Step 3: Apply the follow-ups**

Change the detail loader to `findFirst({ where: { slug, published: true } })`. Keep `id="main-content"` on the root layout wrapper only and remove it from page `<main>` elements. Amend old documentation promises so About/Contact are marked removed by `landing-page-refresh`. Append ledger rulings: mobile pinning and shared per-side choreography are user-directed current behavior; GSAP cleanup evidence is accepted from the earlier screenshots and scoped-hook review; console screens intentionally add no animation.

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- tests/review-followups.test.ts && npm run test:e2e && openspec validate landing-page-refresh`
Expected: PASS, E2E passed, change valid.

- [ ] **Step 5: Commit**

```bash
git add lib/event-page-data.ts app/layout.tsx app/page.tsx components/public/events-index.tsx openspec/changes/tech-literacy-day-platform/specs/public-website/spec.md openspec/changes/tech-literacy-day-platform/tasks.md docs/implementation-plan.md .superpowers/sdd/2026-11-29-public-visual-redesign/progress.md tests/review-followups.test.ts
git commit -m "fix: close final review findings"
```

### Task 8.6: Full validation and browser evidence

**Files:** none.

**Interfaces:**
- Consumes: all tasks in Section 8.
- Produces: validation evidence and a clean branch ready for user-directed integration.

- [ ] **Step 1: Run full validation**

Run: `npm test && npm run lint && npm run build && npm run test:e2e && openspec validate landing-page-refresh`
Expected: all tests pass, no lint issues, successful build, E2E passed, change valid.

- [ ] **Step 2: Capture browser evidence**

Use a temporary Playwright script under `/tmp/opencode` with `createRequire("/home/ashif/Code/tech-literacy/")`. At 1440x900 and 390x844, check `/dashboard`, `/admin`, `/join`, and a seeded `/arena/<sessionId>` session. For each: capture screenshots, assert `document.documentElement.scrollWidth <= window.innerWidth`, collect console/page errors, and assert stage classes are present. For the arena, also assert the following markers are visible or present in the DOM: challenge title, editor or quiz/typing control, timer/status text, and action button.

- [ ] **Step 3: Report and integrate**

Record commands, outputs, and screenshot paths in the response. Confirm `git status --short --branch` is clean on `feature/landing-page-refresh`. Do not merge, push, or publish without a new user instruction.
