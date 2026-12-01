# Arena UX and Result Details Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the player/admin UX gaps reported after manual arena testing.

**Architecture:** A shared polling hook supplies session status to all arena timers and dashboard lists. Client components are updated in place with focused state guards. Result breakdowns are derived from existing attempts. No schema migration and no new dependency.

**Tech Stack:** Next.js 16 App Router, React 19, Prisma, TypeScript, node:test.

**Spec:** `openspec/changes/arena-ux-and-result-details/design.md` and the delta specs in `specs/**`.

## Global Constraints

- Keep every change unstaged; never commit, stage, merge, or push.
- Do not run browser automation; the owner performs manual smoke testing.
- No schema migration, new dependency, or global config change.
- Do not reintroduce `router.refresh()` on passive polling paths.
- All arena server pages keep their existing lobby/standby behavior.
- Pass `scripts/agentic-doctor.sh` readiness before implementation; it already reported READY.

## Review Focus

- In-flight poll overlapping the next tick → hook skips the tick and aborts on unmount (Task 1).
- Draft response arriving after user typing → edit guard prevents caret/code reset (Task 2).
- Exact passage completion with extra whitespace or paste → auto-submit fires only on exact match and paste is rejected (Task 4).
- Cross-player result access → detail page rejects non-owner and unpublished results (Task 7).
- Typing score missing in monitor → score cell shows a dash, not zero (Task 3).

---

### Task 1: Shared session status, timer, and final submit

- [x] 1.1 Owner: `arena-ux-implementer` (native). Dependencies: none. Affected files: `lib/use-session-status.ts`, `components/arena-timer.tsx`, `components/finish-arena.tsx`, `tests/arena-ux-fixes.test.ts`. Verification: `npx tsx --test tests/arena-ux-fixes.test.ts`; source test asserts 5s interval, abort/pending guards, no `router.refresh()`, and `Final Submit` label.
  - [ ] Step 1: Write a failing source-contract test naming the hook path, `SESSION_POLL_INTERVAL_MS = 5000`, `AbortController`, `pendingRef`, and the absence of `router.refresh()` in the hook/timer.
  - [ ] Step 2: Run it and confirm it fails because the hook does not exist.
  - [ ] Step 3: Create `lib/use-session-status.ts` exporting `useSessionStatus(sessionId, initialRemainingSeconds)` returning `{ status, remainingSeconds, participantStatus }`; poll `/api/sessions/${sessionId}` every 5s with abort and pending guards.
  - [ ] Step 4: Create `components/arena-timer.tsx` rendering the hook's `remainingSeconds` as `M:SS` and accepting `initialRemainingSeconds` plus `sessionId`.
  - [ ] Step 5: Change `components/finish-arena.tsx` label from `Finish Arena` to `Final Submit`, keep it mounted in all arenas, and add prominent styling when `ready`.
  - [ ] Step 6: Re-run the focused test and confirm it passes.

### Task 2: Monaco caret stability

- [x] 2.1 Owner: `arena-ux-implementer`. Dependencies: 1.1. Affected files: `components/arena-client.tsx`, `tests/arena-ux-fixes.test.ts`. Verification: focused test asserts `useMemo(() => rounds.flat(), [rounds])`, a `userEditedRef` guard in the restore `.then()`, and that the effect no longer depends on `challenges`.
  - [ ] Step 1: Add a failing source-contract test for the memoized dependency and edit guard.
  - [ ] Step 2: Run it and confirm it fails.
  - [ ] Step 3: Replace `const challenges = rounds.flat()` with `useMemo`, and change the restore effect to depend on `[sessionId, selectedId, challenges]` only through the memoized value.
  - [ ] Step 4: Set `userEditedRef.current = true` in the editor `onChange`; in the draft `.then()`, apply the draft/starter only when the user has not edited since the request started.
  - [ ] Step 5: Run the focused test and confirm it passes.

### Task 3: Control room all-participants table

- [x] 3.1 Owner: `arena-ux-implementer`. Dependencies: none. Affected files: `components/admin/session-control-room.tsx`, `tests/arena-ux-fixes.test.ts`. Verification: focused test asserts a combined rows array from all four buckets, score-descending sort, and a Status column.
  - [ ] Step 1: Add a failing source-contract test for `allParticipants`, sort by `score` desc then name, and `title="All participants"`.
  - [ ] Step 2: Run it and confirm it fails.
  - [ ] Step 3: Add a pure exported helper `allParticipantRows(participants)` returning the combined sorted rows; render a new `SessionTable title="All participants"` above the grouped tables with a Status column.
  - [ ] Step 4: Keep `suppressScore` behavior for Keyboard Ninjas so missing numeric score renders `—`.
  - [ ] Step 5: Run the focused test and confirm it passes.

### Task 4: Keyboard Ninjas UI and auto-submit

- [x] 4.1 Owner: `arena-ux-implementer`. Dependencies: 1.1. Affected files: `lib/typing-complete.ts`, `components/typing-client.tsx`, `tests/arena-ux-fixes.test.ts`. Verification: pure helper tests plus source checks for hidden input, centered text, `pointer-events-none`, paste prevention, and auto-submit.
  - [ ] Step 1: Write failing tests for `isTypingComplete(typed, passage)`: exact match true, trailing space false, partial false.
  - [ ] Step 2: Run them and confirm they fail because the helper is missing.
  - [ ] Step 3: Create `lib/typing-complete.ts` exporting `isTypingComplete`.
  - [ ] Step 4: Replace the visible textarea with an off-screen focusable input; enlarge/center the passage, remove wrapping overflow, add `pointer-events-none` to the passage area, and prevent paste.
  - [ ] Step 5: In `handleChange`, call `submit()` automatically when `isTypingComplete(value, passage.text)`; remove the manual `Submit Round` button.
  - [ ] Step 6: Re-focus the hidden input on round change and keep the three-round summary and shared `Final Submit`.
  - [ ] Step 7: Run the focused tests and confirm they pass.

### Task 5: Tech Quiz one-question layout

- [x] 5.1 Owner: `arena-ux-implementer`. Dependencies: 1.1. Affected files: `components/quiz-client.tsx`, `tests/arena-ux-fixes.test.ts`. Verification: focused test asserts a single active question, sidebar numbers/grouping, answered/current markers, and autosave retention.
  - [ ] Step 1: Add a failing source-contract test for `activeIndex`, `questionNumber`, `Round ${round}`, and absence of `currentRound.map`.
  - [ ] Step 2: Run it and confirm it fails.
  - [ ] Step 3: Replace round buttons and `currentRound.map` with one active question card and a sticky sidebar listing questions 1–45 grouped by round; clicking a number sets `activeIndex`.
  - [ ] Step 4: Keep `select()` autosave and make `Final Submit` available only when `unanswered === 0`.
  - [ ] Step 5: Run the focused test and confirm it passes.

### Task 6: Dashboard polling and result table

- [x] 6.1 Owner: `arena-ux-implementer`. Dependencies: 1.1. Affected files: `app/api/dashboard/arena-sessions/route.ts`, `components/dashboard-arena-list.tsx`, `app/dashboard/page.tsx`, `tests/arena-ux-fixes.test.ts`. Verification: focused test asserts the endpoint returns session id/status/event/participant status, the client polls every 5s, and My Results uses `<table>` with Details links.
  - [ ] Step 1: Add a failing source-contract test for the endpoint, poll interval, and dashboard table.
  - [ ] Step 2: Run it and confirm it fails.
  - [ ] Step 3: Create `GET /api/dashboard/arena-sessions` returning the player's waiting/live/paused arena sessions with participant status.
  - [ ] Step 4: Create `components/dashboard-arena-list.tsx` seeded by the server page and polling the endpoint every 5s; render Join/Enter buttons from the updated list.
  - [ ] Step 5: Replace the dashboard My Results card grid with a semantic table with Details links.
  - [ ] Step 6: Run the focused test and confirm it passes.

### Task 7: Result breakdown and detail pages

- [x] 7.1 Owner: `arena-ux-implementer`. Dependencies: 6.1. Affected files: `lib/result-details.ts`, `app/results/[id]/page.tsx`, `app/admin/results/[id]/page.tsx`, `tests/arena-ux-fixes.test.ts`. Verification: pure helper tests for code/quiz/typing breakdowns; source tests for owner/published checks; focused and full suites pass.
  - [ ] Step 1: Write failing tests for `buildResultBreakdown` with sample submissions, quiz attempt answers, and typing attempts.
  - [ ] Step 2: Run them and confirm they fail because the helper is missing.
  - [ ] Step 3: Create `lib/result-details.ts` exporting `buildResultBreakdown`, returning `{ challenges, quiz, typing }` rows derived from stored attempts.
  - [ ] Step 4: Create `app/results/[id]/page.tsx` that redirects unless the current player owns a published result; render summary and breakdown tables.
  - [ ] Step 5: Add the same breakdown table to `app/admin/results/[id]/page.tsx`.
  - [ ] Step 6: Run focused tests, then `npm test`, lint, typecheck, and build.

### Task 8: Integration verification

- [x] 8.1 Owner: `integration-verifier`. Dependencies: 1–7. Affected files: none. Verification: `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, `openspec validate arena-ux-and-result-details --strict`; record exact output and confirm `git diff --cached --stat` is empty.
  - [ ] Step 1: Run the focused suite and record pass/fail.
  - [ ] Step 2: Run the full suite, lint, typecheck, and build; record exact results.
  - [ ] Step 3: Run strict OpenSpec validation for this change.
  - [ ] Step 4: Confirm all changes remain unstaged and hand off for owner browser smoke.

## Workflow follow-up

- Archive after review, validation, and owner confirmation.
- Do not run `npm run db:seed` against a scored database without explicit owner approval.
