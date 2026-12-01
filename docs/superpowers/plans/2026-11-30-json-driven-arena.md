# JSON-Driven Arena Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Route each arena event to its own client, source playable content and marks from repo JSON, remove the admin authoring page, and add bounded fullscreen/inspect hardening.

**Architecture:** Add validated JSON fixtures and a seed step that replaces content for four canonical events only. Add a routing helper used by join, dashboard, and wrong-URL guards. Reject arena sessions for non-arena events, remove the admin authoring surface, and request fullscreen only on successful user-initiated entry.

**Tech Stack:** Next.js App Router, React client components, Prisma, Zod (existing), Tailwind classes, node:test.

**Spec:** `openspec/changes/json-driven-arena/specs/arena-experience/spec.md`; design: `openspec/changes/json-driven-arena/design.md`; short design: `docs/superpowers/specs/2026-11-30-json-driven-arena-design.md`.

## Global Constraints

- Only four arena events: `code-rush`, `bug-hunt`, `tech-quiz-arena`, `keyboard-ninjas`.
- UI Battle and Lackathon have no arena session and no arena entry.
- Seed replaces content only for those four events and uses stable `seed:<slug>:<kind>:<n>` IDs.
- Fixed scoring settings: `partialCreditMode: "ratio"`, `penaltyPerFailure: 2`, `quizNegativeMarking: 0`, `leaderboardVisible: true`.
- Typing keeps WPM/accuracy; no separate typing marks field.
- Hidden tests and quiz correct options stay server-side.
- Fullscreen is requested only after successful join/check-in; denial is non-blocking.
- Inspect deterrents are best-effort only; no false-positive auto-termination.
- No schema migration, new dependency, GSAP, auth/pass-code change, public event page change, or session lifecycle change.
- No browser smoke or live DB seed against the manual-test database without owner permission.
- Do not stage, commit, merge, or push work; leave changes unstaged for owner review.

## Review Focus

- A non-canonical or manually typed arena URL must not show the wrong game → routing helper test plus wrong-URL guard source test in Task 3.
- Seed replacement must not destroy non-arena events' content → fixture/seed test in Task 2.
- Failed login or bad pass code must not request fullscreen → hardening test in Task 5.
- DevTools deterrents must not break keyboard navigation or falsely terminate → hardening source/self-review in Task 5.
- Manual events must remain registrable but not playable → eligibility test in Task 4.

---

### Task 1: Arena content loader and fixtures

**Files:**
- Create: `lib/arena-content.ts`, `prisma/arena-content/code-rush.json`, `prisma/arena-content/bug-hunt.json`, `prisma/arena-content/tech-quiz-arena.json`, `prisma/arena-content/keyboard-ninjas.json`
- Test: `tests/arena-content.test.ts`

**Interfaces:**
- Consumes: existing Zod dependency and Node JSON parsing.
- Produces: `ARENA_CONTENT_SLUGS`, `loadArenaContent(slug: string): ArenaContent`; seeded shapes expose `mode`, optional `scoring`, and `challenges` / `questions` / `passages` arrays with marks where applicable.

- [ ] **Step 1: Write failing tests**
  Write `tests/arena-content.test.ts` asserting the four slugs load, invalid/missing slugs throw, code and quiz items carry `points`, hidden test cases are marked as hidden, and only four fixture files exist.

- [ ] **Step 2: Run tests to verify they fail**
  Run: `npx tsx --test tests/arena-content.test.ts`
  Expected: FAIL because loader and fixtures do not exist.

- [ ] **Step 3: Implement loader and fixtures**
  Add deterministic small test content with stable IDs. Validate with Zod. Keep content minimal but playable; do not add dependencies.

- [ ] **Step 4: Run tests to verify they pass**
  Run: `npx tsx --test tests/arena-content.test.ts && npm run lint`
  Expected: PASS and lint clean.

- [ ] **Step 5: Record evidence**
  Save the exact commands and outputs in the task record; leave changes unstaged.

### Task 2: Seed wiring

**Files:**
- Modify: `prisma/seed.ts`
- Test: `tests/arena-seed-content.test.ts`

**Interfaces:**
- Consumes: `loadArenaContent`, `ARENA_CONTENT_SLUGS` from Task 1.
- Produces: `seedArenaContent()` called unconditionally from `main()` after `seedEvents()`.

- [ ] **Step 1: Write failing tests**
  Write source/structure tests asserting `seedArenaContent` exists, is called from `main()`, deletes only content rows for the four event IDs, upserts stable IDs, replaces test cases, and upserts the four fixed scoring settings.

- [ ] **Step 2: Run tests to verify they fail**
  Run: `npx tsx --test tests/arena-seed-content.test.ts`
  Expected: FAIL because seed wiring does not exist.

- [ ] **Step 3: Implement seed replacement**
  Add `seedArenaContent()` using existing Prisma models. Do not touch sessions, participants, submissions, results, or arena-user gating.

- [ ] **Step 4: Run tests to verify they pass**
  Run: `npx tsx --test tests/arena-seed-content.test.ts && npm run lint`
  Expected: PASS and lint clean.

- [ ] **Step 5: Record evidence**
  Save exact commands and outputs; note that no live DB seed was run.

### Task 3: Routing and wrong-URL guards

**Files:**
- Create: `lib/arena-routing.ts`
- Modify: `app/join/page.tsx`, `app/dashboard/page.tsx`, `app/arena/[sessionId]/page.tsx`, `app/quiz/[sessionId]/page.tsx`, `app/typing/[sessionId]/page.tsx`
- Test: `tests/arena-routing.test.ts`

**Interfaces:**
- Consumes: session/event slug from existing pages.
- Produces: `arenaPathForEvent(slug: string, sessionId: string): string | null` and `isArenaEventSlug(slug: string): boolean`.

- [ ] **Step 1: Write failing tests**
  Write tests/ Source assertions for the slug-to-path map, both join/dashboard using the helper, and each arena page guarding mismatched slugs.

- [ ] **Step 2: Run tests to verify they fail**
  Run: `npx tsx --test tests/arena-routing.test.ts`
  Expected: FAIL because helper and guards do not exist.

- [ ] **Step 3: Implement routing and guards**
  Add the helper, use it for all arena entry points, and redirect wrong slug URLs in all three arena pages. Preserve auth, participant, and session-status checks.

- [ ] **Step 4: Run tests to verify they pass**
  Run: `npx tsx --test tests/arena-routing.test.ts && npm run lint && npm run build`
  Expected: PASS, lint clean, build succeeds.

- [ ] **Step 5: Record evidence**
  Save exact commands and outputs; leave changes unstaged.

### Task 4: Non-arena event eligibility and authoring removal

**Files:**
- Modify: `app/admin/sessions/page.tsx`, `app/admin/actions.ts`, `app/api/admin/sessions/route.ts`, `lib/admin-navigation.ts`
- Delete: `app/admin/challenges/page.tsx`
- Test: `tests/arena-eligibility.test.ts`, `tests/admin-challenges-ux.test.ts`, `tests/admin-theme.test.ts`, `tests/admin-navigation.test.ts`

**Interfaces:**
- Consumes: `isArenaEventSlug` from Task 3.
- Produces: admin session creation rejects UI Battle and Lackathon; no arena entry is offered for them; no Challenges nav/page remains.

- [ ] **Step 1: Write failing tests**
  Rewrite affected tests to assert rejection of non-arena session creation, no arena links for those events, deleted Challenges page, and no nav item.

- [ ] **Step 2: Run tests to verify they fail**
  Run: `npx tsx --test tests/arena-eligibility.test.ts tests/admin-challenges-ux.test.ts tests/admin-theme.test.ts tests/admin-navigation.test.ts`
  Expected: FAIL before implementation.

- [ ] **Step 3: Implement eligibility and removal**
  Add the slug guard to both admin session creation paths, remove arena entry for excluded events, delete the page, and remove the nav item. Leave backend authoring APIs/actions in place.

- [ ] **Step 4: Run tests to verify they pass**
  Run: the Task 4 focused command plus `npm run lint && npx tsc --noEmit && npm run build`.
  Expected: PASS and clean checks.

- [ ] **Step 5: Record evidence**
  Save exact commands and outputs; self-review that public event pages and registration are unchanged.

### Task 5: Fullscreen and inspect deterrents

**Files:**
- Create: `lib/arena-entry.ts`, `components/arena-entry-button.tsx`
- Modify: `app/join/page.tsx`, `app/dashboard/page.tsx`, `components/session-guard.tsx`
- Test: `tests/arena-hardening.test.ts`

**Interfaces:**
- Consumes: successful join response or dashboard participant action; router navigation.
- Produces: `requestFullscreenThenNavigate(router, href): Promise<void>` and `ArenaEntryButton({ href, children })`.

- [ ] **Step 1: Write failing tests**
  Assert fullscreen is requested only after successful join/check-in, denial still navigates, failures do not request it, and live arena has context-menu/shortcut deterrent markers without false-positive termination.

- [ ] **Step 2: Run tests to verify they fail**
  Run: `npx tsx --test tests/arena-hardening.test.ts`
  Expected: FAIL because helper/component/handlers do not exist.

- [ ] **Step 3: Implement hardening**
  Add the click-driven fullscreen helper/component, use it in join/dashboard success paths, and add best-effort deterrents inside `SessionGuard` live mode only.

- [ ] **Step 4: Run tests to verify they pass**
  Run: `npx tsx --test tests/arena-hardening.test.ts && npm run lint && npm run build`
  Expected: PASS, lint clean, build succeeds.

- [ ] **Step 5: Record evidence**
  Save exact commands and outputs; self-review keyboard navigation and accessibility.

### Task 6: Integration verification

**Files:** none.

- [ ] **Step 1: Run full verification**
  Run focused arena tests, `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm test`, and `openspec validate json-driven-arena --strict`. Record exact outputs. Record that browser smoke and live DB seed were skipped because the owner is manually testing.

- [ ] **Step 2: Review and record**
  Request a whole-change review, apply findings with evidence, attach the verdict, and leave all changes unstaged.

## Self-Review

Spec coverage: JSON content, routing, non-arena exclusion, authoring removal, fullscreen, deterrents, scoring safety, and verification are each owned by a task. Step scan: every step names one test or one implementation boundary. Type consistency: loader, routing helper, and fullscreen helper signatures match across tasks. Review Focus: each listed failure mode has a focused test. Proportion: the plan states decisions and interfaces without transcribing bodies.
