# Design

## Context

The approved `arena-rounds-and-exports` change is implemented and validated, but manual testing found player- and admin-facing UX gaps. This follow-up keeps that change intact and adds the fixes the owner listed. All work remains unstaged; no browser automation is performed by the implementing agent.

## Goals

- Every live arena shows a server-synced countdown timer and a visible final submit control.
- The admin control room shows every participant, including finished/terminated players, with scores.
- Code Rush and Bug Hunt keep the Monaco caret where the player is typing.
- Keyboard Ninjas uses a large, centered, keyboard-only passage with automatic submission.
- Tech Quiz Arena shows one large question at a time with a question-number sidebar.
- Waiting and dashboard join states update without manual refresh.
- Player results use a table with per-result detail pages; admin details include a score-breakdown table.

## Non-Goals

- No change to three-round selection, scoring formulas, exports, or the per-player finish endpoint.
- No schema migration, new dependency, or new stack decision.
- No browser test by the agent; manual smoke stays with the owner.
- No global OpenCode/RTK configuration changes.

## Constraints

- Environment gate: `.agentic/toolchain.json` and `scripts/agentic-doctor.sh` were checked and reported READY.
- Keep all changes unstaged; do not commit, stage, merge, or push.
- Prior refresh loop was a Turbopack dev-cache HMR `restart` loop, not app code; do not reintroduce `router.refresh()` on passive polling paths.

## Approaches (approved)

1. **Spec container:** new follow-up OpenSpec change instead of reopening `arena-rounds-and-exports`.
2. **Timer/polling:** one shared `useSessionStatus` hook fed by `/api/sessions/[id]` every 5 seconds; no per-screen refresh logic.
3. **Result breakdown:** compute from existing submissions/attempts with a pure helper; no new columns or migration.

Rejected: extending the already-validated change; duplicating pollers per screen; adding stored breakdown columns.

## Decisions

### Shared session status and timer

Add `lib/use-session-status.ts` exporting a client hook that polls `/api/sessions/[id]` every 5 seconds, supports abort/pending guards, and returns `{ status, remainingSeconds, participantStatus }`. Add `components/arena-timer.tsx` that renders `M:SS` from that hook. Server arena pages pass `initialRemainingSeconds={computeRemaining(session)}` to their clients; clients render the timer in a consistent header. The hook never calls `router.refresh()`; the one-time transition in `components/arena-lobby.tsx` remains unchanged.

### Visible final submit

`components/finish-arena.tsx` keeps its existing server validation but renders the label `Final Submit` and is present in Code/Debug, Quiz, and Typing clients from the start. It shows a disabled state with the remaining count until `ready`, then becomes prominent. Quiz still has its own `Final Submit` for finalizing answers; the shared control finishes participation and computes the result.

### All-participants control-room table

Extend `components/admin/session-control-room.tsx` with an “All participants” table built from `waiting + active + finished + terminated`. Columns: player, roll, status, score, progress, last seen, warnings. Sort by score descending, then player name; keep the existing grouped tables for operational actions. For Keyboard Ninjas, where numeric live score may be absent, show the stored score or `—` rather than inventing a value.

### Monaco caret root cause and fix

The draft restore effect in `components/arena-client.tsx` depends on `challenges`, which is recomputed as `rounds.flat()` on every render. Each keystroke therefore creates a new dependency identity, re-runs the draft fetch, and the async `.then()` can overwrite `code` with the starter/draft text, returning the caret to the start. Fix by memoizing `challenges` with `useMemo`, running restore only when `selectedId` actually changes, and using a `userEditedRef` so a late draft response cannot overwrite text the player has already typed. Add a focused test/source check for the memoized dependency and the edit guard.

### Keyboard Ninjas UI and auto-submit

Replace the visible `textarea` with a visually hidden but focusable input that stays focused while the round is active. Passage text is centered, larger (`text-2xl` or larger on desktop), and wraps inside the panel without horizontal scrolling. Per-character states remain colored. Mouse interaction on the typing area is disabled with `pointer-events-none`, paste is prevented, and only keyboard events update the input. When `typed === passage.text`, submit that round automatically; keep the three-round summary and shared final submit. Draft restore and debounced save remain, guarded so a late restore cannot overwrite live typing.

### Tech Quiz layout

Render one question at a time in a large centered card. Add a sticky sidebar listing questions 1–45 grouped by round, with answered, current, and unanswered markers; clicking a number jumps directly to it. Keep autosave per answer, `Final Submit` on the last unanswered question cleared, and the shared final submit after finalization.

### Waiting and dashboard polling

The waiting-room lobby already polls `/api/sessions/[id]` every 5 seconds; keep it. Move the dashboard “Join Arena” list into a client component seeded by the server page and polling a new admin-safe endpoint `GET /api/dashboard/arena-sessions` every 5 seconds. The endpoint returns the same active arena sessions and each player's participant status so Join/Enter buttons change without a manual refresh.

### Result tables and detail pages

Replace dashboard “My Results” cards with a table: event, score, rank, status, published date, and Details link. Add `app/results/[id]/page.tsx`, authorized to the current player and only published results. Add `lib/result-details.ts` that derives per-challenge best scores, quiz correct/total, and typing best WPM/accuracy from stored attempts. Reuse that helper on `app/admin/results/[id]/page.tsx` so both detail pages show a score-breakdown table. The admin results list already uses a score-sorted table; keep it and ensure Details links are present.

## Risks / Trade-offs

- Polling every 5 seconds adds a small request load; the hook aborts in-flight requests and skips overlapping ticks.
- Hiding the typing input risks focus loss; the client re-focuses it on round change and after interaction, and it remains accessible via `aria-label`.
- AutoSubmit fires only on exact match, so a typo requires correction; this matches the owner’s keyboard-only requirement.
- Result breakdown is derived, not stored, so manual score overrides appear as the total but not in the derived lines; the detail page labels the override separately.
- The Monaco fix relies on source-level regression coverage; the owner performs the final visual smoke test.

## Affected areas

- `lib/use-session-status.ts`, `lib/result-details.ts`, `lib/arena-client-caret.ts` (if a pure guard helper is needed)
- `components/arena-timer.tsx`, `components/finish-arena.tsx`, `components/arena-client.tsx`, `components/quiz-client.tsx`, `components/typing-client.tsx`
- `components/admin/session-control-room.tsx`, `components/dashboard-arena-list.tsx`
- `app/arena/[sessionId]/page.tsx`, `app/quiz/[sessionId]/page.tsx`, `app/typing/[sessionId]/page.tsx`
- `app/api/dashboard/arena-sessions/route.ts`
- `app/dashboard/page.tsx`, `app/results/[id]/page.tsx`, `app/admin/results/[id]/page.tsx`
- `openspec/changes/arena-ux-and-result-details/{design.md,proposal.md,specs/**,tasks.md}`
- `tests/arena-ux-fixes.test.ts`, existing result/quiz/typing/session tests

## Verification

- Focused node tests for the status hook contract, result-details helper, Monaco restore guard, quiz sidebar state, typing auto-submit condition, and dashboard endpoint source contract.
- `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- `openspec validate arena-ux-and-result-details --strict`.
- Owner-led browser smoke only, after implementation handoff.
