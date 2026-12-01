# Design

## Context

See `proposal.md` for the observed manual-testing blockers and `docs/superpowers/specs/2026-11-30-arena-testability-fixes-design.md` for the approved short design. The current arena already has event routing, JSON fixtures, a deterministic seed step, live run/submit endpoints, and exercise capture in `SessionGuard`. The local manual-test database has zero arena content rows, so run/submit and typing have nothing to load; one ended Code Rush result exists and must be preserved. Results are edited and published only from grouped inline forms on `/admin/results`, and Keyboard Ninjas uses a plain textarea with one passage at a time. No published capability spec exists for these behaviors; this change introduces three new capability deltas.

The repository continues to use its existing Next.js App Router, React client components, Prisma, Zod, and node:test stack. No stack decision is introduced by this change.

## Goals / Non-Goals

**Goals:**

- Make fullscreen exit informational only, with a user-initiated re-entry control and no incident, warning, termination, session-state change, or participation loss.
- Populate the running manual-test database once from the existing `npm run db:seed` fixtures for the four canonical arena events, while preserving results, submissions, participants, sessions, users, and registrations.
- Add a dedicated `/admin/results/[id]` review view with links from the results list, one-result save/publish/unpublish, and session recompute.
- Make Keyboard Ninjas a three-round typing client using the first three passages from the existing typing API, with live character feedback, timer, WPM, accuracy, and a final summary.

**Non-Goals:**

- Reliably locking fullscreen, blocking browser Escape, or automatically re-entering fullscreen.
- Automatic disqualification or ending a session because a player left fullscreen.
- A new seed mechanism, schema migration, dependency, GSAP addition, auth/pass-code change, public event page change, registration change, or session lifecycle change.
- Destructive reseeding after scored sessions, result deletion, bulk-publish redesign, or a new typing scoring model.

## Decisions

### Fullscreen exit becomes a non-punitive notice

Replace only the fullscreen-specific `leave()` path in `components/session-guard.tsx` with a notice state that offers an **Enter fullscreen** button and a dismiss action. Keep the existing typed `EXIT` flow as the only explicit way to end participation, and keep blur/visibility/focus handling unchanged.

Alternative considered: try to trap the player in fullscreen or auto-re-enter after exit. Rejected because browser Escape and fullscreen exit cannot be reliably intercepted; automatic re-entry would fight user control and would still not be a security boundary.

### Use the existing seed once, before scored sessions

Run the existing `npm run db:seed` against the manual-test database after a read-only precheck confirms there are no code submissions. The seed already replaces only challenge, quiz-question, typing-passage, and scoring rows for `code-rush`, `bug-hunt`, `tech-quiz-arena`, and `keyboard-ninjas`; it preserves results, submissions, participants, sessions, users, and registrations. Verify content counts after seeding with read-only SQL.

Alternative considered: add a new non-destructive seed command. Rejected because the current database has no content and no code submissions, so the existing fixture path is sufficient; a new mechanism would add code for a one-time local test setup.

### Result review uses one dedicated details route

Link each final result row on `/admin/results` to `/admin/results/[id]`. The details page fetches one result with participant, player, session, and event data, renders score/rank/timing/status/remarks/publication state, and reuses `updateResultAction` for save. Add `setResultPublishAction(formData: FormData)` to publish or unpublish exactly one result with audit metadata. Keep session recompute on the details page through the existing `recomputeResultsAction`; its update is keyed by `sessionId + participantId`, so the result id remains stable.

Alternative considered: keep only inline list editing and add a per-row publish toggle. Rejected because the owner explicitly wants a separate details page to inspect before publishing. Deleting results or changing bulk publish is out of scope.

### Typing uses a small pure helper plus the existing client

Add `lib/typing-rounds.ts` with `firstTypingRounds<T extends { id: string; text: string; order: number }>(passages: readonly T[], limit = 3): T[]` and `typingStates(typed: string, target: string): TypingCharState[]`, where `TypingCharState = "correct" | "incorrect" | "current" | "pending"`. `components/typing-client.tsx` consumes those helpers, preserves the existing textarea input for accessibility and drafts, starts the timer on first input, renders live character states plus live WPM/accuracy via existing `computeTypingMetrics`, and submits through the existing `/api/arena/<sessionId>/typing/submit` endpoint. Server metrics remain authoritative after each accepted submission.

Alternative considered: render the rounds entirely inside the component and test only source text. Rejected because round slicing and per-character state are small pure behaviors that deserve direct tests; adding a dependency or a new scoring endpoint is unnecessary.

## Risks / Trade-offs

- [Browser Escape/fullscreen exit cannot be reliably locked] → Make exit non-punitive and offer voluntary re-entry; never terminate or auto-disqualify.
- [Fullscreen request can be denied or unsupported] → Keep the player in the arena, explain that testing can continue windowed, and leave participation unchanged.
- [Seeding replaces fixture content and recompute uses current marks] → Seed only before scored sessions; do not rerun after scores exist; record the read-only precheck and postcheck.
- [Recompute can overwrite manual score edits] → Keep recompute as an explicit action on the details page and preserve current action behavior.
- [Live WPM/accuracy can differ slightly from server metrics] → Display live values only during the round and show server-returned values after submission.
- [Focus/visibility incidents remain active] → Only decouple fullscreen exit; do not weaken existing anti-interruption checks.
- [Manual browser behavior cannot be fully proven by unit tests] → Use focused source/runtime tests plus the owner's manual test; record browser smoke as skipped.

## Migration Plan

1. Apply the fullscreen guard change first so leaving fullscreen cannot end participation.
2. Run read-only SQL to confirm the manual database has no code submissions and only fixture-content rows will be replaced.
3. Run `npm run db:seed` once with the manual database URL, then verify the four events have challenges/questions/passages/scoring rows and that result counts are unchanged.
4. Add the result details route, per-result publish action, and results-list link without changing existing inline bulk actions.
5. Add the typing round helpers and replace the typing UI, reusing the existing APIs and drafts.
6. Run focused tests, full validation, and strict OpenSpec validation; leave all code changes unstaged for owner review.

No schema migration is needed. Rollback for code is to leave/revert the unstaged changes; database content restoration is not required for this throwaway manual-test database, but reseeding after scores exist is explicitly out of scope.

## Open Questions

None. The owner approved the four-item shape and explicitly required that leaving fullscreen must not end the session.
