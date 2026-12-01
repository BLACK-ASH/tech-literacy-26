# Arena Testability Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the four manual-testing blockers: punitive fullscreen exit, missing local arena content, inline-only results review, and a one-passage plain-textarea typing client.

**Architecture:** Decouple fullscreen exit from incident/termination handling and replace it with a voluntary re-entry notice. Populate the running manual database once from the existing deterministic seed after a read-only safety precheck. Add a dedicated result details route with a one-result publish action, and rebuild Keyboard Ninjas around small pure round/feedback helpers while reusing the existing typing API.

**Tech Stack:** Next.js App Router, React client components, Prisma, Zod, Tailwind-style existing classes, node:test.

**Spec:** `openspec/changes/arena-testability-fixes/specs/fullscreen-session-safety/spec.md`, `openspec/changes/arena-testability-fixes/specs/result-review-publication/spec.md`, `openspec/changes/arena-testability-fixes/specs/typing-rounds/spec.md`; design: `openspec/changes/arena-testability-fixes/design.md`; short design: `docs/superpowers/specs/2026-11-30-arena-testability-fixes-design.md`.

## Global Constraints

- Leaving fullscreen MUST NOT report an incident, warn, terminate participation, change session status, or end the session.
- Keep blur, visibility, focus, heartbeat, and typed `EXIT` leave behavior intact.
- Seed only the running manual-test database, only once, and only after confirming there are no code submissions; do not rerun after scored sessions without explicit owner approval.
- Preserve results, submissions, participants, sessions, users, registrations, and all non-arena event content.
- Use the first three passages returned by `/api/arena/<sessionId>/typing`; do not invent passages or add a new scoring model.
- Hidden tests and quiz correct options stay server-side.
- Reuse existing typing submit, draft, result update, recompute, and audit paths; add only one per-result publish/unpublish action.
- No schema migration, new dependency, GSAP, auth/pass-code change, public event page change, registration change, or session lifecycle change.
- Do not run browser smoke against the owner's manual test flow; record it as skipped.
- Leave all changes unstaged; do not commit, stage, merge, or push.

## Review Focus

- **Player exits or re-enters fullscreen** → participation is unchanged; re-entry is voluntary and denial is explained. Test in Task 1 (`tests/arena-hardening.test.ts`).
- **Seed is considered after scores exist** → stop before mutating data if any Submission exists; verify counts before and after. Task 2 precheck/postcheck.
- **Administrator publishes or unpublishes one result** → only that result changes; other session results are untouched. Test in Task 3 (`tests/result-review-publication.test.ts`).
- **Unknown result id or invalid review form** → redirect or reject without creating/modifying results. Tests in Tasks 3 and 4.
- **Typing session has fewer than three passages or extra typed characters** → show unavailable state without placeholders and mark extra characters incorrect. Test in Task 5 (`tests/typing-rounds.test.ts`).

---

### Task 1: Fullscreen session safety

**Files:**
- Modify: `components/session-guard.tsx`
- Test: `tests/arena-hardening.test.ts`

**Interfaces:**
- Consumes: existing `SessionGuard({ sessionId, children })` behavior.
- Produces: fullscreen exit notice state with a user-initiated re-entry control; no new exported interface.

- [x] **Step 1: Write the failing tests**

  Update `tests/arena-hardening.test.ts` to assert:
  - the `fullscreenchange` exit path does not call `report("fullscreen-exit")` or `report("grace-expired")`;
  - the exit path does not start a 15s grace timer or call the exit API;
  - the exit path opens a notice saying participation continues, with an **Enter fullscreen** control and a dismiss action;
  - a denied or unsupported re-entry keeps the player in the arena and explains windowed testing can continue;
  - `visibilitychange`, `blur`, and typed `EXIT` behavior remain present and unchanged.

- [x] **Step 2: Run tests to verify they fail**

  Run: `npx tsx --test tests/arena-hardening.test.ts`
  Expected: FAIL because the current fullscreen handler still calls `leave()`.

- [x] **Step 3: Implement the non-punitive handler**

  In `components/session-guard.tsx`, remove fullscreen from the incident `leave()`/`comeBack()` path and add a separate fullscreen notice path. The re-entry button must call `document.documentElement.requestFullscreen?.()` from the click event, catch denial, and never report an incident.

- [x] **Step 4: Run tests and static checks**

  Run: `npx tsx --test tests/arena-hardening.test.ts && npm run lint && npx tsc --noEmit`
  Expected: all focused tests pass, lint clean, typecheck clean.

- [x] **Step 5: Review and record evidence**

  Self-review that only fullscreen behavior changed, blur/visibility/heartbeat/EXIT flow is intact, and no session lifecycle API was touched. Record RED/GREEN and command output. Do not commit.

### Task 2: Populate the manual-test database

**Files:**
- None in git. Data rows only in `arena-dryrun-db`.

**Interfaces:**
- Consumes: existing `npm run db:seed` and its `seedArenaContent()` step from the prior JSON arena change.
- Produces: deterministic content for the four arena events in the running manual-test database.

- [x] **Step 1: Run the read-only precheck**

  Run:
  ```bash
  docker exec arena-dryrun-db psql -U techliteracy -d techliteracy -c "SELECT (SELECT count(*) FROM \"Submission\") AS submissions, (SELECT count(*) FROM \"Result\") AS results;"
  ```
  Expected: submissions `0`. If submissions are greater than `0`, stop and ask the owner before any write.

- [x] **Step 2: Run the existing seed once**

  Run:
  ```bash
  DATABASE_URL='postgresql://techliteracy:techliteracy@localhost:55432/techliteracy?schema=public' npm run db:seed
  ```

- [x] **Step 3: Run the read-only postcheck**

  Run:
  ```bash
  docker exec arena-dryrun-db psql -U techliteracy -d techliteracy -c "SELECT e.slug, (SELECT count(*) FROM \"Challenge\" c WHERE c.\"eventId\"=e.id) AS challenges, (SELECT count(*) FROM \"QuizQuestion\" q WHERE q.\"eventId\"=e.id) AS questions, (SELECT count(*) FROM \"TypingPassage\" t WHERE t.\"eventId\"=e.id) AS passages, (SELECT count(*) FROM \"ScoringConfig\" sc WHERE sc.\"eventId\"=e.id) AS scoring FROM \"Event\" e WHERE e.slug IN ('code-rush','bug-hunt','tech-quiz-arena','keyboard-ninjas') ORDER BY e.slug;"
  docker exec arena-dryrun-db psql -U techliteracy -d techliteracy -c "SELECT (SELECT count(*) FROM \"Submission\") AS submissions, (SELECT count(*) FROM \"Result\") AS results;"
  ```
  Expected: each canonical event has its fixture content, submissions remain `0`, and the Result count matches the precheck.

- [x] **Step 4: Review and record evidence**

  Record exact SQL, seed command output, and before/after counts. Do not rerun the seed during integration verification. Do not commit.

### Task 3: One-result publish/unpublish action

**Files:**
- Modify: `app/admin/actions.ts`
- Test: `tests/result-review-publication.test.ts`

**Interfaces:**
- Consumes: existing `adminOrThrow()`, `auditLog()`, `revalidatePath()`, and `Result` model.
- Produces: `setResultPublishAction(formData: FormData): Promise<void>`.

- [x] **Step 1: Write the failing tests**

  Create `tests/result-review-publication.test.ts` asserting:
  - `setResultPublishAction` is exported from `app/admin/actions.ts`;
  - missing or unknown `id` is rejected without an update;
  - publish updates only that result to `status: "published"` with `reviewedBy`, `reviewedAt`, and `publishedAt` set;
  - unpublish updates only that result to `status: "reviewed"` with `publishedAt: null`;
  - an audit entry and `revalidatePath("/admin/results")` occur.

- [x] **Step 2: Run tests to verify they fail**

  Run: `npx tsx --test tests/result-review-publication.test.ts`
  Expected: FAIL because the action does not exist.

- [x] **Step 3: Implement the action**

  In `app/admin/actions.ts`, implement `setResultPublishAction(formData: FormData)` using `str(formData, "id")`, a publish flag from form data, a single-result `prisma.result.update`, an audit log, and revalidation. Reject invalid/missing ids with the same style as adjacent actions.

- [x] **Step 4: Run tests and lint**

  Run: `npx tsx --test tests/result-review-publication.test.ts && npm run lint`
  Expected: focused tests pass and lint clean.

- [x] **Step 5: Review and record evidence**

  Self-review that no `updateMany` is used and no other result in the session can be changed. Record RED/GREEN and lint output. Do not commit.

### Task 4: Result details page and list links

**Files:**
- Modify: `app/admin/results/page.tsx`
- Create: `app/admin/results/[id]/page.tsx`
- Test: `tests/result-review-publication.test.ts`

**Interfaces:**
- Consumes: `setResultPublishAction`, existing `updateResultAction`, existing `recomputeResultsAction`.
- Produces: `/admin/results/[id]` details route.

- [x] **Step 1: Write the failing tests**

  Extend `tests/result-review-publication.test.ts` to assert:
  - the final results list links each result to `/admin/results/${result.id}`;
  - the details route redirects unknown ids to `/admin/results`;
  - the details view renders player, event, session, score, rank, time, status, remarks, and publication state;
  - save, publish/unpublish, and recompute forms are present and post to the intended actions.

- [x] **Step 2: Run tests to verify they fail**

  Run: `npx tsx --test tests/result-review-publication.test.ts`
  Expected: FAIL because the details route and links do not exist.

- [x] **Step 3: Implement the details route and links**

  Add a details link to each final result row in `app/admin/results/page.tsx`. Create `app/admin/results/[id]/page.tsx` using the existing `requireAdmin()` guard, Prisma include pattern, and `redirect("/admin/results")` for missing results. Render explicit forms for `updateResultAction`, `setResultPublishAction`, and `recomputeResultsAction`.

- [x] **Step 4: Run tests and static checks**

  Run: `npx tsx --test tests/result-review-publication.test.ts && npm run lint && npx tsc --noEmit && npm run build`
  Expected: focused tests pass, lint/typecheck clean, build exit 0.

- [x] **Step 5: Review and record evidence**

  Self-review authorization, invalid-id handling, and that inline bulk publish/delete controls were not introduced. Record RED/GREEN/lint/typecheck/build output. Do not commit.

### Task 5: Three-round typing client

**Files:**
- Create: `lib/typing-rounds.ts`
- Modify: `components/typing-client.tsx`
- Test: `tests/typing-rounds.test.ts`

**Interfaces:**
- Consumes: existing `/api/arena/<sessionId>/typing`, `/typing/submit`, `/draft`, and `computeTypingMetrics`.
- Produces:
  - `firstTypingRounds<T extends { id: string; text: string; order: number }>(passages: readonly T[], limit = 3): T[]`
  - `typingStates(typed: string, target: string): TypingCharState[]`
  - `TypingCharState = "correct" | "incorrect" | "current" | "pending"`

- [x] **Step 1: Write the failing tests**

  Create `tests/typing-rounds.test.ts` asserting:
  - `firstTypingRounds` returns the first three passages in input order;
  - fewer than three passages are returned unchanged with no placeholders;
  - `typingStates` marks a matching prefix correct, a mismatch incorrect, the next expected character current, remaining characters pending, and extra typed characters incorrect;
  - source assertions for `components/typing-client.tsx` confirm an unavailable state, timer start on first input, live metrics, server metrics after submission, round advancement, final summary after round three, preserved draft save/restore, and submission through the existing endpoint.

- [x] **Step 2: Run tests to verify they fail**

  Run: `npx tsx --test tests/typing-rounds.test.ts`
  Expected: FAIL because the helper and client changes do not exist.

- [x] **Step 3: Implement helpers and client**

  Implement the two pure helpers in `lib/typing-rounds.ts`. Update `components/typing-client.tsx` to use `firstTypingRounds`, render character states, start the timer on first input, compute live metrics with existing `computeTypingMetrics`, submit each round through the existing endpoint, show server-returned metrics, advance rounds, and render a final summary after the third accepted submission. Keep the real textarea input and existing per-passage draft scopes for keyboard/accessibility compatibility.

- [x] **Step 4: Run tests and static checks**

  Run: `npx tsx --test tests/typing-rounds.test.ts && npm run lint && npx tsc --noEmit && npm run build`
  Expected: focused tests pass, lint/typecheck clean, build exit 0.

- [x] **Step 5: Review and record evidence**

  Self-review keyboard/accessibility behavior, that no automatic resubmission occurs, that no new scoring model was added, and that hidden tests/correct options are untouched. Record RED/GREEN/lint/typecheck/build output. Do not commit.

### Task 6: Integration verification

**Files:**
- None.

**Interfaces:**
- Consumes: outputs of Tasks 1-5.
- Produces: final verification evidence and review verdict.

- [x] **Step 1: Run focused and full verification**

  Run:
  ```bash
  npx tsx --test tests/arena-hardening.test.ts tests/result-review-publication.test.ts tests/typing-rounds.test.ts
  npm test
  npm run lint
  npx tsc --noEmit
  npm run build
  openspec validate arena-testability-fixes --strict
  ```
  Expected: all focused and full tests pass, lint/typecheck clean, build exit 0, OpenSpec strict validation valid.

- [x] **Step 2: Confirm the database was not mutated again**

  Run the same read-only Submission/Result and arena-content count queries from Task 2. Expected: counts match Task 2 postcheck.

- [x] **Step 3: Request whole-change review**

  Review the unstaged change against the specs, especially fullscreen non-punitive behavior, one-result publish isolation, and three-round typing behavior. Apply findings with evidence and re-run affected checks.

- [x] **Step 4: Record completion**

  Record that browser smoke was skipped because the owner is manually testing, attach the review verdict, and leave all changes unstaged. Do not commit, stage, merge, or push.
